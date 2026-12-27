'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const CONFIG_DIR = path.join(__dirname, '..', 'config');
const CONFIG_PATH = path.join(CONFIG_DIR, 'deck-config.json');

function generatePin() {
  return String(crypto.randomInt(100000, 1000000));
}

function makeButton(slot, props) {
  return {
    id: props.id || crypto.randomUUID(),
    slot,
    label: props.label || '',
    subtitle: props.subtitle || '',
    icon: props.icon || 'zap',
    customImage: props.customImage || null,
    color: props.color || '#3b82f6',
    style: props.style || 'filled',
    confirm: Boolean(props.confirm),
    action: props.action || { type: 'none' },
  };
}

function createDefaultConfig() {
  const mainPageId = 'page-main';
  const appsPageId = 'page-apps';

  return {
    version: 1,
    settings: {
      deckName: 'Pilldeck',
      showVolumeBar: true,
      showBrightnessBar: true,
      haptics: true,
      requirePin: true,
      pin: generatePin(),
      preferredHost: null,
      obs: {
        enabled: false,
        host: '127.0.0.1',
        port: 4455,
        password: '',
      },
    },
    pages: [
      {
        id: mainPageId,
        name: 'Main Deck',
        columns: 3,
        rows: 4,
        buttons: [
          makeButton(0, {
            label: 'Prev',
            icon: 'skip-back',
            color: '#6366f1',
            style: 'glow',
            action: { type: 'media', command: 'prev' },
          }),
          makeButton(1, {
            label: 'Play / Pause',
            icon: 'play-pause',
            color: '#22c55e',
            style: 'filled',
            action: { type: 'media', command: 'play_pause' },
          }),
          makeButton(2, {
            label: 'Next',
            icon: 'skip-forward',
            color: '#6366f1',
            style: 'glow',
            action: { type: 'media', command: 'next' },
          }),
          makeButton(3, {
            label: 'Vol −',
            icon: 'volume-1',
            color: '#0ea5e9',
            style: 'outline',
            action: { type: 'media', command: 'vol_down' },
          }),
          makeButton(4, {
            label: 'Mute',
            icon: 'volume-x',
            color: '#ef4444',
            style: 'glow',
            action: { type: 'media', command: 'mute' },
          }),
          makeButton(5, {
            label: 'Vol +',
            icon: 'volume-2',
            color: '#0ea5e9',
            style: 'outline',
            action: { type: 'media', command: 'vol_up' },
          }),
          makeButton(6, {
            label: 'Screenshot',
            subtitle: 'Win+Shift+S',
            icon: 'camera',
            color: '#f59e0b',
            style: 'glow',
            action: { type: 'hotkey', keys: 'Win+Shift+S' },
          }),
          makeButton(7, {
            label: 'Task Mgr',
            subtitle: 'Ctrl+Shift+Esc',
            icon: 'activity',
            color: '#ec4899',
            style: 'glow',
            action: { type: 'hotkey', keys: 'Ctrl+Shift+Esc' },
          }),
          makeButton(8, {
            label: 'Switch App',
            subtitle: 'Alt+Tab',
            icon: 'layers',
            color: '#8b5cf6',
            style: 'glow',
            action: { type: 'hotkey', keys: 'Alt+Tab' },
          }),
          makeButton(9, {
            label: 'Explorer',
            icon: 'folder',
            color: '#eab308',
            style: 'outline',
            action: { type: 'launch', target: 'explorer.exe', kind: 'app' },
          }),
          makeButton(10, {
            label: 'Calculator',
            icon: 'calculator',
            color: '#14b8a6',
            style: 'outline',
            action: { type: 'launch', target: 'calc.exe', kind: 'app' },
          }),
          makeButton(11, {
            label: 'Apps & Web',
            subtitle: 'Page 2 →',
            icon: 'arrow-right-circle',
            color: '#64748b',
            style: 'filled',
            action: { type: 'page', mode: 'goto', pageId: appsPageId },
          }),
        ],
      },
      {
        id: appsPageId,
        name: 'Apps & Macros',
        columns: 3,
        rows: 4,
        buttons: [
          makeButton(0, {
            label: 'Terminal',
            icon: 'terminal',
            color: '#38bdf8',
            style: 'glow',
            action: { type: 'launch', target: 'wt.exe', kind: 'app' },
          }),
          makeButton(1, {
            label: 'Notepad',
            icon: 'file-text',
            color: '#a3e635',
            style: 'glow',
            action: { type: 'launch', target: 'notepad.exe', kind: 'app' },
          }),
          makeButton(2, {
            label: 'Settings',
            icon: 'settings',
            color: '#94a3b8',
            style: 'glow',
            action: { type: 'launch', target: 'ms-settings:', kind: 'app' },
          }),
          makeButton(3, {
            label: 'YouTube',
            icon: 'tv',
            color: '#ef4444',
            style: 'filled',
            action: { type: 'launch', target: 'https://www.youtube.com', kind: 'url' },
          }),
          makeButton(4, {
            label: 'GitHub',
            icon: 'code',
            color: '#a855f7',
            style: 'glow',
            action: { type: 'launch', target: 'https://github.com', kind: 'url' },
          }),
          makeButton(5, {
            label: 'Desktop',
            subtitle: 'Win+D',
            icon: 'monitor',
            color: '#06b6d4',
            style: 'outline',
            action: { type: 'hotkey', keys: 'Win+D' },
          }),
          makeButton(6, {
            label: 'Copy',
            subtitle: 'Ctrl+C',
            icon: 'copy',
            color: '#3b82f6',
            style: 'outline',
            action: { type: 'hotkey', keys: 'Ctrl+C' },
          }),
          makeButton(7, {
            label: 'Paste',
            subtitle: 'Ctrl+V',
            icon: 'clipboard',
            color: '#3b82f6',
            style: 'outline',
            action: { type: 'hotkey', keys: 'Ctrl+V' },
          }),
          makeButton(8, {
            label: 'Undo',
            subtitle: 'Ctrl+Z',
            icon: 'undo',
            color: '#f97316',
            style: 'outline',
            action: { type: 'hotkey', keys: 'Ctrl+Z' },
          }),
          makeButton(9, {
            label: 'Emoji',
            subtitle: 'Win+.',
            icon: 'smile',
            color: '#facc15',
            style: 'glow',
            action: { type: 'hotkey', keys: 'Win+.' },
          }),
          makeButton(10, {
            label: 'Lock PC',
            subtitle: 'Win+L',
            icon: 'lock',
            color: '#f43f5e',
            style: 'filled',
            action: { type: 'hotkey', keys: 'Win+L' },
          }),
          makeButton(11, {
            label: 'Main Deck',
            subtitle: '← Back',
            icon: 'arrow-left-circle',
            color: '#64748b',
            style: 'filled',
            action: { type: 'page', mode: 'goto', pageId: mainPageId },
          }),
        ],
      },
    ],
  };
}

