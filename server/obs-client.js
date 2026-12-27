'use strict';

const crypto = require('crypto');
const EventEmitter = require('events');
const WebSocket = require('ws');

/**
 * Lightweight OBS WebSocket v5 client using Node built-in crypto + ws.
 * Safe when OBS is closed or disabled — quietly retries in background.
 */
class ObsClient extends EventEmitter {
  constructor() {
    super();
    this.config = { enabled: false, host: '127.0.0.1', port: 4455, password: '' };
    this.ws = null;
    this.identified = false;
    this.pending = new Map();
    this.nextId = 1;
    this.reconnectTimer = null;
    this.stopping = false;
    this.state = {
      enabled: false,
      connected: false,
      streaming: false,
      recording: false,
      recordPaused: false,
      studioMode: false,
      currentScene: '',
      scenes: [],
      inputs: [],
      lastError: '',
    };
  }

  configure(obsCfg) {
    const next = {
      enabled: Boolean(obsCfg && obsCfg.enabled),
      host: (obsCfg && typeof obsCfg.host === 'string' && obsCfg.host.trim()) ? obsCfg.host.trim() : '127.0.0.1',
      port: Math.max(1, Math.min(65535, Number.parseInt(obsCfg?.port, 10) || 4455)),
      password: obsCfg && typeof obsCfg.password === 'string' ? obsCfg.password : '',
    };
    const changed =
      next.enabled !== this.config.enabled ||
      next.host !== this.config.host ||
      next.port !== this.config.port ||
      next.password !== this.config.password;

    this.config = next;
    this.state.enabled = next.enabled;

    if (!next.enabled) {
      this._disconnect();
      this.state.connected = false;
      this.state.lastError = '';
      this.emit('state', this.getPublicState());
      return;
    }

    if (changed || !this.ws) {
      this._disconnect();
      this._connect();
    }
  }

  getPublicState() {
    return { ...this.state };
  }

  _disconnect() {
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    this.identified = false;
    for (const [, req] of this.pending) {
      clearTimeout(req.timer);
      req.reject(new Error('OBS disconnected.'));
    }
    this.pending.clear();
    if (this.ws) {
      try {
        this.ws.removeAllListeners();
        this.ws.terminate();
      } catch {}
      this.ws = null;
    }
  }

  _scheduleReconnect() {
    if (this.stopping || !this.config.enabled) return;
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = setTimeout(() => this._connect(), 5000);
  }

  _connect() {
    if (this.stopping || !this.config.enabled) return;
    const url = `ws://${this.config.host}:${this.config.port}`;
    try {
      const ws = new WebSocket(url, { handshakeTimeout: 3000 });
      this.ws = ws;

      ws.on('message', (raw) => {
        let msg;
        try { msg = JSON.parse(raw.toString('utf8')); } catch { return; }
        this._handleMessage(msg);
      });

      ws.on('close', () => {
        const wasConnected = this.state.connected;
        this.identified = false;
        this.state.connected = false;
        this.ws = null;
        if (wasConnected) this.emit('state', this.getPublicState());
        this._scheduleReconnect();
      });

      ws.on('error', (err) => {
        this.state.lastError = err.message || 'Could not reach OBS WebSocket.';
        this.state.connected = false;
      });
    } catch (err) {
      this.state.lastError = err.message || 'Invalid OBS WebSocket URL.';
      this._scheduleReconnect();
    }
  }

  _buildAuth(password, salt, challenge) {
    const secret = crypto.createHash('sha256').update(password + salt).digest('base64');
    return crypto.createHash('sha256').update(secret + challenge).digest('base64');
  }

  _handleMessage(msg) {
    const op = msg.op;
    const d = msg.d || {};

    // Hello (op 0)
    if (op === 0) {
      const identify = { rpcVersion: 1 };
      if (d.authentication && d.authentication.salt && d.authentication.challenge) {
        if (!this.config.password) {
          this.state.lastError = 'OBS requires a WebSocket password.';
          this._disconnect();
          this.emit('state', this.getPublicState());
          return;
        }
        identify.authentication = this._buildAuth(
          this.config.password,
          d.authentication.salt,
          d.authentication.challenge
        );
      }
      this.ws?.send(JSON.stringify({ op: 1, d: identify }));
      return;
    }

    // Identified (op 2)
    if (op === 2) {
      this.identified = true;
      this.state.connected = true;
      this.state.lastError = '';
      this.refreshState().catch(() => {});
      return;
    }

    // Event (op 5)
    if (op === 5) {
      const t = d.eventType;
      const ed = d.eventData || {};
      if (t === 'StreamStateChanged') {
        this.state.streaming = Boolean(ed.outputActive);
        this.emit('state', this.getPublicState());
      } else if (t === 'RecordStateChanged') {
        this.state.recording = Boolean(ed.outputActive);
        this.state.recordPaused = ed.outputState === 'OBS_WEBSOCKET_OUTPUT_PAUSED';
        this.emit('state', this.getPublicState());
      } else if (t === 'CurrentProgramSceneChanged') {
        this.state.currentScene = ed.sceneName || '';
        this.emit('state', this.getPublicState());
      } else if (t === 'StudioModeStateChanged') {
        this.state.studioMode = Boolean(ed.studioModeEnabled);
        this.emit('state', this.getPublicState());
      } else if (t === 'SceneListChanged' || t === 'InputCreated' || t === 'InputRemoved') {
        this.refreshState().catch(() => {});
      }
      return;
    }

    // RequestResponse (op 7)
    if (op === 7 && d.requestId && this.pending.has(d.requestId)) {
      const req = this.pending.get(d.requestId);
      this.pending.delete(d.requestId);
      clearTimeout(req.timer);
      if (d.requestStatus?.result) {
        req.resolve(d.responseData || {});
      } else {
        req.reject(new Error(d.requestStatus?.comment || `OBS error ${d.requestStatus?.code || ''}`));
      }
    }
  }

