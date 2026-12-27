'use strict';

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const EventEmitter = require('events');

const HELPER_PATH = path.join(__dirname, 'win-helper.ps1');

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isSafeUrl(target) {
  try {
    const u = new URL(target);
    return [
      'http:', 'https:', 'mailto:',
      'spotify:', 'discord:', 'steam:', 'ms-settings:',
      'slack:', 'msteams:', 'zoommtg:', 'whatsapp:', 'tg:', 'obsidian:', 'notion:',
    ].includes(u.protocol);
  } catch {
    return false;
  }
}

class WinBridge extends EventEmitter {
  constructor() {
    super();
    this.proc = null;
    this.ready = false;
    this.buffer = '';
    this.nextId = 1;
    this.pending = new Map();
    this.lastAudio = { volume: 50, muted: false, outputId: '', outputName: '' };
    this.lastOutputs = [];
    this.lastBrightness = { brightness: 100, supported: false };
    this.stopping = false;
    this._startWorker();
  }

  _startWorker() {
    if (process.platform !== 'win32') {
      console.warn('[win-bridge] Non-Windows platform detected; hardware actions will be simulated.');
      this.ready = true;
      return;
    }

    this.proc = spawn(
      'powershell.exe',
      ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', HELPER_PATH],
      {
        stdio: ['pipe', 'pipe', 'pipe'],
        windowsHide: true,
      }
    );

    this.proc.stdout.setEncoding('utf8');
    this.proc.stderr.setEncoding('utf8');

    this.proc.stdout.on('data', (chunk) => {
      this.buffer += chunk;
      let idx;
      while ((idx = this.buffer.indexOf('\n')) !== -1) {
        const line = this.buffer.slice(0, idx).trim();
        this.buffer = this.buffer.slice(idx + 1);
        if (!line) continue;
        this._handleLine(line);
      }
    });

    this.proc.stderr.on('data', (chunk) => {
      const text = chunk.trim();
      if (text) console.error('[win-helper stderr]', text);
    });

    this.proc.on('exit', (code) => {
      this.ready = false;
      for (const [, req] of this.pending) {
        clearTimeout(req.timer);
        req.reject(new Error('Windows helper process exited.'));
      }
      this.pending.clear();
      if (!this.stopping) {
        console.warn(`[win-bridge] Helper exited (${code}), restarting in 1.5s...`);
        setTimeout(() => this._startWorker(), 1500);
      }
    });
  }

  _handleLine(line) {
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      return;
    }

    if (msg.event === 'ready') {
      this.ready = true;
      if (typeof msg.volume === 'number') {
        this.lastAudio = {
          volume: msg.volume,
          muted: Boolean(msg.muted),
          outputId: msg.outputId || '',
          outputName: msg.outputName || '',
        };
      }
      if (typeof msg.brightness === 'number') {
        this.lastBrightness = {
          brightness: msg.brightness,
          supported: Boolean(msg.brightnessSupported),
        };
      }
      this.emit('ready', { audio: this.lastAudio, brightness: this.lastBrightness });
      console.log(`[win-bridge] Windows helper ready (Volume: ${this.lastAudio.volume}%, Output: ${this.lastAudio.outputName || 'N/A'}, Brightness: ${this.lastBrightness.supported ? this.lastBrightness.brightness + '%' : 'N/A'})`);
      return;
    }