function clampInt(val, min, max, fallback) {
  const n = Number.parseInt(val, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeConfig(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Configuration must be a JSON object.');
  }

  const defaults = createDefaultConfig();
  const rawSettings = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};

  const settings = {
    deckName: typeof rawSettings.deckName === 'string' && rawSettings.deckName.trim()
      ? rawSettings.deckName.trim().slice(0, 48)
      : defaults.settings.deckName,
    showVolumeBar: rawSettings.showVolumeBar !== false,
    showBrightnessBar: rawSettings.showBrightnessBar !== false,
    haptics: rawSettings.haptics !== false,
    requirePin: typeof rawSettings.requirePin === 'boolean' ? rawSettings.requirePin : true,
    pin: typeof rawSettings.pin === 'string' && /^\d{4,8}$/.test(rawSettings.pin)
      ? rawSettings.pin
      : generatePin(),
    preferredHost: typeof rawSettings.preferredHost === 'string' && rawSettings.preferredHost.trim()
      ? rawSettings.preferredHost.trim()
      : null,
    obs: {
      enabled: Boolean(rawSettings.obs && rawSettings.obs.enabled),
      host: (rawSettings.obs && typeof rawSettings.obs.host === 'string' && rawSettings.obs.host.trim())
        ? rawSettings.obs.host.trim().slice(0, 120)
        : '127.0.0.1',
      port: clampInt(rawSettings.obs?.port, 1, 65535, 4455),
      password: (rawSettings.obs && typeof rawSettings.obs.password === 'string')
        ? rawSettings.obs.password.slice(0, 200)
        : '',
    },
  };

  const rawPages = Array.isArray(raw.pages) && raw.pages.length > 0 ? raw.pages : defaults.pages;
  const pages = rawPages.slice(0, 40).map((p, idx) => {
    const columns = clampInt(p && p.columns, 2, 6, 3);
    const rows = clampInt(p && p.rows, 2, 6, 4);
    const maxSlots = columns * rows;
    const usedSlots = new Set();

    const buttons = [];
    if (p && Array.isArray(p.buttons)) {
      for (const b of p.buttons) {
        if (!b || typeof b !== 'object') continue;
        const slot = clampInt(b.slot, 0, maxSlots - 1, -1);
        if (slot < 0 || usedSlots.has(slot)) continue;
        usedSlots.add(slot);

        let customImage = null;
        if (typeof b.customImage === 'string' && b.customImage.startsWith('data:image/') && b.customImage.length < 400000) {
          customImage = b.customImage;
        }

        const style = ['filled', 'glow', 'outline'].includes(b.style) ? b.style : 'filled';
        const color = typeof b.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(b.color) ? b.color : '#3b82f6';

        buttons.push({
          id: typeof b.id === 'string' && b.id.trim() ? b.id.trim().slice(0, 64) : crypto.randomUUID(),
          slot,
          label: typeof b.label === 'string' ? b.label.slice(0, 40) : '',
          subtitle: typeof b.subtitle === 'string' ? b.subtitle.slice(0, 40) : '',
          icon: typeof b.icon === 'string' && b.icon.trim() ? b.icon.trim().slice(0, 40) : 'zap',
          customImage,
          color,
          style,
          confirm: Boolean(b.confirm),
          action: sanitizeAction(b.action),
        });
      }
    }

    return {
      id: typeof p?.id === 'string' && p.id.trim() ? p.id.trim().slice(0, 64) : `page-${idx + 1}-${crypto.randomUUID().slice(0, 6)}`,
      name: typeof p?.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 32) : `Page ${idx + 1}`,
      columns,
      rows,
      buttons,
    };
  });

  return { version: 1, settings, pages };
}