  request(requestType, requestData = undefined, timeoutMs = 4000) {
    if (!this.identified || !this.ws || this.ws.readyState !== 1) {
      return Promise.reject(new Error('OBS Studio is not connected. Enable OBS WebSocket (Tools → WebSocket Server Settings) and check Studio OBS settings.'));
    }
    const requestId = String(this.nextId++);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(requestId);
        reject(new Error('OBS request timed out.'));
      }, timeoutMs);
      this.pending.set(requestId, { resolve, reject, timer });
      const payload = { op: 6, d: { requestType, requestId } };
      if (requestData !== undefined) payload.d.requestData = requestData;
      this.ws.send(JSON.stringify(payload));
    });
  }

  async refreshState() {
    if (!this.identified) return this.getPublicState();
    try {
      const [stream, record, scenes, studio, inputs] = await Promise.all([
        this.request('GetStreamStatus').catch(() => ({})),
        this.request('GetRecordStatus').catch(() => ({})),
        this.request('GetSceneList').catch(() => ({})),
        this.request('GetStudioModeEnabled').catch(() => ({})),
        this.request('GetInputList').catch(() => ({})),
      ]);
      this.state.streaming = Boolean(stream.outputActive);
      this.state.recording = Boolean(record.outputActive);
      this.state.recordPaused = Boolean(record.outputPaused);
      this.state.currentScene = scenes.currentProgramSceneName || '';
      this.state.scenes = Array.isArray(scenes.scenes)
        ? scenes.scenes.map((s) => s.sceneName).reverse()
        : [];
      this.state.studioMode = Boolean(studio.studioModeEnabled);
      this.state.inputs = Array.isArray(inputs.inputs)
        ? inputs.inputs.map((i) => i.inputName)
        : [];
      this.emit('state', this.getPublicState());
    } catch {}
    return this.getPublicState();
  }

  async executeAction(action) {
    if (!action || action.type !== 'obs') return { ok: true };
    const cmd = action.command || 'toggle_stream';
    switch (cmd) {
      case 'toggle_stream': {
        const res = await this.request('ToggleStream');
        this.state.streaming = Boolean(res.outputActive);
        break;
      }
      case 'start_stream':
        await this.request('StartStream');
        this.state.streaming = true;
        break;
      case 'stop_stream':
        await this.request('StopStream');
        this.state.streaming = false;
        break;
      case 'toggle_record': {
        const res = await this.request('ToggleRecord');
        this.state.recording = Boolean(res.outputActive);
        break;
      }
      case 'start_record':
        await this.request('StartRecord');
        this.state.recording = true;
        break;
      case 'stop_record':
        await this.request('StopRecord');
        this.state.recording = false;
        break;
      case 'pause_record':
        await this.request('ToggleRecordPause');
        break;
      case 'save_replay':
        await this.request('SaveReplayBuffer');
        break;
      case 'switch_scene':
        if (!action.sceneName) throw new Error('No OBS scene selected.');
        await this.request('SetCurrentProgramScene', { sceneName: action.sceneName });
        this.state.currentScene = action.sceneName;
        break;
      case 'toggle_mute':
        if (!action.inputName) throw new Error('No OBS audio input selected.');
        await this.request('ToggleInputMute', { inputName: action.inputName });
        break;
      case 'toggle_studio_mode': {
        const next = !this.state.studioMode;
        await this.request('SetStudioModeEnabled', { studioModeEnabled: next });
        this.state.studioMode = next;
        break;
      }
      default:
        throw new Error(`Unknown OBS command: ${cmd}`);
    }
    this.emit('state', this.getPublicState());
    return { ok: true, obs: this.getPublicState() };
  }

  shutdown() {
    this.stopping = true;
    this._disconnect();
  }
}

module.exports = { ObsClient };