    if (msg.id && this.pending.has(msg.id)) {
      const req = this.pending.get(msg.id);
      this.pending.delete(msg.id);
      clearTimeout(req.timer);

      if (Array.isArray(msg.devices)) {
        this.lastOutputs = msg.devices;
      }

      if (typeof msg.volume === 'number') {
        const nextAudio = {
          volume: msg.volume,
          muted: Boolean(msg.muted),
          outputId: typeof msg.outputId === 'string' ? msg.outputId : this.lastAudio.outputId,
          outputName: typeof msg.outputName === 'string' ? msg.outputName : this.lastAudio.outputName,
        };
        const changed =
          nextAudio.volume !== this.lastAudio.volume ||
          nextAudio.muted !== this.lastAudio.muted ||
          nextAudio.outputId !== this.lastAudio.outputId ||
          nextAudio.outputName !== this.lastAudio.outputName;
        this.lastAudio = nextAudio;
        if (changed) this.emit('audio', this.lastAudio);
      }

      if (typeof msg.brightness === 'number' && typeof msg.brightnessSupported === 'boolean') {
        const bChanged =
          msg.brightness !== this.lastBrightness.brightness ||
          msg.brightnessSupported !== this.lastBrightness.supported;
        this.lastBrightness = {
          brightness: msg.brightness,
          supported: msg.brightnessSupported,
        };
        if (bChanged) this.emit('brightness', this.lastBrightness);
      }

      if (msg.ok) req.resolve(msg);
      else req.reject(new Error(msg.error || 'Action failed'));
    }
  }

  _send(payload, timeoutMs = 4000) {
    if (process.platform !== 'win32') {
      return Promise.resolve({ ok: true, volume: this.lastAudio.volume, muted: this.lastAudio.muted });
    }
    if (!this.proc || !this.proc.stdin.writable) {
      return Promise.reject(new Error('Windows helper is not running yet.'));
    }
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error('Action timed out.'));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      this.proc.stdin.write(JSON.stringify({ id, ...payload }) + '\n');
    });
  }

  async getAudio() {
    if (!this.ready) return this.lastAudio;
    const res = await this._send({ cmd: 'volume_get' });
    return {
      volume: res.volume,
      muted: Boolean(res.muted),
      outputId: res.outputId || this.lastAudio.outputId,
      outputName: res.outputName || this.lastAudio.outputName,
    };
  }

  async getAudioOutputs() {
    if (!this.ready) return { devices: this.lastOutputs, audio: this.lastAudio };
    const res = await this._send({ cmd: 'audio_outputs_get' });
    return {
      devices: Array.isArray(res.devices) ? res.devices : [],
      audio: {
        volume: res.volume,
        muted: Boolean(res.muted),
        outputId: res.outputId || '',
        outputName: res.outputName || '',
      },
    };
  }

  async setAudioOutput(deviceId, deviceName) {
    const res = await this._send({
      cmd: 'audio_output_set',
      deviceId: deviceId || '',
      deviceName: deviceName || '',
    });
    return {
      volume: res.volume,
      muted: Boolean(res.muted),
      outputId: res.outputId || '',
      outputName: res.outputName || '',
    };
  }

  async cycleAudioOutput(deviceA, deviceB) {
    const res = await this._send({
      cmd: 'audio_output_cycle',
      deviceA: deviceA || '',
      deviceB: deviceB || '',
    });
    return {
      volume: res.volume,
      muted: Boolean(res.muted),
      outputId: res.outputId || '',
      outputName: res.outputName || '',
    };
  }

  async setVolume(value) {
    const clamped = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
    const res = await this._send({ cmd: 'volume_set', value: clamped });
    return { volume: res.volume, muted: Boolean(res.muted) };
  }

  async toggleMute() {
    const res = await this._send({ cmd: 'volume_mute_toggle' });
    return { volume: res.volume, muted: Boolean(res.muted) };
  }

  async setMute(muted) {
    const res = await this._send({ cmd: 'volume_mute_set', muted: Boolean(muted) });
    return { volume: res.volume, muted: Boolean(res.muted) };
  }

  async getBrightness() {
    if (!this.ready) return this.lastBrightness;
    const res = await this._send({ cmd: 'brightness_get' });
    return { brightness: res.brightness, supported: Boolean(res.brightnessSupported) };
  }

  async setBrightness(value) {
    const clamped = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
    const res = await this._send({ cmd: 'brightness_set', value: clamped });
    return { brightness: res.brightness, supported: Boolean(res.brightnessSupported) };
  }

  async runMedia(command) {
    if (command === 'mute') {
      return this.toggleMute();
    }
    const res = await this._send({ cmd: 'media', command });
    return { volume: res.volume, muted: Boolean(res.muted) };
  }

  async runHotkey(keys) {
    if (!keys || !keys.trim()) throw new Error('Hotkey is empty.');
    // Special convenience handling for Win+L (Lock PC) — reliable via rundll32
    if (/^(win|meta|super)\+l$/i.test(keys.trim()) && process.platform === 'win32') {
      spawn('rundll32.exe', ['user32.dll,LockWorkStation'], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
      return { ok: true };
    }
    return this._send({ cmd: 'hotkey', keys: keys.trim() });
  }

  async runText(text, pressEnter = false) {
    if (!text) return { ok: true };
    return this._send({ cmd: 'text', text, pressEnter: Boolean(pressEnter) });
  }

  async runLaunch(target, kind = 'app') {
    const clean = (target || '').trim();
    if (!clean) throw new Error('Launch target is empty.');

    if (process.platform !== 'win32') {
      return { ok: true };
    }

    if (kind === 'url' || /^https?:\/\//i.test(clean)) {
      const normalized = /^[a-z][a-z0-9+.-]*:/i.test(clean) ? clean : `https://${clean}`;
      if (!isSafeUrl(normalized)) {
        throw new Error('Only http/https/mailto and known app URL schemes are allowed.');
      }
      spawn('explorer.exe', [normalized], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
      return { ok: true };
    }

    if (kind === 'folder') {
      const expanded = clean.replace(/%([^%]+)%/g, (_, v) => process.env[v] || `%${v}%`);
      if (!fs.existsSync(expanded)) {
        throw new Error(`Folder not found: ${expanded}`);
      }
      spawn('explorer.exe', [expanded], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
      return { ok: true };
    }

    // App launch: support ms-settings: / protocol URIs, full paths, and standard Windows executables
    if (/^[a-z][a-z0-9+.-]*:/i.test(clean) && !/^[a-z]:[\\/]/i.test(clean)) {
      if (!isSafeUrl(clean)) {
        throw new Error('Unsupported URI scheme.');
      }
      spawn('explorer.exe', [clean], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
      return { ok: true };
    }

    // Safe launch: remove surrounding quotes if pasted, expand %ENV%
    const unquoted = clean.replace(/^"(.*)"$/, '$1');
    if (/[&|<>^`]/.test(unquoted)) {
      throw new Error('Target contains unsupported special characters.');
    }

    const expanded = unquoted.replace(/%([^%]+)%/g, (_, v) => process.env[v] || `%${v}%`);
    if (/^[a-z]:[\\/]/i.test(expanded) && fs.existsSync(expanded) && /\.exe$/i.test(expanded)) {
      spawn(expanded, [], {
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
        cwd: path.dirname(expanded),
      }).unref();
      return { ok: true };
    }

    const child = spawn('cmd.exe', ['/c', 'start', '', expanded], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    });
    child.unref();
    return { ok: true };
  }

  async executeAction(action) {
    if (!action || typeof action !== 'object') return { ok: true };
    switch (action.type) {
      case 'none':
      case 'page':
      case 'clock':
      case 'screensaver':
        return { ok: true };
      case 'media':
        return this.runMedia(action.command);
      case 'audio_output':
        if (action.mode === 'set') return this.setAudioOutput(action.deviceId, action.deviceName);
        if (action.mode === 'toggle') return this.cycleAudioOutput(action.deviceA, action.deviceB);
        return this.cycleAudioOutput();
      case 'hotkey':
        return this.runHotkey(action.keys);
      case 'text':
        return this.runText(action.text, action.pressEnter);
      case 'launch':
        return this.runLaunch(action.target, action.kind);
      case 'macro': {
        const steps = Array.isArray(action.steps) ? action.steps : [];
        for (const step of steps) {
          if (step.type === 'delay') {
            await sleep(Math.max(10, Math.min(10000, Number(step.ms) || 150)));
          } else {
            await this.executeAction(step);
          }
        }
        return { ok: true };
      }
      default:
        throw new Error(`Unsupported action type: ${action.type}`);
    }
  }

  shutdown() {
    this.stopping = true;
    if (this.proc) {
      this.proc.kill();
      this.proc = null;
    }
  }
}

module.exports = { WinBridge };