function sanitizeAction(action) {
  if (!action || typeof action !== 'object') return { type: 'none' };
  switch (action.type) {
    case 'media': {
      const allowed = ['play_pause', 'next', 'prev', 'stop', 'vol_up', 'vol_down', 'mute'];
      const command = allowed.includes(action.command) ? action.command : 'play_pause';
      return { type: 'media', command };
    }
    case 'audio_output': {
      const mode = ['cycle', 'toggle', 'set'].includes(action.mode) ? action.mode : 'cycle';
      return {
        type: 'audio_output',
        mode,
        deviceId: typeof action.deviceId === 'string' ? action.deviceId.trim().slice(0, 200) : '',
        deviceName: typeof action.deviceName === 'string' ? action.deviceName.trim().slice(0, 120) : '',
        deviceA: typeof action.deviceA === 'string' ? action.deviceA.trim().slice(0, 200) : '',
        deviceB: typeof action.deviceB === 'string' ? action.deviceB.trim().slice(0, 200) : '',
      };
    }
    case 'hotkey':
      return {
        type: 'hotkey',
        keys: typeof action.keys === 'string' ? action.keys.trim().slice(0, 80) : '',
      };
    case 'launch':
      return {
        type: 'launch',
        kind: ['app', 'folder', 'url'].includes(action.kind) ? action.kind : 'app',
        target: typeof action.target === 'string' ? action.target.trim().slice(0, 500) : '',
      };
    case 'text':
      return {
        type: 'text',
        text: typeof action.text === 'string' ? action.text.slice(0, 1000) : '',
        pressEnter: Boolean(action.pressEnter),
      };
    case 'page': {
      const mode = ['goto', 'next', 'prev'].includes(action.mode) ? action.mode : 'goto';
      return {
        type: 'page',
        mode,
        pageId: typeof action.pageId === 'string' ? action.pageId.trim().slice(0, 64) : '',
      };
    }
    case 'clock': {
      const mode = ['clock', 'stopwatch'].includes(action.mode) ? action.mode : 'clock';
      return { type: 'clock', mode };
    }
    case 'screensaver': {
      const scene = typeof action.scene === 'string' && action.scene.trim()
        ? action.scene.trim().slice(0, 64)
        : 'rain';
      return { type: 'screensaver', scene };
    }
    case 'obs': {
      const allowed = [
        'toggle_stream', 'start_stream', 'stop_stream',
        'toggle_record', 'start_record', 'stop_record',
        'pause_record', 'save_replay', 'switch_scene',
        'toggle_mute', 'toggle_studio_mode',
      ];
      return {
        type: 'obs',
        command: allowed.includes(action.command) ? action.command : 'toggle_stream',
        sceneName: typeof action.sceneName === 'string' ? action.sceneName.trim().slice(0, 120) : '',
        inputName: typeof action.inputName === 'string' ? action.inputName.trim().slice(0, 120) : '',
      };
    }
    case 'macro': {
      const steps = Array.isArray(action.steps) ? action.steps.slice(0, 30) : [];
      return {
        type: 'macro',
        steps: steps.map((step) => {
          if (!step || typeof step !== 'object') return { type: 'delay', ms: 100 };
          if (step.type === 'delay') {
            return { type: 'delay', ms: clampInt(step.ms, 10, 10000, 150) };
          }
          if (['hotkey', 'media', 'audio_output', 'launch', 'text'].includes(step.type)) {
            return sanitizeAction(step);
          }
          return { type: 'delay', ms: 100 };
        }),
      };
    }
    default:
      return { type: 'none' };
  }
}

class ConfigStore {
  constructor() {
    this.config = this.load();
  }

  load() {
    try {
      if (!fs.existsSync(CONFIG_DIR)) {
        fs.mkdirSync(CONFIG_DIR, { recursive: true });
      }
      if (!fs.existsSync(CONFIG_PATH)) {
        const def = createDefaultConfig();
        this._writeFile(def);
        return def;
      }
      const raw = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
      const clean = sanitizeConfig(raw);
      return clean;
    } catch (err) {
      console.error('[config] Failed to read config, creating default:', err.message);
      const def = createDefaultConfig();
      this._writeFile(def);
      return def;
    }
  }

  _writeFile(data) {
    if (!fs.existsSync(CONFIG_DIR)) {
      fs.mkdirSync(CONFIG_DIR, { recursive: true });
    }
    const tmp = `${CONFIG_PATH}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmp, CONFIG_PATH);
  }

  get() {
    return this.config;
  }

  getPublicDeckConfig() {
    // Exclude PIN and OBS password from public deck payload
    const { pin, obs, ...safeSettings } = this.config.settings;
    return {
      version: this.config.version,
      settings: {
        ...safeSettings,
        obsEnabled: Boolean(obs && obs.enabled),
      },
      pages: this.config.pages,
    };
  }

  save(newConfig) {
    const clean = sanitizeConfig(newConfig);
    this.config = clean;
    this._writeFile(clean);
    return clean;
  }

  updateSettings(partial) {
    const next = {
      ...this.config,
      settings: {
        ...this.config.settings,
        ...partial,
      },
    };
    return this.save(next);
  }

  regeneratePin() {
    return this.updateSettings({ pin: generatePin() });
  }

  findButtonById(buttonId) {
    for (const page of this.config.pages) {
      const btn = page.buttons.find((b) => b.id === buttonId);
      if (btn) return { page, button: btn };
    }
    return null;
  }
}

module.exports = {
  ConfigStore,
  CONFIG_PATH,
  sanitizeConfig,
  sanitizeAction,
  generatePin,
};
