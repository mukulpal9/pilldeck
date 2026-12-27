(() => {
  'use strict';

  const Icons = window.PocketIcons;

  const COLORS = [
    '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7',
    '#ec4899', '#ff5c5c', '#ef4444', '#fb923c',
    '#facc15', '#22c55e', '#10b981', '#06b6d4',
    '#0ea5e9', '#14b8a6', '#18181b', '#64748b',
  ];

  const EMOJIS = [
    '▶️', '⏸️', '⏭️', '⏮️', '🔊', '🔇', '🎙️', '🎧',
    '🎵', '🎬', '📸', '🖥️', '⌨️', '🚀', '⚡', '🔥',
    '💡', '🎮', '💬', '📧', '📁', '📝', '🔒', '🌙',
    '☀️', '⭐', '❤️', '✅', '❌', '🛠️', '🌐', '📋',
    '✂️', '↩️', '🔍', '🔔',
  ];

  const HOTKEY_PRESETS = [
    { label: 'Screenshot', keys: 'Win+Shift+S' },
    { label: 'Mute Mic', keys: 'Ctrl+Shift+M' },
    { label: 'Task Manager', keys: 'Ctrl+Shift+Esc' },
    { label: 'Switch App', keys: 'Alt+Tab' },
    { label: 'Show Desktop', keys: 'Win+D' },
    { label: 'Lock PC', keys: 'Win+L' },
    { label: 'Emoji Picker', keys: 'Win+.' },
    { label: 'Copy', keys: 'Ctrl+C' },
    { label: 'Paste', keys: 'Ctrl+V' },
    { label: 'Undo', keys: 'Ctrl+Z' },
    { label: 'New Tab', keys: 'Ctrl+T' },
    { label: 'Close Tab', keys: 'Ctrl+W' },
  ];

  const LAUNCH_PRESETS = [
    { label: 'Explorer', kind: 'app', target: 'explorer.exe', icon: 'app:explorer' },
    { label: 'Terminal', kind: 'app', target: 'wt.exe', icon: 'app:terminal' },
    { label: 'Calculator', kind: 'app', target: 'calc.exe', icon: 'app:calculator' },
    { label: 'Notepad', kind: 'app', target: 'notepad.exe', icon: 'app:notepad' },
    { label: 'Settings', kind: 'app', target: 'ms-settings:', icon: 'app:settings' },
    { label: 'Downloads', kind: 'folder', target: '%USERPROFILE%\\Downloads', icon: 'folder' },
    { label: 'YouTube', kind: 'url', target: 'https://www.youtube.com', icon: 'app:youtube' },
    { label: 'GitHub', kind: 'url', target: 'https://github.com', icon: 'app:github' },
    { label: 'Spotify', kind: 'url', target: 'spotify:', icon: 'app:spotify' },
    { label: 'Discord', kind: 'url', target: 'discord:', icon: 'app:discord' },
    { label: 'ChatGPT', kind: 'url', target: 'https://chatgpt.com', icon: 'app:chatgpt' },
    { label: 'VS Code', kind: 'app', target: 'code', icon: 'app:vscode' },
  ];

  const APP_LAUNCH_DEFAULTS = {
    youtube: { kind: 'url', target: 'https://www.youtube.com' },
    spotify: { kind: 'url', target: 'spotify:' },
    discord: { kind: 'url', target: 'discord:' },
    chrome: { kind: 'app', target: 'chrome.exe' },
    edge: { kind: 'app', target: 'msedge.exe' },
    firefox: { kind: 'app', target: 'firefox.exe' },
    vscode: { kind: 'app', target: 'code' },
    github: { kind: 'url', target: 'https://github.com' },
    chatgpt: { kind: 'url', target: 'https://chatgpt.com' },
    notion: { kind: 'url', target: 'https://www.notion.so' },
    figma: { kind: 'url', target: 'https://www.figma.com' },
    slack: { kind: 'url', target: 'slack:' },
    teams: { kind: 'url', target: 'msteams:' },
    zoom: { kind: 'url', target: 'zoommtg:' },
    steam: { kind: 'url', target: 'steam:' },
    twitch: { kind: 'url', target: 'https://dashboard.twitch.tv' },
    netflix: { kind: 'url', target: 'https://www.netflix.com' },
    reddit: { kind: 'url', target: 'https://www.reddit.com' },
    x: { kind: 'url', target: 'https://x.com' },
    instagram: { kind: 'url', target: 'https://www.instagram.com' },
    whatsapp: { kind: 'url', target: 'whatsapp:' },
    telegram: { kind: 'url', target: 'tg:' },
    gmail: { kind: 'url', target: 'https://mail.google.com' },
    drive: { kind: 'url', target: 'https://drive.google.com' },
    obsidian: { kind: 'url', target: 'obsidian:' },
    vlc: { kind: 'app', target: 'vlc.exe' },
    obs: { kind: 'app', target: 'obs64.exe' },
    terminal: { kind: 'app', target: 'wt.exe' },
    explorer: { kind: 'app', target: 'explorer.exe' },
    notepad: { kind: 'app', target: 'notepad.exe' },
    calculator: { kind: 'app', target: 'calc.exe' },
    settings: { kind: 'app', target: 'ms-settings:' },
  };

  const MAX_HISTORY = 50;

  const state = {
    config: null,
    selectedPageId: null,
    selectedSlot: null,
    iconTab: 'apps',
    saveTimer: null,
    saving: false,
    editRev: 0,
    savedRev: 0,
    dragSourceSlot: null,
    dragInfo: null,
    dragSourceEl: null,
    dragEdgeTimer: null,
    dragEdgeDir: null,
    ws: null,
    devices: [],
    audioOutputs: [],
    audio: { volume: 50, muted: false, outputId: '', outputName: '' },
    brightness: { brightness: 100, supported: false },
    obs: { enabled: false, connected: false, streaming: false, recording: false, scenes: [], inputs: [], currentScene: '', lastError: '' },
    recordingHotkey: null,
    undoStack: [],
    redoStack: [],
    lastBurstKey: null,
    lastBurstAt: 0,
  };

  const el = {
    brandIcon: document.getElementById('brandIcon'),
    undoBtn: document.getElementById('undoBtn'),
    redoBtn: document.getElementById('redoBtn'),
    themeBtn: document.getElementById('themeBtn'),
    qrBtnIcon: document.getElementById('qrBtnIcon'),
    addCustomBtn: document.getElementById('addCustomBtn'),
    addCustomBtnIcon: document.getElementById('addCustomBtnIcon'),
    addBtnModal: document.getElementById('addBtnModal'),
    closeAddBtnModal: document.getElementById('closeAddBtnModal'),
    cancelAddBtn: document.getElementById('cancelAddBtn'),
    quickTypeGrid: document.getElementById('quickTypeGrid'),
    quickAddForm: document.getElementById('quickAddForm'),
    qaLabel: document.getElementById('qaLabel'),
    qaDynamicField: document.getElementById('qaDynamicField'),
    qaColors: document.getElementById('qaColors'),
    qaSlotHint: document.getElementById('qaSlotHint'),
    audioIcon: document.getElementById('audioIcon'),
    audioText: document.getElementById('audioText'),
    audioPill: document.getElementById('audioPill'),
    volumePopover: document.getElementById('volumePopover'),
    popVolVal: document.getElementById('popVolVal'),
    popVolSlider: document.getElementById('popVolSlider'),
    popMuteBtn: document.getElementById('popMuteBtn'),
    popOutputSelect: document.getElementById('popOutputSelect'),
    brightPillWrap: document.getElementById('brightPillWrap'),
    brightPill: document.getElementById('brightPill'),
    brightPillIcon: document.getElementById('brightPillIcon'),
    brightPillText: document.getElementById('brightPillText'),
    brightPopover: document.getElementById('brightPopover'),
    popBrightVal: document.getElementById('popBrightVal'),
    popBrightSlider: document.getElementById('popBrightSlider'),
    obsPill: document.getElementById('obsPill'),
    obsDot: document.getElementById('obsDot'),
    obsPillText: document.getElementById('obsPillText'),
    obsModal: document.getElementById('obsModal'),
    closeObsBtn: document.getElementById('closeObsBtn'),
    obsCancelBtn: document.getElementById('obsCancelBtn'),
    obsForm: document.getElementById('obsForm'),
    obsEnabledToggle: document.getElementById('obsEnabledToggle'),
    obsHostInput: document.getElementById('obsHostInput'),
    obsPortInput: document.getElementById('obsPortInput'),
    obsPasswordInput: document.getElementById('obsPasswordInput'),
    obsStatusBox: document.getElementById('obsStatusBox'),
    filesPill: document.getElementById('filesPill'),
    filesPillIcon: document.getElementById('filesPillIcon'),
    filesModal: document.getElementById('filesModal'),
    closeFilesBtn: document.getElementById('closeFilesBtn'),
    studioDropzone: document.getElementById('studioDropzone'),
    studioFileInput: document.getElementById('studioFileInput'),
    studioUploadStatus: document.getElementById('studioUploadStatus'),
    studioFilesList: document.getElementById('studioFilesList'),
    openTransferFolderBtn: document.getElementById('openTransferFolderBtn'),
    refreshStudioFilesBtn: document.getElementById('refreshStudioFilesBtn'),
    addStreamerKitBtn: document.getElementById('addStreamerKitBtn'),
    btnConfirmToggle: document.getElementById('btnConfirmToggle'),
    canvasVolIcon: document.getElementById('canvasVolIcon'),
    canvasVolFill: document.getElementById('canvasVolFill'),
    canvasVolText: document.getElementById('canvasVolText'),
    canvasVolumeStrip: document.getElementById('canvasVolumeStrip'),
    canvasBrightIcon: document.getElementById('canvasBrightIcon'),
    canvasBrightFill: document.getElementById('canvasBrightFill'),
    canvasBrightText: document.getElementById('canvasBrightText'),
    canvasBrightStrip: document.getElementById('canvasBrightStrip'),
    emptyIcon: document.getElementById('emptyIcon'),
    saveStatus: document.getElementById('saveStatus'),
    clientsPill: document.getElementById('clientsPill'),
    clientsDot: document.getElementById('clientsDot'),
    clientsText: document.getElementById('clientsText'),
    devicesModal: document.getElementById('devicesModal'),
    closeDevicesBtn: document.getElementById('closeDevicesBtn'),
    devicesList: document.getElementById('devicesList'),
    openQrFromDevicesBtn: document.getElementById('openQrFromDevicesBtn'),
    refreshDevicesBtn: document.getElementById('refreshDevicesBtn'),
    pagesList: document.getElementById('pagesList'),
    addPageBtn: document.getElementById('addPageBtn'),
    pageNameInput: document.getElementById('pageNameInput'),
    pageColsSelect: document.getElementById('pageColsSelect'),
    pageRowsSelect: document.getElementById('pageRowsSelect'),
    dupPageBtn: document.getElementById('dupPageBtn'),
    delPageBtn: document.getElementById('delPageBtn'),
    deckNameInput: document.getElementById('deckNameInput'),
    showVolumeToggle: document.getElementById('showVolumeToggle'),
    showBrightnessToggle: document.getElementById('showBrightnessToggle'),
    hapticsToggle: document.getElementById('hapticsToggle'),
    requirePinToggle: document.getElementById('requirePinToggle'),
    canvasPageTitle: document.getElementById('canvasPageTitle'),
    canvasPageCount: document.getElementById('canvasPageCount'),
    canvasStage: document.getElementById('canvasStage'),
    dragEdgePrev: document.getElementById('dragEdgePrev'),
    dragEdgeNext: document.getElementById('dragEdgeNext'),
    dragEdgePrevLabel: document.getElementById('dragEdgePrevLabel'),
    dragEdgeNextLabel: document.getElementById('dragEdgeNextLabel'),
    dragAnchor: document.getElementById('dragAnchor'),
    studioGrid: document.getElementById('studioGrid'),
    inspectorEmpty: document.getElementById('inspectorEmpty'),
    inspectorContent: document.getElementById('inspectorContent'),
    slotBadge: document.getElementById('slotBadge'),
    btnPreviewSlot: document.getElementById('btnPreviewSlot'),
    saveBtnInspector: document.getElementById('saveBtnInspector'),
    saveBtnBottom: document.getElementById('saveBtnBottom'),
    testActionBtn: document.getElementById('testActionBtn'),
    dupBtnBtn: document.getElementById('dupBtnBtn'),
    deleteBtnBtn: document.getElementById('deleteBtnBtn'),
    btnLabel: document.getElementById('btnLabel'),
    btnSubtitle: document.getElementById('btnSubtitle'),
    styleSegment: document.getElementById('styleSegment'),
    colorSwatches: document.getElementById('colorSwatches'),
    iconTabs: document.getElementById('iconTabs'),
    iconTabApps: document.getElementById('iconTabApps'),
    iconTabSvg: document.getElementById('iconTabSvg'),
    iconTabEmoji: document.getElementById('iconTabEmoji'),
    iconTabImage: document.getElementById('iconTabImage'),
    appIconSearch: document.getElementById('appIconSearch'),
    appIconGrid: document.getElementById('appIconGrid'),
    iconSearch: document.getElementById('iconSearch'),
    svgIconGrid: document.getElementById('svgIconGrid'),
    emojiGrid: document.getElementById('emojiGrid'),
    customEmojiInput: document.getElementById('customEmojiInput'),
    applyEmojiBtn: document.getElementById('applyEmojiBtn'),
    uploadImageBtn: document.getElementById('uploadImageBtn'),
    clearImageBtn: document.getElementById('clearImageBtn'),
    iconImageInput: document.getElementById('iconImageInput'),
    actionTypeSelect: document.getElementById('actionTypeSelect'),
    actionFields: document.getElementById('actionFields'),
    connectBtn: document.getElementById('connectBtn'),
    connectModal: document.getElementById('connectModal'),
    closeConnectBtn: document.getElementById('closeConnectBtn'),
    qrImage: document.getElementById('qrImage'),
    qrStatus: document.getElementById('qrStatus'),
    hostSelect: document.getElementById('hostSelect'),
    deckUrlInput: document.getElementById('deckUrlInput'),
    copyUrlBtn: document.getElementById('copyUrlBtn'),
    pinInfoBox: document.getElementById('pinInfoBox'),
    pinCodeValue: document.getElementById('pinCodeValue'),
    regenPinBtn: document.getElementById('regenPinBtn'),
    fwPort: document.getElementById('fwPort'),
    fwCmdInput: document.getElementById('fwCmdInput'),
    copyFwBtn: document.getElementById('copyFwBtn'),
    exportBtn: document.getElementById('exportBtn'),
    importBtn: document.getElementById('importBtn'),
    importFile: document.getElementById('importFile'),
    studioToast: document.getElementById('studioToast'),
  };

  if (el.brandIcon) el.brandIcon.innerHTML = '<img src="/logo.png" alt="Pilldeck">';
  el.undoBtn.innerHTML = Icons.svg('undo', 2.5);
  el.redoBtn.innerHTML = Icons.svg('redo', 2.5);
  el.qrBtnIcon.innerHTML = Icons.svg('qr', 2.4);
  el.addCustomBtnIcon.innerHTML = Icons.svg('plus', 2.6);
  el.audioIcon.innerHTML = Icons.svg('volume-2', 2.4);
  el.brightPillIcon.innerHTML = Icons.svg('sun', 2.4);
  el.filesPillIcon.innerHTML = Icons.svg('upload', 2.4);
  el.canvasVolIcon.innerHTML = Icons.svg('volume-2', 2.4);
  el.canvasBrightIcon.innerHTML = Icons.svg('sun', 2.4);
  el.emptyIcon.innerHTML = Icons.svg('keyboard', 2.4);

  // Theme management (Light / Dark Neobrutalism)
  function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('pd_theme', t); } catch {}
    el.themeBtn.innerHTML = t === 'dark' ? Icons.svg('sun', 2.4) : Icons.svg('moon', 2.4);
  }
  const savedTheme = (() => { try { return localStorage.getItem('pd_theme'); } catch { return null; } })();
  applyTheme(savedTheme || 'light');
  el.themeBtn.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  let toastTimer = null;
  function showToast(msg) {
    el.studioToast.textContent = msg;
    el.studioToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.studioToast.hidden = true; }, 2200);
  }

  function uuid() {
    return (crypto.randomUUID && crypto.randomUUID()) || `btn-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function cloneConfig(cfg) {
    return JSON.parse(JSON.stringify(cfg));
  }

  function normalizeTargetUrl(raw, kind) {
    const val = (raw || '').trim();
    if (!val) return '';
    if (kind === 'url' && !/^[a-z][a-z0-9+.-]*:/i.test(val)) {
      return `https://${val}`;
    }
    return val;
  }

  function updateHistoryButtons() {
    el.undoBtn.disabled = state.undoStack.length === 0;
    el.redoBtn.disabled = state.redoStack.length === 0;
  }

  function recordUndo(burstKey = null) {
    if (!state.config) return;
    const now = Date.now();
    if (burstKey && burstKey === state.lastBurstKey && now - state.lastBurstAt < 700) {
      state.lastBurstAt = now;
      return;
    }
    state.undoStack.push({
      config: cloneConfig(state.config),
      selectedPageId: state.selectedPageId,
      selectedSlot: state.selectedSlot,
    });
    if (state.undoStack.length > MAX_HISTORY) state.undoStack.shift();
    state.redoStack = [];
    state.lastBurstKey = burstKey;
    state.lastBurstAt = now;
    updateHistoryButtons();
  }

  function applyHistoryEntry(entry, label) {
    state.lastBurstKey = null;
    state.config = cloneConfig(entry.config);
    const pageExists = state.config.pages.some((p) => p.id === entry.selectedPageId);
    state.selectedPageId = pageExists ? entry.selectedPageId : (state.config.pages[0]?.id || null);
    const page = getPage();
    state.selectedSlot = (page && entry.selectedSlot !== null && entry.selectedSlot < page.columns * page.rows)
      ? entry.selectedSlot
      : null;
    updateHistoryButtons();
    renderAll();
    markDirtyAndSave(true);
    showToast(label);
  }

  function performUndo() {
    if (!state.undoStack.length) return;
    const current = {
      config: cloneConfig(state.config),
      selectedPageId: state.selectedPageId,
      selectedSlot: state.selectedSlot,
    };
    state.redoStack.push(current);
    applyHistoryEntry(state.undoStack.pop(), 'Undid last change');
  }

  function performRedo() {
    if (!state.redoStack.length) return;
    const current = {
      config: cloneConfig(state.config),
      selectedPageId: state.selectedPageId,
      selectedSlot: state.selectedSlot,
    };
    state.undoStack.push(current);
    applyHistoryEntry(state.redoStack.pop(), 'Redid change');
  }

  function getUniquePageName(baseName) {
    const existing = new Set((state.config?.pages || []).map((p) => p.name));
    const cleanBase = (baseName || 'Page').replace(/\s*\(\d+\)$/, '').trim() || 'Page';
    let n = 2;
    while (n < 100) {
      const suffix = ` (${n})`;
      const candidate = `${cleanBase.slice(0, 32 - suffix.length)}${suffix}`;
      if (!existing.has(candidate)) return candidate;
      n++;
    }
    return `${cleanBase.slice(0, 26)} (More)`;
  }

  function getPage() {
    if (!state.config) return null;
    return state.config.pages.find((p) => p.id === state.selectedPageId) || state.config.pages[0] || null;
  }

  function getSelectedButton() {
    const page = getPage();
    if (!page || state.selectedSlot === null) return null;
    return page.buttons.find((b) => b.slot === state.selectedSlot) || null;
  }

  function setSaveStatus(mode, text) {
    el.saveStatus.className = `brand-sub ${mode}`;
    el.saveStatus.textContent = text;
    const dirty = state.editRev > state.savedRev;
    [el.saveBtnInspector, el.saveBtnBottom].forEach((b) => {
      if (!b) return;
      b.classList.toggle('is-dirty', dirty);
      b.textContent = dirty ? 'Save Changes *' : (b.id === 'saveBtnInspector' ? 'Saved ✓' : 'All Saved ✓');
    });
  }

  function markDirtyAndSave(immediate = false) {
    state.editRev++;
    setSaveStatus('saving', 'Unsaved changes...');
    clearTimeout(state.saveTimer);
    if (immediate) saveNow(false);
    else state.saveTimer = setTimeout(() => saveNow(false), 380);
  }

  function scheduleSave() {
    markDirtyAndSave(false);
  }

  async function saveNow(showSavedToast = false) {
    clearTimeout(state.saveTimer);
    if (state.saving) {
      // Queue another save right after the current one finishes
      state.saveTimer = setTimeout(() => saveNow(showSavedToast), 120);
      return;
    }

    const revToSave = state.editRev;
    const payload = cloneConfig(state.config);
    state.saving = true;
    setSaveStatus('saving', 'Saving...');

    try {
      const res = await fetch('/api/studio/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Save failed');

      // IMPORTANT: Never clobber newer in-progress edits made while saving!
      if (state.editRev === revToSave) {
        state.savedRev = revToSave;
        state.config = data.config;
        setSaveStatus('saved', 'Saved & synced to phones');
        if (showSavedToast) showToast('Button saved & synced!');
      } else {
        state.savedRev = Math.max(state.savedRev, revToSave);
        setSaveStatus('saving', 'Saving latest edits...');
        state.saveTimer = setTimeout(() => saveNow(showSavedToast), 120);
      }
    } catch (err) {
      setSaveStatus('', 'Save failed — click Save');
      showToast(err.message || 'Could not save config');
    } finally {
      state.saving = false;
    }
  }

  // Explicit Save buttons commit any active URL normalization and save immediately
  function handleExplicitSave() {
    const btn = getSelectedButton();
    if (btn && btn.action?.type === 'launch') {
      const kindSel = document.getElementById('launchKindSelect');
      const targetInp = document.getElementById('launchTargetInput');
      if (targetInp) {
        const kind = kindSel ? kindSel.value : (btn.action.kind || 'app');
        const fixed = normalizeTargetUrl(targetInp.value, kind);
        targetInp.value = fixed;
        btn.action = { type: 'launch', kind, target: fixed };
      }
    }
    state.editRev++;
    saveNow(true);
  }
  el.saveBtnInspector.addEventListener('click', handleExplicitSave);
  el.saveBtnBottom.addEventListener('click', handleExplicitSave);

  // Flush unsaved edits when closing/reloading tab
  window.addEventListener('beforeunload', () => {
    if (state.editRev > state.savedRev && navigator.sendBeacon) {
      // Fallback: PUT isn't supported by sendBeacon, so keepalive fetch
      try {
        fetch('/api/studio/config', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(state.config),
          keepalive: true,
        });
      } catch {}
    }
  });

  function updateAudioPill(audio) {
    if (!audio) return;
    state.audio = { ...state.audio, ...audio };
    const vol = Math.round(Number(audio.volume) || 0);
    const muted = Boolean(audio.muted);
    el.audioIcon.innerHTML = muted || vol === 0 ? Icons.svg('volume-x', 2.4) : Icons.svg('volume-2', 2.4);
    el.audioText.textContent = muted ? 'Muted' : `${vol}%`;
    const pill = document.getElementById('audioPill');
    if (pill && audio.outputName) {
      pill.title = `PC Volume: ${muted ? 'Muted' : vol + '%'} — Output: ${audio.outputName}`;
    }
    el.canvasVolIcon.innerHTML = muted || vol === 0 ? Icons.svg('volume-x', 2.4) : Icons.svg('volume-2', 2.4);
    el.canvasVolFill.style.width = `${vol}%`;
    el.canvasVolText.textContent = muted ? 'MUTE' : `${vol}%`;
    if (el.popVolSlider) {
      el.popVolSlider.value = String(vol);
      el.popVolVal.textContent = muted ? 'MUTE' : `${vol}%`;
      el.popMuteBtn.textContent = muted ? 'Unmute' : 'Mute';
      el.popMuteBtn.style.background = muted ? '#ff5c5c' : '';
      el.popMuteBtn.style.color = muted ? '#fff' : '';
    }
    if (el.popOutputSelect && state.audioOutputs.length && audio.outputId) {
      el.popOutputSelect.value = audio.outputId;
    }
  }

  function updateObsUI(obsState) {
    if (!obsState) return;
    state.obs = { ...state.obs, ...obsState };
    const connected = Boolean(state.obs.connected);
    const enabled = Boolean(state.obs.enabled);
    el.obsDot.classList.toggle('online', connected);
    if (state.obs.streaming) {
      el.obsPillText.textContent = 'OBS LIVE';
      el.obsDot.style.background = '#ef4444';
    } else if (state.obs.recording) {
      el.obsPillText.textContent = 'OBS REC';
      el.obsDot.style.background = '#f97316';
    } else {
      el.obsDot.style.background = '';
      el.obsPillText.textContent = connected ? 'OBS Ready' : 'OBS';
    }
    if (el.obsStatusBox) {
      if (!enabled) el.obsStatusBox.textContent = 'Status: Disabled';
      else if (connected) {
        const extra = [];
        if (state.obs.currentScene) extra.push(`Scene: ${state.obs.currentScene}`);
        if (state.obs.streaming) extra.push('STREAMING');
        if (state.obs.recording) extra.push('RECORDING');
        el.obsStatusBox.textContent = `Connected ✓ ${extra.length ? '— ' + extra.join(' • ') : ''}`;
      } else {
        el.obsStatusBox.textContent = `Waiting for OBS... ${state.obs.lastError ? '(' + state.obs.lastError + ')' : '(Make sure OBS is running with WebSocket enabled)'}`;
      }
    }
  }

  function pruneEmptyPages(keepPageId = null) {
    if (!state.config || state.config.pages.length <= 1) return [];
    const removedNames = [];
    for (let i = state.config.pages.length - 1; i >= 0; i--) {
      if (state.config.pages.length <= 1) break;
      const p = state.config.pages[i];
      if (p.buttons.length === 0 && p.id !== keepPageId) {
        removedNames.push(p.name);
        state.config.pages.splice(i, 1);
      }
    }
    if (!state.config.pages.some((p) => p.id === state.selectedPageId)) {
      state.selectedPageId = state.config.pages[0]?.id || null;
      state.selectedSlot = null;
    }
    return removedNames;
  }

  // Interactive Header Popovers (Volume & Brightness)
  function closeHeaderPopovers() {
    el.volumePopover.hidden = true;
    el.brightPopover.hidden = true;
  }

  el.audioPill.addEventListener('click', async (e) => {
    e.stopPropagation();
    const opening = el.volumePopover.hidden;
    closeHeaderPopovers();
    if (!opening) return;
    el.volumePopover.hidden = false;
    const devs = await fetchAudioOutputs();
    el.popOutputSelect.innerHTML = devs.length
      ? devs.map((d) => `<option value="${esc(d.id)}" ${d.isDefault ? 'selected' : ''}>${esc(d.name)}</option>`).join('')
      : '<option value="">No playback devices</option>';
  });

  el.brightPill.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = el.brightPopover.hidden;
    closeHeaderPopovers();
    if (opening) el.brightPopover.hidden = false;
  });

  el.volumePopover.addEventListener('click', (e) => e.stopPropagation());
  el.brightPopover.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('click', closeHeaderPopovers);

  let popVolTimer = null;
  function sendStudioVolume(payload) {
    fetch('/api/volume', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then((r) => r.json()).then((d) => { if (d.audio) updateAudioPill(d.audio); }).catch(() => {});
  }
  el.popVolSlider.addEventListener('input', () => {
    const val = Number(el.popVolSlider.value);
    el.popVolVal.textContent = `${val}%`;
    clearTimeout(popVolTimer);
    popVolTimer = setTimeout(() => sendStudioVolume({ value: val }), 50);
  });
  el.popMuteBtn.addEventListener('click', () => sendStudioVolume({ toggleMute: true }));
  el.volumePopover.querySelectorAll('[data-vol]').forEach((b) => {
    b.addEventListener('click', () => sendStudioVolume({ value: Number(b.dataset.vol) }));
  });
  el.popOutputSelect.addEventListener('change', () => {
    const id = el.popOutputSelect.value;
    if (!id) return;
    fetch('/api/audio/output', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'set', deviceId: id }),
    }).then((r) => r.json()).then((d) => {
      if (d.audio) {
        updateAudioPill(d.audio);
        showToast(`Output → ${d.audio.outputName}`);
      }
    }).catch(() => {});
  });

  let popBrightTimer = null;
  function sendStudioBrightness(value) {
    fetch('/api/brightness', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value }),
    }).then((r) => r.json()).then((d) => { if (d.brightness) updateBrightnessUI(d.brightness); }).catch(() => {});
  }
  el.popBrightSlider.addEventListener('input', () => {
    const val = Number(el.popBrightSlider.value);
    el.popBrightVal.textContent = `${val}%`;
    clearTimeout(popBrightTimer);
    popBrightTimer = setTimeout(() => sendStudioBrightness(val), 60);
  });
  el.brightPopover.querySelectorAll('[data-bright]').forEach((b) => {
    b.addEventListener('click', () => sendStudioBrightness(Number(b.dataset.bright)));
  });

  // OBS Studio Settings Modal
  el.obsPill.addEventListener('click', async () => {
    const obsCfg = state.config?.settings?.obs || { enabled: false, host: '127.0.0.1', port: 4455, password: '' };
    el.obsEnabledToggle.checked = Boolean(obsCfg.enabled);
    el.obsHostInput.value = obsCfg.host || '127.0.0.1';
    el.obsPortInput.value = String(obsCfg.port || 4455);
    el.obsPasswordInput.value = obsCfg.password || '';
    updateObsUI(state.obs);
    el.obsModal.hidden = false;
    try {
      const res = await fetch('/api/obs/status', { cache: 'no-store' });
      const data = await res.json();
      if (data.ok && data.obs) updateObsUI(data.obs);
    } catch {}
  });
  const closeObsModal = () => { el.obsModal.hidden = true; };
  el.closeObsBtn.addEventListener('click', closeObsModal);
  el.obsCancelBtn.addEventListener('click', closeObsModal);
  el.obsModal.addEventListener('click', (e) => { if (e.target === el.obsModal) closeObsModal(); });
  el.obsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    recordUndo();
    state.config.settings.obs = {
      enabled: el.obsEnabledToggle.checked,
      host: el.obsHostInput.value.trim() || '127.0.0.1',
      port: Number(el.obsPortInput.value) || 4455,
      password: el.obsPasswordInput.value,
    };
    state.editRev++;
    await saveNow(false);
    showToast(el.obsEnabledToggle.checked ? 'OBS settings saved — connecting...' : 'OBS integration disabled');
    setTimeout(async () => {
      try {
        const res = await fetch('/api/obs/status', { cache: 'no-store' });
        const data = await res.json();
        if (data.ok && data.obs) updateObsUI(data.obs);
      } catch {}
    }, 800);
  });

  async function fetchAudioOutputs() {
    try {
      const res = await fetch('/api/audio/outputs', { cache: 'no-store' });
      const data = await res.json();
      if (data.ok && Array.isArray(data.devices)) {
        state.audioOutputs = data.devices;
        if (data.audio) updateAudioPill(data.audio);
      }
    } catch {}
    return state.audioOutputs;
  }

  function updateBrightnessUI(br) {
    if (!br) return;
    state.brightness = {
      brightness: Math.max(0, Math.min(100, Math.round(Number(br.brightness) || 0))),
      supported: Boolean(br.supported),
    };
    el.brightPillWrap.hidden = !state.brightness.supported;
    el.brightPillText.textContent = `${state.brightness.brightness}%`;
    if (el.popBrightSlider) {
      el.popBrightSlider.value = String(state.brightness.brightness);
      el.popBrightVal.textContent = `${state.brightness.brightness}%`;
    }
    el.canvasBrightFill.style.width = `${state.brightness.brightness}%`;
    el.canvasBrightText.textContent = `${state.brightness.brightness}%`;
    const show = state.config?.settings?.showBrightnessBar !== false && state.brightness.supported;
    el.canvasBrightStrip.style.display = show ? 'flex' : 'none';
  }

  function updateClientsPill(counts, devices) {
    if (Array.isArray(devices)) state.devices = devices;
    const phones = counts?.decks || 0;
    el.clientsDot.classList.toggle('online', phones > 0);
    el.clientsText.textContent = phones === 1 ? '1 phone' : `${phones} phones`;
    if (!el.devicesModal.hidden) renderDevicesList();
  }

  function formatSince(iso) {
    if (!iso) return 'Just now';
    const diff = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  }

  function renderDevicesList() {
    const phones = state.devices.filter((d) => d.role === 'deck');
    const studios = state.devices.filter((d) => d.role === 'studio');
    const ordered = [...phones, ...studios];

    if (!ordered.length) {
      el.devicesList.innerHTML = `<div class="devices-empty">No devices connected yet. Click <strong>Pair Another Phone</strong> to scan the QR code.</div>`;
      return;
    }

    el.devicesList.innerHTML = ordered.map((d) => `
      <div class="device-card">
        <div class="device-icon ${d.role === 'studio' ? 'studio' : ''}">
          ${Icons.svg(d.role === 'studio' ? 'monitor' : 'smartphone', 2.3)}
        </div>
        <div class="device-meta">
          <div class="device-name">${esc(d.name || 'Device')}</div>
          <div class="device-sub">${esc(d.ip || '')} &bull; Connected ${esc(formatSince(d.connectedAt))}</div>
        </div>
        <span class="device-role-badge">${d.role === 'studio' ? 'PC Studio' : 'Phone'}</span>
      </div>
    `).join('');
  }

  async function refreshDevices() {
    try {
      const res = await fetch('/api/studio/devices', { cache: 'no-store' });
      const data = await res.json();
      if (data.ok) updateClientsPill(data.counts, data.devices);
    } catch {}
    renderDevicesList();
  }

  el.clientsPill.addEventListener('click', () => {
    el.devicesModal.hidden = false;
    refreshDevices();
  });
  el.closeDevicesBtn.addEventListener('click', () => { el.devicesModal.hidden = true; });
  el.devicesModal.addEventListener('click', (e) => {
    if (e.target === el.devicesModal) el.devicesModal.hidden = true;
  });
  el.refreshDevicesBtn.addEventListener('click', refreshDevices);
  el.openQrFromDevicesBtn.addEventListener('click', async () => {
    el.devicesModal.hidden = true;
    el.connectModal.hidden = false;
    await loadConnectInfo(state.config?.settings?.preferredHost || '');
  });

  // File Transfer Modal (Phone <-> PC)
  function formatBytesStudio(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  }

  function renderStudioFiles(files) {
    if (!files || !files.length) {
      el.studioFilesList.innerHTML = '<div class="devices-empty">No files yet. Drop a file above or send one from your phone!</div>';
      return;
    }
    el.studioFilesList.innerHTML = files.map((f) => `
      <div class="device-card">
        <div class="device-icon studio">${Icons.svg('file-text', 2.2)}</div>
        <div class="device-meta">
          <div class="device-name" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(f.name)}</div>
          <div class="device-sub">${formatBytesStudio(f.size)}</div>
        </div>
        <a class="btn btn-accent btn-sm" href="/api/files/download?name=${encodeURIComponent(f.name)}" download="${esc(f.name)}">Save</a>
        <button type="button" class="btn btn-danger btn-sm studio-file-del" data-del="${esc(f.name)}">Del</button>
      </div>
    `).join('');
    el.studioFilesList.querySelectorAll('.studio-file-del').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await fetch(`/api/files?name=${encodeURIComponent(btn.dataset.del)}`, { method: 'DELETE' });
        refreshStudioFiles();
      });
    });
  }

  async function refreshStudioFiles() {
    try {
      const res = await fetch('/api/files', { cache: 'no-store' });
      const data = await res.json();
      if (data.ok) renderStudioFiles(data.files);
    } catch {}
  }

  async function uploadStudioFile(file) {
    el.studioUploadStatus.hidden = false;
    el.studioUploadStatus.textContent = `Uploading "${file.name}"...`;
    try {
      const res = await fetch('/api/files/upload', {
        method: 'POST',
        headers: { 'X-File-Name': encodeURIComponent(file.name) },
        body: file,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Upload failed');
      renderStudioFiles(data.files);
      el.studioUploadStatus.textContent = `Shared "${data.name}" with your phone!`;
      setTimeout(() => { el.studioUploadStatus.hidden = true; }, 2200);
    } catch (err) {
      el.studioUploadStatus.textContent = err.message || 'Upload failed';
    }
  }

  el.filesPill.addEventListener('click', () => {
    el.filesModal.hidden = false;
    refreshStudioFiles();
  });
  el.closeFilesBtn.addEventListener('click', () => { el.filesModal.hidden = true; });
  el.filesModal.addEventListener('click', (e) => { if (e.target === el.filesModal) el.filesModal.hidden = true; });
  el.refreshStudioFilesBtn.addEventListener('click', refreshStudioFiles);
  el.openTransferFolderBtn.addEventListener('click', () => {
    fetch('/api/studio/files/open-folder', { method: 'POST' }).catch(() => {});
  });
  el.studioDropzone.addEventListener('click', () => el.studioFileInput.click());
  el.studioFileInput.addEventListener('change', async () => {
    const files = Array.from(el.studioFileInput.files || []);
    el.studioFileInput.value = '';
    for (const f of files) await uploadStudioFile(f);
  });
  el.studioDropzone.addEventListener('dragover', (e) => { e.preventDefault(); el.studioDropzone.classList.add('is-over'); });
  el.studioDropzone.addEventListener('dragleave', () => el.studioDropzone.classList.remove('is-over'));
  el.studioDropzone.addEventListener('drop', async (e) => {
    e.preventDefault();
    el.studioDropzone.classList.remove('is-over');
    const files = Array.from(e.dataTransfer?.files || []);
    for (const f of files) await uploadStudioFile(f);
  });

  function renderSidebar() {
    const cfg = state.config;
    const page = getPage();
    if (!cfg || !page) return;

    el.deckNameInput.value = cfg.settings.deckName || '';
    el.showVolumeToggle.checked = cfg.settings.showVolumeBar !== false;
    el.showBrightnessToggle.checked = cfg.settings.showBrightnessBar !== false;
    el.hapticsToggle.checked = cfg.settings.haptics !== false;
    el.requirePinToggle.checked = cfg.settings.requirePin !== false;

    el.pageNameInput.value = page.name || '';
    el.pageColsSelect.value = String(page.columns || 3);
    el.pageRowsSelect.value = String(page.rows || 4);
    el.delPageBtn.disabled = cfg.pages.length <= 1;

    el.pagesList.innerHTML = cfg.pages.map((p, idx) => `
      <div class="page-item ${p.id === page.id ? 'active' : ''}" data-page-id="${esc(p.id)}">
        <div class="page-item-info">
          <div class="page-item-name">${esc(p.name)}</div>
          <div class="page-item-meta">${p.columns}×${p.rows} &bull; ${p.buttons.length} keys</div>
        </div>
        <div class="page-item-arrows">
          <button type="button" data-move="up" data-idx="${idx}" title="Move up" ${idx === 0 ? 'disabled' : ''}>▲</button>
          <button type="button" data-move="down" data-idx="${idx}" title="Move down" ${idx === cfg.pages.length - 1 ? 'disabled' : ''}>▼</button>
        </div>
      </div>
    `).join('');

    el.pagesList.querySelectorAll('.page-item').forEach((item) => {
      item.addEventListener('click', (e) => {
        if (e.target.closest('button[data-move]')) return;
        state.selectedPageId = item.dataset.pageId;
        state.selectedSlot = null;
        renderAll();
      });
    });

    el.pagesList.querySelectorAll('button[data-move]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.idx);
        const targetIdx = btn.dataset.move === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= cfg.pages.length) return;
        recordUndo();
        const [moved] = cfg.pages.splice(idx, 1);
        cfg.pages.splice(targetIdx, 0, moved);
        renderSidebar();
        scheduleSave();
      });
    });
  }

  function renderKeyHtml(btn) {
    const labelHtml = btn.label ? `<div class="deck-key-label">${esc(btn.label)}</div>` : '';
    const subHtml = btn.subtitle ? `<div class="deck-key-sub">${esc(btn.subtitle)}</div>` : '';
    return `${Icons.renderIcon(btn.icon, btn.customImage)}${labelHtml}${subHtml}`;
  }

  function updateDragEdgeUI() {
    const pages = state.config?.pages || [];
    const idx = pages.findIndex((p) => p.id === state.selectedPageId);
    const hasPrev = idx > 0;
    const isLast = idx === pages.length - 1;

    el.dragEdgePrev.disabled = !hasPrev && !state.dragInfo;
    el.dragEdgePrev.classList.toggle('is-disabled', !hasPrev);
    el.dragEdgePrevLabel.textContent = hasPrev ? 'Prev' : 'Start';
    el.dragEdgeNextLabel.textContent = isLast ? '+ New' : 'Next';
    if (el.canvasPageCount && pages.length > 0 && idx !== -1) {
      el.canvasPageCount.textContent = `${idx + 1} / ${pages.length}`;
    }
  }

  function clearDragEdgeHover() {
    clearTimeout(state.dragEdgeTimer);
    state.dragEdgeTimer = null;
    state.dragEdgeDir = null;
    el.dragEdgePrev.classList.remove('is-hover');
    el.dragEdgeNext.classList.remove('is-hover');
  }

  function finishDragCleanup() {
    clearDragEdgeHover();
    el.canvasStage.classList.remove('is-dragging');
    state.dragSourceSlot = null;
    state.dragInfo = null;
    state.dragSourceEl = null;
    el.dragAnchor.innerHTML = '';
  }

  function switchPageDuringDrag(dir) {
    if (!state.dragInfo || !state.config) return;
    const pages = state.config.pages;
    const idx = pages.findIndex((p) => p.id === state.selectedPageId);
    if (idx === -1) return;

    let targetPage = null;
    if (dir === 'prev') {
      if (idx <= 0) return;
      targetPage = pages[idx - 1];
    } else if (dir === 'next') {
      if (idx < pages.length - 1) {
        targetPage = pages[idx + 1];
      } else {
        // Like Android home screen: dragging to right edge of last page opens a new page!
        const cur = pages[idx];
        const newPage = {
          id: `page-${uuid().slice(0, 8)}`,
          name: getUniquePageName(cur.name),
          columns: cur.columns,
          rows: cur.rows,
          buttons: [],
        };
        pages.push(newPage);
        targetPage = newPage;
      }
    }
    if (!targetPage) return;

    // Keep the dragged DOM node attached so Chromium/Firefox do NOT abort HTML5 drag!
    if (state.dragSourceEl && state.dragSourceEl.parentElement !== el.dragAnchor) {
      el.dragAnchor.appendChild(state.dragSourceEl);
    }

    state.selectedPageId = targetPage.id;
    state.selectedSlot = null;
    renderSidebar();
    renderCanvas();
    updateDragEdgeUI();
  }

  function moveDraggedButtonToPageEdge(dir) {
    if (!state.dragInfo || !state.config) return;
    const pages = state.config.pages;
    const curIdx = pages.findIndex((p) => p.id === state.selectedPageId);
    if (curIdx === -1) return;

    let dstPage = null;
    if (dir === 'prev') {
      if (curIdx <= 0) return;
      dstPage = pages[curIdx - 1];
    } else {
      if (curIdx < pages.length - 1) dstPage = pages[curIdx + 1];
      else {
        const cur = pages[curIdx];
        dstPage = {
          id: `page-${uuid().slice(0, 8)}`,
          name: getUniquePageName(cur.name),
          columns: cur.columns,
          rows: cur.rows,
          buttons: [],
        };
        pages.push(dstPage);
      }
    }

    const srcPage = pages.find((p) => p.id === state.dragInfo.fromPageId);
    if (!srcPage || dstPage.id === srcPage.id) {
      finishDragCleanup();
      return;
    }

    const maxSlots = dstPage.columns * dstPage.rows;
    const used = new Set(dstPage.buttons.map((b) => b.slot));
    let free = -1;
    for (let i = 0; i < maxSlots; i++) {
      if (!used.has(i)) { free = i; break; }
    }
    if (free === -1) {
      showToast(`"${dstPage.name}" is full — drop on a key to swap!`);
      finishDragCleanup();
      return;
    }

    const srcIdx = srcPage.buttons.findIndex((b) => b.id === state.dragInfo.buttonId);
    if (srcIdx === -1) {
      finishDragCleanup();
      return;
    }

    recordUndo();
    const [movedBtn] = srcPage.buttons.splice(srcIdx, 1);
    movedBtn.slot = free;
    dstPage.buttons.push(movedBtn);

    state.selectedPageId = dstPage.id;
    state.selectedSlot = free;
    finishDragCleanup();
    const removed = pruneEmptyPages();
    renderAll();
    markDirtyAndSave(true);
    showToast(removed.length
      ? `Moved "${movedBtn.label || 'Button'}" to "${dstPage.name}" (cleaned empty page)`
      : `Moved "${movedBtn.label || 'Button'}" to "${dstPage.name}"`);
  }

  // Bind Left/Right edge zones: permanent click navigation + drag-and-drop page flip/drop!
  [
    { el: el.dragEdgePrev, dir: 'prev' },
    { el: el.dragEdgeNext, dir: 'next' },
  ].forEach(({ el: zone, dir }) => {
    zone.addEventListener('click', () => {
      if (state.dragInfo) return;
      const pages = state.config?.pages || [];
      const idx = pages.findIndex((p) => p.id === state.selectedPageId);
      if (idx === -1) return;
      if (dir === 'prev') {
        if (idx <= 0) return;
        state.selectedPageId = pages[idx - 1].id;
      } else {
        if (idx < pages.length - 1) {
          state.selectedPageId = pages[idx + 1].id;
        } else {
          recordUndo();
          const cur = pages[idx];
          const newPage = {
            id: `page-${uuid().slice(0, 8)}`,
            name: getUniquePageName(cur.name),
            columns: cur.columns,
            rows: cur.rows,
            buttons: [],
          };
          pages.push(newPage);
          state.selectedPageId = newPage.id;
          scheduleSave();
        }
      }
      state.selectedSlot = null;
      renderAll();
    });
    zone.addEventListener('dragover', (e) => {
      if (!state.dragInfo) return;
      if (dir === 'prev' && state.config.pages.findIndex((p) => p.id === state.selectedPageId) <= 0) return;
      e.preventDefault();
      if (state.dragEdgeDir !== dir) {
        clearDragEdgeHover();
        state.dragEdgeDir = dir;
        zone.classList.add('is-hover');
        state.dragEdgeTimer = setTimeout(() => {
          zone.classList.remove('is-hover');
          state.dragEdgeDir = null;
          state.dragEdgeTimer = null;
          switchPageDuringDrag(dir);
        }, 450);
      }
    });
    zone.addEventListener('dragleave', (e) => {
      if (zone.contains(e.relatedTarget)) return;
      if (state.dragEdgeDir === dir) clearDragEdgeHover();
    });
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      moveDraggedButtonToPageEdge(dir);
    });
  });

  function renderCanvas() {
    const page = getPage();
    if (!page) return;

    el.canvasPageTitle.textContent = page.name;
    el.canvasVolumeStrip.style.display = state.config.settings.showVolumeBar !== false ? 'flex' : 'none';
    el.canvasBrightStrip.style.display = (state.config.settings.showBrightnessBar !== false && state.brightness.supported) ? 'flex' : 'none';
    updateDragEdgeUI();

    const cols = page.columns || 3;
    const rows = page.rows || 4;
    const total = cols * rows;

    el.studioGrid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    el.studioGrid.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;

    const slotMap = new Map();
    for (const b of page.buttons) slotMap.set(b.slot, b);

    el.studioGrid.innerHTML = '';
    for (let slot = 0; slot < total; slot++) {
      const wrap = document.createElement('div');
      wrap.className = `studio-slot ${state.selectedSlot === slot ? 'selected' : ''}`;
      wrap.dataset.slot = String(slot);

      const btn = slotMap.get(slot);
      if (btn) {
        const key = document.createElement('button');
        key.type = 'button';
        key.draggable = true;
        key.className = `deck-key style-${btn.style || 'filled'}`;
        key.style.setProperty('--key-color', btn.color || '#3b82f6');
        key.style.setProperty('--key-rgb', Icons.hexToRgb(btn.color || '#3b82f6'));
        key.innerHTML = renderKeyHtml(btn);

        key.addEventListener('click', () => {
          state.selectedSlot = slot;
          renderCanvas();
          renderInspector();
        });

        key.addEventListener('dragstart', (e) => {
          state.dragSourceSlot = slot;
          state.dragInfo = { buttonId: btn.id, fromPageId: page.id, fromSlot: slot };
          state.dragSourceEl = key;
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', btn.id);
          requestAnimationFrame(() => {
            el.canvasStage.classList.add('is-dragging');
            updateDragEdgeUI();
          });
        });

        key.addEventListener('dragend', () => {
          // Keep data safe on cancel and auto-clean any unused empty page created during drag
          finishDragCleanup();
          pruneEmptyPages();
          renderAll();
        });

        wrap.appendChild(key);
      } else {
        const empty = document.createElement('button');
        empty.type = 'button';
        empty.className = 'studio-slot-empty';
        empty.innerHTML = '+<span>Add key</span>';
        empty.addEventListener('click', () => {
          recordUndo();
          page.buttons.push({
            id: uuid(),
            slot,
            label: 'New Key',
            subtitle: '',
            icon: 'zap',
            customImage: null,
            color: '#3b82f6',
            style: 'glow',
            action: { type: 'hotkey', keys: '' },
          });
          state.selectedSlot = slot;
          renderAll();
          markDirtyAndSave(true);
        });
        wrap.appendChild(empty);
      }

      wrap.addEventListener('dragover', (e) => {
        if (!state.dragInfo) return;
        if (state.dragInfo.fromPageId === page.id && state.dragInfo.fromSlot === slot) return;
        e.preventDefault();
        wrap.classList.add('drag-over');
      });
      wrap.addEventListener('dragleave', () => wrap.classList.remove('drag-over'));
      wrap.addEventListener('drop', (e) => {
        e.preventDefault();
        wrap.classList.remove('drag-over');
        const info = state.dragInfo;
        if (!info) return;

        const srcPage = state.config.pages.find((p) => p.id === info.fromPageId);
        if (!srcPage) { finishDragCleanup(); return; }

        if (srcPage.id === page.id) {
          // Same-page swap/move
          if (info.fromSlot === slot) { finishDragCleanup(); return; }
          const srcBtn = page.buttons.find((b) => b.slot === info.fromSlot);
          if (!srcBtn) { finishDragCleanup(); return; }
          recordUndo();
          const dstBtn = page.buttons.find((b) => b.slot === slot);
          if (dstBtn) dstBtn.slot = info.fromSlot;
          srcBtn.slot = slot;
          state.selectedSlot = slot;
          finishDragCleanup();
          renderAll();
          scheduleSave();
        } else {
          // Cross-page move or swap!
          const srcIdx = srcPage.buttons.findIndex((b) => b.id === info.buttonId);
          if (srcIdx === -1) { finishDragCleanup(); return; }
          recordUndo();
          const [srcBtn] = srcPage.buttons.splice(srcIdx, 1);
          const dstIdx = page.buttons.findIndex((b) => b.slot === slot);
          if (dstIdx !== -1) {
            const [dstBtn] = page.buttons.splice(dstIdx, 1);
            dstBtn.slot = info.fromSlot;
            srcPage.buttons.push(dstBtn);
          }
          srcBtn.slot = slot;
          page.buttons.push(srcBtn);
          state.selectedSlot = slot;
          finishDragCleanup();
          const removed = pruneEmptyPages();
          renderAll();
          markDirtyAndSave(true);
          showToast(removed.length
            ? `Moved "${srcBtn.label || 'Button'}" to "${page.name}" (removed empty page)`
            : `Moved "${srcBtn.label || 'Button'}" to "${page.name}"`);
        }
      });

      el.studioGrid.appendChild(wrap);
    }
  }

  function renderPreviewOnly() {
    const btn = getSelectedButton();
    if (!btn) return;
    el.btnPreviewSlot.innerHTML = `
      <div class="deck-key style-${btn.style || 'filled'}" style="--key-color:${btn.color}; --key-rgb:${Icons.hexToRgb(btn.color)}">
        ${renderKeyHtml(btn)}
      </div>
    `;
    const slotEl = el.studioGrid.querySelector(`.studio-slot[data-slot="${btn.slot}"] .deck-key`);
    if (slotEl) {
      slotEl.className = `deck-key style-${btn.style || 'filled'}`;
      slotEl.style.setProperty('--key-color', btn.color || '#3b82f6');
      slotEl.style.setProperty('--key-rgb', Icons.hexToRgb(btn.color || '#3b82f6'));
      slotEl.innerHTML = renderKeyHtml(btn);
    }
  }

  function renderSwatches(activeColor) {
    el.colorSwatches.innerHTML = COLORS.map((c) => `
      <button type="button" class="swatch ${activeColor.toLowerCase() === c.toLowerCase() ? 'active' : ''}" data-color="${c}" style="background:${c}" title="${c}"></button>
    `).join('') + `<input type="color" class="color-picker-native" id="nativeColorInput" value="${esc(activeColor)}" title="Custom color">`;

    el.colorSwatches.querySelectorAll('.swatch').forEach((sw) => {
      sw.addEventListener('click', () => {
        const btn = getSelectedButton();
        if (!btn) return;
        recordUndo();
        btn.color = sw.dataset.color;
        renderSwatches(btn.color);
        renderPreviewOnly();
        scheduleSave();
      });
    });

    const native = document.getElementById('nativeColorInput');
    native.addEventListener('input', () => {
      const btn = getSelectedButton();
      if (!btn) return;
      recordUndo(`color:${btn.id}`);
      btn.color = native.value;
      renderPreviewOnly();
      scheduleSave();
    });
  }

  function renderAppIconGrid(filter = '') {
    const btn = getSelectedButton();
    const q = filter.trim().toLowerCase();
    const ids = Icons.appList.filter((id) => {
      if (!q) return true;
      const app = Icons.apps[id];
      return id.includes(q) || (app?.name || '').toLowerCase().includes(q);
    });

    el.appIconGrid.innerHTML = ids.map((id) => {
      const app = Icons.apps[id];
      const active = btn && !btn.customImage && btn.icon === `app:${id}`;
      return `
        <button type="button" class="app-icon-tile ${active ? 'active' : ''}" data-app="${id}" title="${esc(app.name)}">
          ${Icons.appBadge(id)}
          <span>${esc(app.name)}</span>
        </button>
      `;
    }).join('');

    el.appIconGrid.querySelectorAll('.app-icon-tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        const cur = getSelectedButton();
        if (!cur) return;
        const appId = tile.dataset.app;
        const app = Icons.apps[appId];
        recordUndo();
        cur.icon = `app:${appId}`;
        cur.customImage = null;

        // Auto-fill button title with app name when choosing an app!
        if (app?.name) {
          const isPlaceholder = !cur.label || cur.label === 'New Key' || cur.label === 'New Button';
          const isOtherAppName = Icons.appList.some((id) => Icons.apps[id].name === cur.label);
          if (isPlaceholder || isOtherAppName) {
            cur.label = app.name;
            el.btnLabel.value = app.name;
          }
        }

        // Also auto-suggest the app's launch target if the action is blank
        const isBlankAction = !cur.action || cur.action.type === 'none' ||
          (cur.action.type === 'hotkey' && !cur.action.keys) ||
          (cur.action.type === 'launch' && !cur.action.target);
        if (isBlankAction && APP_LAUNCH_DEFAULTS[appId]) {
          cur.action = { type: 'launch', ...APP_LAUNCH_DEFAULTS[appId] };
          renderActionFields(cur);
        }

        renderAppIconGrid(el.appIconSearch.value);
        renderPreviewOnly();
        markDirtyAndSave(true);
      });
    });
  }

  function renderIconGrid(filter = '') {
    const btn = getSelectedButton();
    const q = filter.trim().toLowerCase();
    const names = q ? Icons.list.filter((n) => n.includes(q)) : Icons.list;

    el.svgIconGrid.innerHTML = names.map((name) => `
      <button type="button" class="icon-tile ${btn && !btn.customImage && btn.icon === name ? 'active' : ''}" data-icon="${name}" title="${name}">
        ${Icons.svg(name, 2.2)}
      </button>
    `).join('');

    el.svgIconGrid.querySelectorAll('.icon-tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        const cur = getSelectedButton();
        if (!cur) return;
        recordUndo();
        cur.icon = tile.dataset.icon;
        cur.customImage = null;
        renderIconGrid(el.iconSearch.value);
        renderPreviewOnly();
        scheduleSave();
      });
    });
  }

  function renderEmojiGrid() {
    const btn = getSelectedButton();
    el.emojiGrid.innerHTML = EMOJIS.map((em) => `
      <button type="button" class="icon-tile ${btn && !btn.customImage && btn.icon === `emoji:${em}` ? 'active' : ''}" data-emoji="${em}">${em}</button>
    `).join('');

    el.emojiGrid.querySelectorAll('.icon-tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        const cur = getSelectedButton();
        if (!cur) return;
        recordUndo();
        cur.icon = `emoji:${tile.dataset.emoji}`;
        cur.customImage = null;
        renderEmojiGrid();
        renderPreviewOnly();
        scheduleSave();
      });
    });
  }

  function renderActionFields(btn) {
    const action = btn.action || { type: 'none' };
    el.actionTypeSelect.value = action.type || 'none';
    const box = el.actionFields;
    box.innerHTML = '';

    if (action.type === 'media') {
      box.innerHTML = `
        <label class="field" style="margin-top:8px">
          <span>Media command</span>
          <select id="mediaCmdSelect">
            <option value="play_pause">Play / Pause</option>
            <option value="next">Next Track</option>
            <option value="prev">Previous Track</option>
            <option value="stop">Stop</option>
            <option value="mute">Toggle Mute</option>
            <option value="vol_up">Volume Up (+)</option>
            <option value="vol_down">Volume Down (−)</option>
          </select>
        </label>
      `;
      const sel = document.getElementById('mediaCmdSelect');
      sel.value = action.command || 'play_pause';
      sel.addEventListener('change', () => {
        recordUndo();
        btn.action = { type: 'media', command: sel.value };
        scheduleSave();
      });
      return;
    }

    if (action.type === 'audio_output') {
      const renderOutputEditor = () => {
        const devs = state.audioOutputs || [];
        const optHtml = (selectedId) => devs.length
          ? devs.map((d) => `<option value="${esc(d.id)}" ${d.id === selectedId ? 'selected' : ''}>${esc(d.name)}${d.isDefault ? ' (Active)' : ''}</option>`).join('')
          : '<option value="">No active devices detected</option>';

        box.innerHTML = `
          <label class="field" style="margin-top:8px">
            <span>Switching mode</span>
            <select id="aoModeSelect">
              <option value="cycle">Cycle all playback devices</option>
              <option value="toggle">Toggle between 2 devices</option>
              <option value="set">Switch to a specific device</option>
            </select>
          </label>
          <div id="aoDeviceFields" style="margin-top:8px"></div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px">
            <span class="help-text" style="margin:0">${devs.length} device(s) found</span>
            <button type="button" class="btn btn-ghost btn-sm" id="aoRefreshBtn">Refresh Devices</button>
          </div>
          ${state.audio.outputName ? `<p class="help-text" style="margin-top:6px">Active now: <strong>${esc(state.audio.outputName)}</strong></p>` : ''}
        `;

        const modeSel = document.getElementById('aoModeSelect');
        const fieldsWrap = document.getElementById('aoDeviceFields');
        modeSel.value = action.mode || 'cycle';

        const drawModeFields = () => {
          if (modeSel.value === 'set') {
            fieldsWrap.innerHTML = `
              <label class="field">
                <span>Target output device</span>
                <select id="aoTargetSelect">${optHtml(action.deviceId || devs[0]?.id || '')}</select>
              </label>
            `;
            const tSel = document.getElementById('aoTargetSelect');
            tSel.addEventListener('change', () => {
              recordUndo();
              const chosen = devs.find((d) => d.id === tSel.value);
              btn.action = {
                type: 'audio_output',
                mode: 'set',
                deviceId: tSel.value,
                deviceName: chosen?.name || '',
                deviceA: '',
                deviceB: '',
              };
              markDirtyAndSave(true);
            });
          } else if (modeSel.value === 'toggle') {
            fieldsWrap.innerHTML = `
              <label class="field">
                <span>Device A (e.g. Speakers)</span>
                <select id="aoASelect">${optHtml(action.deviceA || devs[0]?.id || '')}</select>
              </label>
              <label class="field" style="margin-top:6px">
                <span>Device B (e.g. Headphones)</span>
                <select id="aoBSelect">${optHtml(action.deviceB || devs[1]?.id || devs[0]?.id || '')}</select>
              </label>
            `;
            const aSel = document.getElementById('aoASelect');
            const bSel = document.getElementById('aoBSelect');
            const syncAB = () => {
              recordUndo();
              btn.action = {
                type: 'audio_output',
                mode: 'toggle',
                deviceId: '',
                deviceName: '',
                deviceA: aSel.value,
                deviceB: bSel.value,
              };
              markDirtyAndSave(true);
            };
            aSel.addEventListener('change', syncAB);
            bSel.addEventListener('change', syncAB);
          } else {
            fieldsWrap.innerHTML = `<p class="help-text" style="margin:0">Each tap cycles to the next connected playback device (Speakers → Headphones → ...).</p>`;
          }
        };

        drawModeFields();

        modeSel.addEventListener('change', () => {
          recordUndo();
          btn.action = {
            type: 'audio_output',
            mode: modeSel.value,
            deviceId: modeSel.value === 'set' ? (devs[0]?.id || '') : '',
            deviceName: modeSel.value === 'set' ? (devs[0]?.name || '') : '',
            deviceA: modeSel.value === 'toggle' ? (devs[0]?.id || '') : '',
            deviceB: modeSel.value === 'toggle' ? (devs[1]?.id || devs[0]?.id || '') : '',
          };
          drawModeFields();
          markDirtyAndSave(true);
        });

        document.getElementById('aoRefreshBtn').addEventListener('click', async () => {
          await fetchAudioOutputs();
          renderOutputEditor();
        });
      };

      box.innerHTML = `<p class="help-text" style="margin-top:8px">Loading Windows audio devices...</p>`;
      fetchAudioOutputs().then(renderOutputEditor);
      return;
    }

    if (action.type === 'hotkey') {
      box.innerHTML = `
        <label class="field" style="margin-top:8px">
          <span>Key combination</span>
          <div class="hotkey-record-row">
            <input type="text" id="hotkeyInput" placeholder="e.g. Ctrl+Shift+M" value="${esc(action.keys || '')}">
            <button type="button" class="btn btn-secondary btn-sm hotkey-record-btn" id="recordHotkeyBtn">Record</button>
          </div>
        </label>
        <div class="preset-chips">
          ${HOTKEY_PRESETS.map((p) => `<button type="button" class="chip" data-keys="${esc(p.keys)}">${esc(p.label)}</button>`).join('')}
        </div>
        <p class="help-text">Supports Ctrl, Shift, Alt, Win, F1–F24, A–Z, 0–9, arrows, Space, Enter, Esc, Tab, PrtSc.</p>
      `;
      const input = document.getElementById('hotkeyInput');
      const recBtn = document.getElementById('recordHotkeyBtn');

      input.addEventListener('input', () => {
        recordUndo(`hotkey:${btn.id}`);
        btn.action = { type: 'hotkey', keys: input.value.trim() };
        scheduleSave();
      });
      box.querySelectorAll('.chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          recordUndo();
          input.value = chip.dataset.keys;
          btn.action = { type: 'hotkey', keys: chip.dataset.keys };
          if (!btn.subtitle) {
            btn.subtitle = chip.dataset.keys;
            el.btnSubtitle.value = btn.subtitle;
            renderPreviewOnly();
          }
          scheduleSave();
        });
      });
      recBtn.addEventListener('click', () => {
        if (state.recordingHotkey) { stopHotkeyRecording(); return; }
        recBtn.classList.add('recording');
        recBtn.textContent = 'Press keys...';
        const handler = (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;
          const parts = [];
          if (e.ctrlKey) parts.push('Ctrl');
          if (e.altKey) parts.push('Alt');
          if (e.shiftKey) parts.push('Shift');
          if (e.metaKey) parts.push('Win');
          let k = e.key;
          if (k === ' ') k = 'Space';
          else if (k === 'Escape') k = 'Esc';
          else if (k === 'ArrowUp') k = 'Up';
          else if (k === 'ArrowDown') k = 'Down';
          else if (k === 'ArrowLeft') k = 'Left';
          else if (k === 'ArrowRight') k = 'Right';
          else if (k.length === 1) k = k.toUpperCase();
          parts.push(k);
          const chord = parts.join('+');
          recordUndo();
          input.value = chord;
          btn.action = { type: 'hotkey', keys: chord };
          stopHotkeyRecording();
          scheduleSave();
        };
        state.recordingHotkey = { handler, recBtn };
        window.addEventListener('keydown', handler, true);
      });
      return;
    }

    if (action.type === 'launch') {
      box.innerHTML = `
        <label class="field" style="margin-top:8px">
          <span>Kind</span>
          <select id="launchKindSelect">
            <option value="app">App (.exe / alias / .bat)</option>
            <option value="url">Website / URI</option>
            <option value="folder">Folder Path</option>
          </select>
        </label>
        <label class="field" style="margin-top:6px">
          <span>Target path or URL</span>
          <input type="text" id="launchTargetInput" placeholder="https://... or notepad.exe" value="${esc(action.target || '')}">
        </label>
        <div class="preset-chips">
          ${LAUNCH_PRESETS.map((p, i) => `<button type="button" class="chip" data-preset="${i}">${esc(p.label)}</button>`).join('')}
        </div>
      `;
      const kindSel = document.getElementById('launchKindSelect');
      const targetInput = document.getElementById('launchTargetInput');
      kindSel.value = action.kind || 'app';

      const sync = (immediate = false) => {
        recordUndo(`launch:${btn.id}`);
        btn.action = { type: 'launch', kind: kindSel.value, target: targetInput.value.trim() };
        markDirtyAndSave(immediate);
      };
      kindSel.addEventListener('change', () => sync(true));
      targetInput.addEventListener('input', () => sync(false));
      targetInput.addEventListener('blur', () => {
        const fixed = normalizeTargetUrl(targetInput.value, kindSel.value);
        if (fixed !== targetInput.value.trim()) {
          targetInput.value = fixed;
        }
        btn.action = { type: 'launch', kind: kindSel.value, target: fixed };
        markDirtyAndSave(true);
      });

      box.querySelectorAll('.chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          recordUndo();
          const p = LAUNCH_PRESETS[Number(chip.dataset.preset)];
          kindSel.value = p.kind;
          targetInput.value = p.target;
          btn.action = { type: 'launch', kind: p.kind, target: p.target };
          if (btn.label === 'New Key' || !btn.label) {
            btn.label = p.label;
            el.btnLabel.value = p.label;
          }
          btn.icon = p.icon;
          btn.customImage = null;
          renderAppIconGrid(el.appIconSearch.value);
          renderPreviewOnly();
          markDirtyAndSave(true);
        });
      });
      return;
    }

    if (action.type === 'text') {
      box.innerHTML = `
        <label class="field" style="margin-top:8px">
          <span>Text to type</span>
          <textarea id="snippetText" placeholder="Hello! Thanks for joining...">${esc(action.text || '')}</textarea>
        </label>
        <label class="toggle-row" style="margin-top:6px">
          <span>Press Enter afterwards</span>
          <input type="checkbox" id="snippetEnter" ${action.pressEnter ? 'checked' : ''}>
        </label>
      `;
      const txt = document.getElementById('snippetText');
      const ent = document.getElementById('snippetEnter');
      const sync = () => {
        recordUndo(`text:${btn.id}`);
        btn.action = { type: 'text', text: txt.value, pressEnter: ent.checked };
        scheduleSave();
      };
      txt.addEventListener('input', sync);
      ent.addEventListener('change', sync);
      return;
    }

    if (action.type === 'page') {
      const pages = state.config.pages || [];
      box.innerHTML = `
        <label class="field" style="margin-top:8px">
          <span>Page navigation</span>
          <select id="pageNavMode">
            <option value="goto">Go to specific page</option>
            <option value="next">Next page</option>
            <option value="prev">Previous page</option>
          </select>
        </label>
        <label class="field" id="pageTargetWrap" style="margin-top:6px">
          <span>Target page</span>
          <select id="pageTargetSelect">
            ${pages.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}
          </select>
        </label>
      `;
      const modeSel = document.getElementById('pageNavMode');
      const targetWrap = document.getElementById('pageTargetWrap');
      const targetSel = document.getElementById('pageTargetSelect');
      modeSel.value = action.mode || 'goto';
      if (action.pageId) targetSel.value = action.pageId;
      targetWrap.style.display = modeSel.value === 'goto' ? 'flex' : 'none';

      const sync = () => {
        recordUndo();
        targetWrap.style.display = modeSel.value === 'goto' ? 'flex' : 'none';
        btn.action = { type: 'page', mode: modeSel.value, pageId: targetSel.value };
        scheduleSave();
      };
      modeSel.addEventListener('change', sync);
      targetSel.addEventListener('change', sync);
      return;
    }

    if (action.type === 'obs') {
      const renderObsEditor = () => {
        const scenes = state.obs.scenes || [];
        const inputs = state.obs.inputs || [];
        const statusText = state.obs.connected
          ? `Connected ✓ ${state.obs.currentScene ? `(${state.obs.currentScene})` : ''}`
          : 'Not connected — click OBS pill in header to set up.';
        box.innerHTML = `
          <label class="field" style="margin-top:8px">
            <span>OBS command</span>
            <select id="obsCmdSelect">
              <option value="toggle_stream">Start / Stop Stream</option>
              <option value="toggle_record">Start / Stop Record</option>
              <option value="pause_record">Pause / Resume Record</option>
              <option value="save_replay">Save Replay Buffer (Clip)</option>
              <option value="switch_scene">Switch Scene</option>
              <option value="toggle_mute">Toggle Audio Input Mute</option>
              <option value="toggle_studio_mode">Toggle Studio Mode</option>
              <option value="start_stream">Start Stream Only</option>
              <option value="stop_stream">Stop Stream Only</option>
              <option value="start_record">Start Record Only</option>
              <option value="stop_record">Stop Record Only</option>
            </select>
          </label>
          <div id="obsExtraField" style="margin-top:6px"></div>
          <p class="help-text">${esc(statusText)}</p>
        `;
        const cmdSel = document.getElementById('obsCmdSelect');
        const extra = document.getElementById('obsExtraField');
        cmdSel.value = action.command || 'toggle_stream';

        const drawExtra = () => {
          if (cmdSel.value === 'switch_scene') {
            const opts = scenes.map((s) => `<option value="${esc(s)}" ${s === action.sceneName ? 'selected' : ''}>${esc(s)}</option>`).join('');
            extra.innerHTML = scenes.length
              ? `<label class="field"><span>Scene</span><select id="obsSceneSel">${opts}</select></label>`
              : `<label class="field"><span>Scene name (exact)</span><input type="text" id="obsSceneSel" value="${esc(action.sceneName || '')}" placeholder="e.g. Starting Soon"></label>`;
            const sEl = document.getElementById('obsSceneSel');
            const evt = sEl.tagName === 'SELECT' ? 'change' : 'input';
            sEl.addEventListener(evt, () => {
              recordUndo(`obsScene:${btn.id}`);
              btn.action = { ...btn.action, type: 'obs', command: 'switch_scene', sceneName: sEl.value };
              scheduleSave();
            });
          } else if (cmdSel.value === 'toggle_mute') {
            const opts = inputs.map((s) => `<option value="${esc(s)}" ${s === action.inputName ? 'selected' : ''}>${esc(s)}</option>`).join('');
            extra.innerHTML = inputs.length
              ? `<label class="field"><span>Audio input</span><select id="obsInputSel">${opts}</select></label>`
              : `<label class="field"><span>Input name (exact)</span><input type="text" id="obsInputSel" value="${esc(action.inputName || '')}" placeholder="e.g. Mic/Aux"></label>`;
            const iEl = document.getElementById('obsInputSel');
            const evt = iEl.tagName === 'SELECT' ? 'change' : 'input';
            iEl.addEventListener(evt, () => {
              recordUndo(`obsInput:${btn.id}`);
              btn.action = { ...btn.action, type: 'obs', command: 'toggle_mute', inputName: iEl.value };
              scheduleSave();
            });
          } else {
            extra.innerHTML = '';
          }
        };
        drawExtra();
        cmdSel.addEventListener('change', () => {
          recordUndo();
          btn.action = {
            type: 'obs',
            command: cmdSel.value,
            sceneName: cmdSel.value === 'switch_scene' ? (scenes[0] || action.sceneName || '') : '',
            inputName: cmdSel.value === 'toggle_mute' ? (inputs[0] || action.inputName || '') : '',
          };
          drawExtra();
          markDirtyAndSave(true);
        });
      };
      renderObsEditor();
      return;
    }

    if (action.type === 'clock') {
      box.innerHTML = `
        <label class="field" style="margin-top:8px">
          <span>Open fullscreen OLED view in</span>
          <select id="clockModeSelect">
            <option value="clock">Clock mode</option>
            <option value="stopwatch">Stopwatch mode</option>
          </select>
        </label>
        <p class="help-text">Opens the distraction-free black OLED clock/stopwatch on your phone with auto-wake enabled.</p>
      `;
      const sel = document.getElementById('clockModeSelect');
      sel.value = action.mode === 'stopwatch' ? 'stopwatch' : 'clock';
      sel.addEventListener('change', () => {
        recordUndo();
        btn.action = { type: 'clock', mode: sel.value };
        markDirtyAndSave(true);
      });
      return;
    }

    if (action.type === 'screensaver') {
      box.innerHTML = `
        <label class="field" style="margin-top:8px">
          <span>Default lofi scene</span>
          <select id="saverSceneSelect">
            <option value="last">Last used / Gallery upload</option>
            <option value="rain">Lofi Rain</option>
          </select>
        </label>
        <p class="help-text">Users can also upload photos, GIFs, live images, or looping MP4s directly from their phone gallery.</p>
      `;
      const sel = document.getElementById('saverSceneSelect');
      sel.value = action.scene || 'rain';
      sel.addEventListener('change', () => {
        recordUndo();
        btn.action = { type: 'screensaver', scene: sel.value };
        markDirtyAndSave(true);
      });
      return;
    }

    if (action.type === 'macro') {
      if (!Array.isArray(action.steps)) action.steps = [];
      const stepsHtml = action.steps.map((s, idx) => {
        let fieldHtml = '';
        if (s.type === 'hotkey') fieldHtml = `<input type="text" class="compact-input macro-val" data-idx="${idx}" placeholder="e.g. Ctrl+L" value="${esc(s.keys || '')}">`;
        else if (s.type === 'delay') fieldHtml = `<input type="number" class="compact-input macro-val" data-idx="${idx}" min="10" max="10000" step="50" value="${esc(s.ms || 200)}">`;
        else if (s.type === 'text') fieldHtml = `<input type="text" class="compact-input macro-val" data-idx="${idx}" placeholder="Text to type" value="${esc(s.text || '')}">`;
        else if (s.type === 'launch') fieldHtml = `<input type="text" class="compact-input macro-val" data-idx="${idx}" placeholder="app.exe or https://..." value="${esc(s.target || '')}">`;
        else if (s.type === 'media') {
          fieldHtml = `
            <select class="compact-input macro-val" data-idx="${idx}">
              <option value="play_pause" ${s.command === 'play_pause' ? 'selected' : ''}>Play / Pause</option>
              <option value="next" ${s.command === 'next' ? 'selected' : ''}>Next</option>
              <option value="prev" ${s.command === 'prev' ? 'selected' : ''}>Prev</option>
              <option value="mute" ${s.command === 'mute' ? 'selected' : ''}>Mute</option>
              <option value="vol_up" ${s.command === 'vol_up' ? 'selected' : ''}>Vol +</option>
              <option value="vol_down" ${s.command === 'vol_down' ? 'selected' : ''}>Vol −</option>
            </select>
          `;
        }
        return `
          <div class="macro-step">
            <div class="macro-step-head">
              <select class="macro-type" data-idx="${idx}">
                <option value="hotkey" ${s.type === 'hotkey' ? 'selected' : ''}>Hotkey</option>
                <option value="delay" ${s.type === 'delay' ? 'selected' : ''}>Delay (ms)</option>
                <option value="text" ${s.type === 'text' ? 'selected' : ''}>Type Text</option>
                <option value="launch" ${s.type === 'launch' ? 'selected' : ''}>Launch</option>
                <option value="media" ${s.type === 'media' ? 'selected' : ''}>Media Key</option>
              </select>
              <button type="button" class="macro-step-del" data-idx="${idx}" title="Remove step">&times;</button>
            </div>
            ${fieldHtml}
          </div>
        `;
      }).join('');

      box.innerHTML = `
        <div class="macro-steps" style="margin-top:8px">${stepsHtml || '<p class="help-text">No steps yet.</p>'}</div>
        <button type="button" class="btn btn-ghost btn-sm" id="addMacroStepBtn">+ Add Step</button>
      `;

      box.querySelectorAll('.macro-type').forEach((sel) => {
        sel.addEventListener('change', () => {
          recordUndo();
          const i = Number(sel.dataset.idx);
          const t = sel.value;
          if (t === 'hotkey') action.steps[i] = { type: 'hotkey', keys: '' };
          else if (t === 'delay') action.steps[i] = { type: 'delay', ms: 250 };
          else if (t === 'text') action.steps[i] = { type: 'text', text: '', pressEnter: false };
          else if (t === 'launch') action.steps[i] = { type: 'launch', kind: 'app', target: '' };
          else if (t === 'media') action.steps[i] = { type: 'media', command: 'play_pause' };
          renderActionFields(btn);
          scheduleSave();
        });
      });

      box.querySelectorAll('.macro-val').forEach((inp) => {
        const evt = inp.tagName === 'SELECT' ? 'change' : 'input';
        inp.addEventListener(evt, () => {
          const i = Number(inp.dataset.idx);
          recordUndo(`macro:${btn.id}:${i}`);
          const step = action.steps[i];
          if (step.type === 'hotkey') step.keys = inp.value;
          else if (step.type === 'delay') step.ms = Number(inp.value) || 200;
          else if (step.type === 'text') step.text = inp.value;
          else if (step.type === 'launch') {
            step.target = inp.value;
            step.kind = /^https?:\/\//i.test(inp.value) ? 'url' : 'app';
          } else if (step.type === 'media') step.command = inp.value;
          scheduleSave();
        });
      });

      box.querySelectorAll('.macro-step-del').forEach((del) => {
        del.addEventListener('click', () => {
          recordUndo();
          action.steps.splice(Number(del.dataset.idx), 1);
          renderActionFields(btn);
          scheduleSave();
        });
      });

      document.getElementById('addMacroStepBtn').addEventListener('click', () => {
        recordUndo();
        action.steps.push({ type: 'hotkey', keys: '' });
        renderActionFields(btn);
        scheduleSave();
      });
    }
  }

  function stopHotkeyRecording() {
    if (!state.recordingHotkey) return;
    window.removeEventListener('keydown', state.recordingHotkey.handler, true);
    state.recordingHotkey.recBtn.classList.remove('recording');
    state.recordingHotkey.recBtn.textContent = 'Record';
    state.recordingHotkey = null;
  }

  function renderInspector() {
    stopHotkeyRecording();
    const btn = getSelectedButton();
    if (!btn) {
      el.inspectorEmpty.hidden = false;
      el.inspectorContent.hidden = true;
      return;
    }

    el.inspectorEmpty.hidden = true;
    el.inspectorContent.hidden = false;
    el.slotBadge.textContent = `Slot ${btn.slot + 1}`;
    el.btnLabel.value = btn.label || '';
    el.btnSubtitle.value = btn.subtitle || '';
    if (el.btnConfirmToggle) el.btnConfirmToggle.checked = Boolean(btn.confirm);

    el.styleSegment.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('active', b.dataset.style === (btn.style || 'filled'));
    });

    renderSwatches(btn.color || '#3b82f6');
    renderAppIconGrid(el.appIconSearch.value);
    renderIconGrid(el.iconSearch.value);
    renderEmojiGrid();
    renderPreviewOnly();
    renderActionFields(btn);
    setSaveStatus(state.editRev > state.savedRev ? 'saving' : '', state.editRev > state.savedRev ? 'Unsaved changes...' : 'All changes synced');
  }

  function renderAll() {
    renderSidebar();
    renderCanvas();
    renderInspector();
  }

  el.btnLabel.addEventListener('input', () => {
    const btn = getSelectedButton();
    if (!btn) return;
    recordUndo(`label:${btn.id}`);
    btn.label = el.btnLabel.value;
    renderPreviewOnly();
    scheduleSave();
  });

  el.btnSubtitle.addEventListener('input', () => {
    const btn = getSelectedButton();
    if (!btn) return;
    recordUndo(`subtitle:${btn.id}`);
    btn.subtitle = el.btnSubtitle.value;
    renderPreviewOnly();
    scheduleSave();
  });

  if (el.btnConfirmToggle) {
    el.btnConfirmToggle.addEventListener('change', () => {
      const btn = getSelectedButton();
      if (!btn) return;
      recordUndo();
      btn.confirm = el.btnConfirmToggle.checked;
      markDirtyAndSave(true);
    });
  }

  el.styleSegment.querySelectorAll('button').forEach((b) => {
    b.addEventListener('click', () => {
      const btn = getSelectedButton();
      if (!btn) return;
      recordUndo();
      btn.style = b.dataset.style;
      el.styleSegment.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
      renderPreviewOnly();
      scheduleSave();
    });
  });

  el.iconTabs.querySelectorAll('button').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.iconTab = tab.dataset.tab;
      el.iconTabs.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === tab));
      el.iconTabApps.hidden = state.iconTab !== 'apps';
      el.iconTabSvg.hidden = state.iconTab !== 'svg';
      el.iconTabEmoji.hidden = state.iconTab !== 'emoji';
      el.iconTabImage.hidden = state.iconTab !== 'image';
    });
  });

  el.appIconSearch.addEventListener('input', () => renderAppIconGrid(el.appIconSearch.value));
  el.iconSearch.addEventListener('input', () => renderIconGrid(el.iconSearch.value));

  el.applyEmojiBtn.addEventListener('click', () => {
    const btn = getSelectedButton();
    const val = el.customEmojiInput.value.trim();
    if (!btn || !val) return;
    recordUndo();
    btn.icon = `emoji:${val}`;
    btn.customImage = null;
    renderPreviewOnly();
    scheduleSave();
  });

  el.uploadImageBtn.addEventListener('click', () => el.iconImageInput.click());
  el.clearImageBtn.addEventListener('click', () => {
    const btn = getSelectedButton();
    if (!btn) return;
    recordUndo();
    btn.customImage = null;
    renderPreviewOnly();
    scheduleSave();
  });

  el.iconImageInput.addEventListener('change', () => {
    const btn = getSelectedButton();
    const file = el.iconImageInput.files[0];
    if (!btn || !file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const scale = Math.max(size / img.width, size / img.height);
        ctx.drawImage(img, (size - img.width * scale) / 2, (size - img.height * scale) / 2, img.width * scale, img.height * scale);
        recordUndo();
        btn.customImage = canvas.toDataURL('image/png');
        renderPreviewOnly();
        scheduleSave();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    el.iconImageInput.value = '';
  });

  el.actionTypeSelect.addEventListener('change', () => {
    const btn = getSelectedButton();
    if (!btn) return;
    recordUndo();
    const t = el.actionTypeSelect.value;
    if (t === 'media') btn.action = { type: 'media', command: 'play_pause' };
    else if (t === 'audio_output') btn.action = { type: 'audio_output', mode: 'cycle', deviceId: '', deviceName: '', deviceA: '', deviceB: '' };
    else if (t === 'obs') btn.action = { type: 'obs', command: 'toggle_stream', sceneName: '', inputName: '' };
    else if (t === 'hotkey') btn.action = { type: 'hotkey', keys: '' };
    else if (t === 'launch') btn.action = { type: 'launch', kind: 'url', target: '' };
    else if (t === 'text') btn.action = { type: 'text', text: '', pressEnter: false };
    else if (t === 'macro') btn.action = { type: 'macro', steps: [{ type: 'hotkey', keys: '' }] };
    else if (t === 'page') btn.action = { type: 'page', mode: 'next', pageId: state.config.pages[0]?.id || '' };
    else if (t === 'clock') btn.action = { type: 'clock', mode: 'clock' };
    else if (t === 'screensaver') btn.action = { type: 'screensaver', scene: 'rain' };
    else btn.action = { type: 'none' };
    renderActionFields(btn);
    scheduleSave();
  });

  el.testActionBtn.addEventListener('click', async () => {
    const btn = getSelectedButton();
    if (!btn) return;
    if (btn.action.type === 'page' || btn.action.type === 'clock' || btn.action.type === 'screensaver') {
      showToast('This opens directly on your phone deck!');
      return;
    }
    try {
      const res = await fetch('/api/studio/test-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: btn.action }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Failed');
      if (data.audio) updateAudioPill(data.audio);
      if (btn.action.type === 'audio_output' && data.audio?.outputName) {
        showToast(`Output → ${data.audio.outputName}`);
      } else {
        showToast(`Triggered "${btn.label || 'Button'}"`);
      }
    } catch (err) {
      showToast(err.message || 'Action failed');
    }
  });

  el.dupBtnBtn.addEventListener('click', () => {
    const page = getPage();
    const btn = getSelectedButton();
    if (!page || !btn) return;
    const maxSlots = page.columns * page.rows;
    const used = new Set(page.buttons.map((b) => b.slot));
    let free = -1;
    for (let i = 0; i < maxSlots; i++) {
      if (!used.has(i)) { free = i; break; }
    }
    if (free === -1) { showToast('No empty slots left on this page.'); return; }
    recordUndo();
    const copy = JSON.parse(JSON.stringify(btn));
    copy.id = uuid();
    copy.slot = free;
    page.buttons.push(copy);
    state.selectedSlot = free;
    renderAll();
    markDirtyAndSave(true);
  });

  el.deleteBtnBtn.addEventListener('click', () => {
    const page = getPage();
    if (!page || state.selectedSlot === null) return;
    recordUndo();
    page.buttons = page.buttons.filter((b) => b.slot !== state.selectedSlot);
    state.selectedSlot = null;
    const removed = pruneEmptyPages();
    renderAll();
    markDirtyAndSave(true);
    if (removed.length) showToast(`Removed empty page "${removed[0]}"`);
  });

  // One-click Streamer Kit Page!
  el.addStreamerKitBtn.addEventListener('click', () => {
    recordUndo();
    const id = `page-stream-${uuid().slice(0, 6)}`;
    const pageName = state.config.pages.some((p) => p.name === 'Streamer Deck')
      ? getUniquePageName('Streamer Deck')
      : 'Streamer Deck';
    state.config.pages.push({
      id,
      name: pageName,
      columns: 3,
      rows: 4,
      buttons: [
        { id: uuid(), slot: 0, label: 'Go Live', subtitle: 'OBS Stream', icon: 'radio', customImage: null, color: '#ef4444', style: 'filled', confirm: true, action: { type: 'obs', command: 'toggle_stream', sceneName: '', inputName: '' } },
        { id: uuid(), slot: 1, label: 'Record', subtitle: 'OBS Rec', icon: 'video', customImage: null, color: '#f97316', style: 'filled', confirm: false, action: { type: 'obs', command: 'toggle_record', sceneName: '', inputName: '' } },
        { id: uuid(), slot: 2, label: 'Save Clip', subtitle: 'Replay Buf', icon: 'film', customImage: null, color: '#facc15', style: 'filled', confirm: false, action: { type: 'obs', command: 'save_replay', sceneName: '', inputName: '' } },
        { id: uuid(), slot: 3, label: 'Mute Mic', subtitle: 'Ctrl+Shift+M', icon: 'mic-off', customImage: null, color: '#ff5c5c', style: 'glow', confirm: false, action: { type: 'hotkey', keys: 'Ctrl+Shift+M' } },
        { id: uuid(), slot: 4, label: 'Audio Out', subtitle: 'Cycle', icon: 'headphones', customImage: null, color: '#a855f7', style: 'glow', confirm: false, action: { type: 'audio_output', mode: 'cycle', deviceId: '', deviceName: '', deviceA: '', deviceB: '' } },
        { id: uuid(), slot: 5, label: 'OBS Studio', subtitle: 'Launch', icon: 'app:obs', customImage: null, color: '#18181b', style: 'outline', confirm: false, action: { type: 'launch', kind: 'app', target: 'obs64.exe' } },
        { id: uuid(), slot: 6, label: 'Discord', subtitle: '', icon: 'app:discord', customImage: null, color: '#5865f2', style: 'glow', confirm: false, action: { type: 'launch', kind: 'url', target: 'discord:' } },
        { id: uuid(), slot: 7, label: 'Spotify', subtitle: '', icon: 'app:spotify', customImage: null, color: '#1db954', style: 'glow', confirm: false, action: { type: 'launch', kind: 'url', target: 'spotify:' } },
        { id: uuid(), slot: 8, label: 'Twitch', subtitle: 'Dashboard', icon: 'app:twitch', customImage: null, color: '#9146ff', style: 'glow', confirm: false, action: { type: 'launch', kind: 'url', target: 'https://dashboard.twitch.tv' } },
        { id: uuid(), slot: 9, label: 'YouTube', subtitle: 'Studio', icon: 'app:youtube', customImage: null, color: '#ff0000', style: 'glow', confirm: false, action: { type: 'launch', kind: 'url', target: 'https://studio.youtube.com' } },
        { id: uuid(), slot: 10, label: 'Screenshot', subtitle: 'Win+Shift+S', icon: 'camera', customImage: null, color: '#06b6d4', style: 'outline', confirm: false, action: { type: 'hotkey', keys: 'Win+Shift+S' } },
        { id: uuid(), slot: 11, label: 'Desk Clock', subtitle: 'HH:MM:SS', icon: 'clock', customImage: null, color: '#18181b', style: 'filled', confirm: false, action: { type: 'clock', mode: 'clock' } },
      ],
    });
    state.selectedPageId = id;
    state.selectedSlot = null;
    renderAll();
    markDirtyAndSave(true);
    showToast(`Added "${pageName}" — click OBS pill to link live status!`);
  });

  // Page controls
  el.addPageBtn.addEventListener('click', () => {
    recordUndo();
    const id = `page-${uuid().slice(0, 8)}`;
    state.config.pages.push({
      id,
      name: `Page ${state.config.pages.length + 1}`,
      columns: 3,
      rows: 4,
      buttons: [],
    });
    state.selectedPageId = id;
    state.selectedSlot = null;
    renderAll();
    markDirtyAndSave(true);
  });

  el.pageNameInput.addEventListener('input', () => {
    const page = getPage();
    if (!page) return;
    recordUndo(`pageName:${page.id}`);
    page.name = el.pageNameInput.value;
    el.canvasPageTitle.textContent = page.name;
    renderSidebar();
    scheduleSave();
  });

  function resizePageGrid() {
    const page = getPage();
    if (!page) return;
    const newCols = Number(el.pageColsSelect.value);
    const newRows = Number(el.pageRowsSelect.value);
    if (newCols === page.columns && newRows === page.rows) return;

    recordUndo();
    page.columns = newCols;
    page.rows = newRows;
    const maxSlots = newCols * newRows;

    const keeping = [];
    const overflow = [];
    for (const b of page.buttons) {
      if (b.slot < maxSlots) keeping.push(b);
      else overflow.push(b);
    }
    page.buttons = keeping;

    if (overflow.length > 0) {
      overflow.sort((a, b) => a.slot - b.slot);
      const pageIdx = state.config.pages.findIndex((p) => p.id === page.id);
      const createdPages = [];
      for (let i = 0; i < overflow.length; i += maxSlots) {
        const chunk = overflow.slice(i, i + maxSlots).map((btn, slotIdx) => ({ ...btn, slot: slotIdx }));
        const newPage = {
          id: `page-${uuid().slice(0, 8)}`,
          name: getUniquePageName(page.name),
          columns: newCols,
          rows: newRows,
          buttons: chunk,
        };
        state.config.pages.splice(pageIdx + 1 + createdPages.length, 0, newPage);
        createdPages.push(newPage);
      }
      showToast(createdPages.length === 1
        ? `Moved ${overflow.length} ${overflow.length === 1 ? 'button' : 'buttons'} to "${createdPages[0].name}"`
        : `Moved ${overflow.length} buttons to ${createdPages.length} new pages`);
    }

    if (state.selectedSlot !== null && state.selectedSlot >= maxSlots) state.selectedSlot = null;
    renderAll();
    markDirtyAndSave(true);
  }
  el.pageColsSelect.addEventListener('change', resizePageGrid);
  el.pageRowsSelect.addEventListener('change', resizePageGrid);

  el.dupPageBtn.addEventListener('click', () => {
    const page = getPage();
    if (!page) return;
    recordUndo();
    const copy = JSON.parse(JSON.stringify(page));
    copy.id = `page-${uuid().slice(0, 8)}`;
    copy.name = `${page.name} Copy`.slice(0, 32);
    copy.buttons.forEach((b) => { b.id = uuid(); });
    state.config.pages.push(copy);
    state.selectedPageId = copy.id;
    state.selectedSlot = null;
    renderAll();
    markDirtyAndSave(true);
  });

  el.delPageBtn.addEventListener('click', () => {
    if (state.config.pages.length <= 1) return;
    const page = getPage();
    if (!page || !confirm(`Delete page "${page.name}"?`)) return;
    recordUndo();
    state.config.pages = state.config.pages.filter((p) => p.id !== page.id);
    state.selectedPageId = state.config.pages[0].id;
    state.selectedSlot = null;
    renderAll();
    markDirtyAndSave(true);
  });

  // Global deck settings
  el.deckNameInput.addEventListener('input', () => {
    recordUndo('deckName');
    state.config.settings.deckName = el.deckNameInput.value;
    scheduleSave();
  });
  el.showVolumeToggle.addEventListener('change', () => {
    recordUndo();
    state.config.settings.showVolumeBar = el.showVolumeToggle.checked;
    el.canvasVolumeStrip.style.display = el.showVolumeToggle.checked ? 'flex' : 'none';
    markDirtyAndSave(true);
  });
  el.showBrightnessToggle.addEventListener('change', () => {
    recordUndo();
    state.config.settings.showBrightnessBar = el.showBrightnessToggle.checked;
    el.canvasBrightStrip.style.display = (el.showBrightnessToggle.checked && state.brightness.supported) ? 'flex' : 'none';
    markDirtyAndSave(true);
  });
  el.hapticsToggle.addEventListener('change', () => {
    recordUndo();
    state.config.settings.haptics = el.hapticsToggle.checked;
    markDirtyAndSave(true);
  });
  el.requirePinToggle.addEventListener('change', () => {
    recordUndo();
    state.config.settings.requirePin = el.requirePinToggle.checked;
    markDirtyAndSave(true);
  });

  // Export / Import
  el.exportBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state.config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pilldeck-config.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup exported');
  });

  el.importBtn.addEventListener('click', () => el.importFile.click());
  el.importFile.addEventListener('change', () => {
    const file = el.importFile.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(reader.result);
        recordUndo();
        state.config = parsed;
        state.editRev++;
        await saveNow(false);
        state.selectedPageId = state.config.pages[0]?.id || null;
        state.selectedSlot = null;
        renderAll();
        showToast('Config imported & synced!');
      } catch {
        showToast('Invalid JSON backup file');
      }
    };
    reader.readAsText(file);
    el.importFile.value = '';
  });

  // Connect Phone QR modal
  async function loadConnectInfo(hostOverride) {
    el.qrImage.hidden = true;
    el.qrStatus.classList.remove('is-error');
    el.qrStatus.textContent = 'Generating QR code...';
    el.qrStatus.hidden = false;

    try {
      const qs = hostOverride ? `?host=${encodeURIComponent(hostOverride)}` : '';
      const res = await fetch(`/api/studio/connect-info${qs}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.qrDataUrl) throw new Error(data.error || 'Could not generate QR code.');

      el.qrImage.src = data.qrDataUrl;
      el.qrImage.hidden = false;
      el.qrStatus.hidden = true;
      el.deckUrlInput.value = data.deckUrl;
      el.pinCodeValue.textContent = data.pin;
      el.pinInfoBox.style.display = data.requirePin ? 'flex' : 'none';
      el.fwPort.textContent = String(data.port);
      el.fwCmdInput.value = data.firewallCommand;

      el.hostSelect.innerHTML = (data.addresses || []).map((a) =>
        `<option value="${esc(a.address)}" ${a.address === data.host ? 'selected' : ''}>${esc(a.address)} (${esc(a.name)})</option>`
      ).join('') || `<option value="${esc(data.host)}">${esc(data.host)}</option>`;
    } catch (err) {
      el.qrImage.hidden = true;
      el.qrStatus.classList.add('is-error');
      el.qrStatus.textContent = err.message || 'QR generation failed. Refresh and try again.';
      el.qrStatus.hidden = false;
    }
  }

  function copyText(value, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(value).then(() => showToast(successMsg)).catch(() => fallbackCopy(value, successMsg));
    } else {
      fallbackCopy(value, successMsg);
    }
  }

  function fallbackCopy(value, successMsg) {
    const tmp = document.createElement('textarea');
    tmp.value = value;
    tmp.style.position = 'fixed';
    tmp.style.opacity = '0';
    document.body.appendChild(tmp);
    tmp.select();
    try { document.execCommand('copy'); showToast(successMsg); }
    catch { showToast('Select the field and press Ctrl+C'); }
    tmp.remove();
  }

  el.connectBtn.addEventListener('click', async () => {
    el.connectModal.hidden = false;
    await loadConnectInfo(state.config?.settings?.preferredHost || '');
  });
  el.closeConnectBtn.addEventListener('click', () => { el.connectModal.hidden = true; });
  el.connectModal.addEventListener('click', (e) => {
    if (e.target === el.connectModal) el.connectModal.hidden = true;
  });
  el.hostSelect.addEventListener('change', async () => {
    const host = el.hostSelect.value;
    if (state.config) {
      state.config.settings.preferredHost = host;
      state.editRev++;
      await saveNow(false);
    }
    await loadConnectInfo(host);
  });
  el.regenPinBtn.addEventListener('click', async () => {
    try {
      const res = await fetch('/api/studio/regenerate-pin', { method: 'POST' });
      const data = await res.json();
      if (data.ok) {
        state.config = data.config;
        await loadConnectInfo(el.hostSelect.value);
        showToast('New PIN generated — rescan QR on phone');
      } else throw new Error(data.error || 'Could not regenerate PIN');
    } catch (err) { showToast(err.message || 'Could not regenerate PIN'); }
  });
  el.copyUrlBtn.addEventListener('click', () => copyText(el.deckUrlInput.value, 'Deck URL copied'));
  el.copyFwBtn.addEventListener('click', () => copyText(el.fwCmdInput.value, 'Firewall command copied'));

  // Quick Add Custom Button Modal
  const QUICK_DEFAULTS = {
    app: { icon: 'app:discord', color: '#3b82f6' },
    url: { icon: 'app:youtube', color: '#ff5c5c' },
    hotkey: { icon: 'keyboard', color: '#facc15' },
    media: { icon: 'volume-2', color: '#22c55e' },
    text: { icon: 'type', color: '#06b6d4' },
    folder: { icon: 'app:explorer', color: '#fb923c' },
    audio_output: { icon: 'headphones', color: '#a855f7' },
    clock: { icon: 'clock', color: '#18181b' },
  };
  let qaKind = 'app';
  let qaColor = '#3b82f6';
  let qaIcon = 'app:discord';
  let qaRecording = null;

  el.quickTypeGrid.querySelectorAll('.qt-icon').forEach((span) => {
    span.innerHTML = Icons.svg(span.dataset.icon, 2.4);
  });

  function stopQaRecording() {
    if (!qaRecording) return;
    window.removeEventListener('keydown', qaRecording.handler, true);
    qaRecording.btn.classList.remove('recording');
    qaRecording.btn.textContent = 'Record';
    qaRecording = null;
  }

  function renderQaColors() {
    const swatches = COLORS.slice(0, 12);
    el.qaColors.innerHTML = swatches.map((c) => `
      <button type="button" class="swatch ${qaColor.toLowerCase() === c.toLowerCase() ? 'active' : ''}" data-color="${c}" style="background:${c}"></button>
    `).join('');
    el.qaColors.querySelectorAll('.swatch').forEach((sw) => {
      sw.addEventListener('click', () => { qaColor = sw.dataset.color; renderQaColors(); });
    });
  }

  function renderQaDynamicField() {
    stopQaRecording();
    const box = el.qaDynamicField;
    if (qaKind === 'app') {
      box.innerHTML = `
        <label class="field">
          <span>App name, path, or .bat script</span>
          <input type="text" id="qaValue" placeholder="e.g. notepad.exe, spotify:, C:\\path\\app.exe" required>
        </label>
        <div class="preset-chips">
          ${LAUNCH_PRESETS.filter((p) => p.kind === 'app' || p.target === 'spotify:' || p.target === 'discord:').map((p) =>
            `<button type="button" class="chip" data-val="${esc(p.target)}" data-label="${esc(p.label)}" data-icon="${esc(p.icon)}">${esc(p.label)}</button>`
          ).join('')}
        </div>
      `;
    } else if (qaKind === 'url') {
      box.innerHTML = `
        <label class="field">
          <span>Website URL</span>
          <input type="text" id="qaValue" placeholder="https://www.youtube.com" required>
        </label>
        <div class="preset-chips">
          <button type="button" class="chip" data-val="https://www.youtube.com" data-label="YouTube" data-icon="app:youtube">YouTube</button>
          <button type="button" class="chip" data-val="https://github.com" data-label="GitHub" data-icon="app:github">GitHub</button>
          <button type="button" class="chip" data-val="https://mail.google.com" data-label="Gmail" data-icon="app:gmail">Gmail</button>
          <button type="button" class="chip" data-val="https://chatgpt.com" data-label="ChatGPT" data-icon="app:chatgpt">ChatGPT</button>
          <button type="button" class="chip" data-val="https://www.netflix.com" data-label="Netflix" data-icon="app:netflix">Netflix</button>
          <button type="button" class="chip" data-val="https://www.reddit.com" data-label="Reddit" data-icon="app:reddit">Reddit</button>
        </div>
      `;
    } else if (qaKind === 'folder') {
      box.innerHTML = `
        <label class="field">
          <span>Folder path</span>
          <input type="text" id="qaValue" placeholder="%USERPROFILE%\\Downloads" required>
        </label>
        <div class="preset-chips">
          <button type="button" class="chip" data-val="%USERPROFILE%\\Downloads" data-label="Downloads" data-icon="app:explorer">Downloads</button>
          <button type="button" class="chip" data-val="%USERPROFILE%\\Desktop" data-label="Desktop" data-icon="monitor">Desktop</button>
          <button type="button" class="chip" data-val="%USERPROFILE%\\Documents" data-label="Documents" data-icon="folder">Documents</button>
        </div>
      `;
    } else if (qaKind === 'hotkey') {
      box.innerHTML = `
        <label class="field">
          <span>Keyboard shortcut</span>
          <div class="hotkey-record-row">
            <input type="text" id="qaValue" placeholder="e.g. Ctrl+Shift+M" required>
            <button type="button" class="btn btn-secondary btn-sm hotkey-record-btn" id="qaRecordBtn">Record</button>
          </div>
        </label>
        <div class="preset-chips">
          ${HOTKEY_PRESETS.slice(0, 6).map((p) =>
            `<button type="button" class="chip" data-val="${esc(p.keys)}" data-label="${esc(p.label)}" data-icon="keyboard">${esc(p.label)}</button>`
          ).join('')}
        </div>
      `;
      const recBtn = document.getElementById('qaRecordBtn');
      const valInput = document.getElementById('qaValue');
      recBtn.addEventListener('click', () => {
        if (qaRecording) { stopQaRecording(); return; }
        recBtn.classList.add('recording');
        recBtn.textContent = 'Press keys...';
        const handler = (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;
          const parts = [];
          if (e.ctrlKey) parts.push('Ctrl');
          if (e.altKey) parts.push('Alt');
          if (e.shiftKey) parts.push('Shift');
          if (e.metaKey) parts.push('Win');
          let k = e.key;
          if (k === ' ') k = 'Space';
          else if (k === 'Escape') k = 'Esc';
          else if (k === 'ArrowUp') k = 'Up';
          else if (k === 'ArrowDown') k = 'Down';
          else if (k === 'ArrowLeft') k = 'Left';
          else if (k === 'ArrowRight') k = 'Right';
          else if (k.length === 1) k = k.toUpperCase();
          parts.push(k);
          valInput.value = parts.join('+');
          stopQaRecording();
        };
        qaRecording = { handler, btn: recBtn };
        window.addEventListener('keydown', handler, true);
      });
    } else if (qaKind === 'media') {
      box.innerHTML = `
        <label class="field">
          <span>Media command</span>
          <select id="qaValue">
            <option value="play_pause">Play / Pause</option>
            <option value="next">Next Track</option>
            <option value="prev">Previous Track</option>
            <option value="stop">Stop</option>
            <option value="mute">Toggle Mute</option>
            <option value="vol_up">Volume Up (+)</option>
            <option value="vol_down">Volume Down (−)</option>
          </select>
        </label>
      `;
    } else if (qaKind === 'audio_output') {
      box.innerHTML = `<p class="help-text">Loading playback devices...</p>`;
      if (!el.qaLabel.value) el.qaLabel.value = 'Switch Audio';
      fetchAudioOutputs().then((devs) => {
        if (qaKind !== 'audio_output') return;
        const opts = devs.map((d) => `<option value="${esc(d.id)}" data-name="${esc(d.name)}">${esc(d.name)}${d.isDefault ? ' (Active)' : ''}</option>`).join('');
        box.innerHTML = `
          <label class="field">
            <span>Switching mode</span>
            <select id="qaValue">
              <option value="__cycle__">Cycle all playback devices</option>
              ${opts}
            </select>
          </label>
          <p class="help-text">Pick a specific device for a dedicated Speakers/Headphones button, or leave on Cycle.</p>
        `;
      });
    } else if (qaKind === 'clock') {
      if (!el.qaLabel.value) el.qaLabel.value = 'Clock';
      box.innerHTML = `
        <label class="field">
          <span>Default mode</span>
          <select id="qaValue">
            <option value="clock">Clock</option>
            <option value="stopwatch">Stopwatch</option>
          </select>
        </label>
        <p class="help-text">Opens the pure-black OLED clock/stopwatch directly on your phone.</p>
      `;
    } else if (qaKind === 'text') {
      box.innerHTML = `
        <label class="field">
          <span>Text snippet to type</span>
          <textarea id="qaValue" placeholder="Paste your text snippet..." required></textarea>
        </label>
        <label class="toggle-row">
          <span>Press Enter afterwards</span>
          <input type="checkbox" id="qaPressEnter">
        </label>
      `;
    }

    box.querySelectorAll('.chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const valInput = document.getElementById('qaValue');
        if (valInput) valInput.value = chip.dataset.val;
        if (chip.dataset.label) el.qaLabel.value = chip.dataset.label;
        if (chip.dataset.icon) qaIcon = chip.dataset.icon;
      });
    });
  }

  function openAddBtnModal() {
    const page = getPage();
    if (!page) return;
    const isFull = page.buttons.length >= page.columns * page.rows;
    el.qaSlotHint.textContent = isFull
      ? `"${page.name}" is full — will automatically create a new page.`
      : `Adds to the next open slot on "${page.name}".`;

    qaKind = 'app';
    qaColor = QUICK_DEFAULTS.app.color;
    qaIcon = QUICK_DEFAULTS.app.icon;
    el.qaLabel.value = '';
    el.quickTypeGrid.querySelectorAll('.quick-type-tile').forEach((t) => t.classList.toggle('active', t.dataset.kind === qaKind));
    renderQaColors();
    renderQaDynamicField();
    el.addBtnModal.hidden = false;
    setTimeout(() => el.qaLabel.focus(), 60);
  }

  function closeAddBtnModal() {
    stopQaRecording();
    el.addBtnModal.hidden = true;
  }

  el.addCustomBtn.addEventListener('click', openAddBtnModal);
  el.closeAddBtnModal.addEventListener('click', closeAddBtnModal);
  el.cancelAddBtn.addEventListener('click', closeAddBtnModal);
  el.addBtnModal.addEventListener('click', (e) => {
    if (e.target === el.addBtnModal) closeAddBtnModal();
  });

  el.quickTypeGrid.querySelectorAll('.quick-type-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      qaKind = tile.dataset.kind;
      const def = QUICK_DEFAULTS[qaKind] || QUICK_DEFAULTS.app;
      qaColor = def.color;
      qaIcon = def.icon;
      el.quickTypeGrid.querySelectorAll('.quick-type-tile').forEach((t) => t.classList.toggle('active', t === tile));
      renderQaColors();
      renderQaDynamicField();
    });
  });

  el.quickAddForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const label = el.qaLabel.value.trim();
    const valEl = document.getElementById('qaValue');
    const rawVal = valEl ? valEl.value.trim() : '';
    if (!label || !rawVal) return;

    let action;
    let subtitle = '';
    if (qaKind === 'app') action = { type: 'launch', kind: 'app', target: rawVal };
    else if (qaKind === 'url') action = { type: 'launch', kind: 'url', target: normalizeTargetUrl(rawVal, 'url') };
    else if (qaKind === 'folder') action = { type: 'launch', kind: 'folder', target: rawVal };
    else if (qaKind === 'hotkey') { action = { type: 'hotkey', keys: rawVal }; subtitle = rawVal; }
    else if (qaKind === 'media') action = { type: 'media', command: rawVal };
    else if (qaKind === 'audio_output') {
      if (rawVal === '__cycle__') {
        action = { type: 'audio_output', mode: 'cycle', deviceId: '', deviceName: '', deviceA: '', deviceB: '' };
      } else {
        const chosenOpt = valEl.selectedOptions?.[0];
        action = {
          type: 'audio_output',
          mode: 'set',
          deviceId: rawVal,
          deviceName: chosenOpt?.dataset?.name || '',
          deviceA: '',
          deviceB: '',
        };
      }
    }
    else if (qaKind === 'clock') action = { type: 'clock', mode: rawVal === 'stopwatch' ? 'stopwatch' : 'clock' };
    else if (qaKind === 'text') action = { type: 'text', text: valEl.value, pressEnter: Boolean(document.getElementById('qaPressEnter')?.checked) };

    recordUndo();

    let targetPage = getPage();
    const maxSlots = targetPage.columns * targetPage.rows;
    const used = new Set(targetPage.buttons.map((b) => b.slot));
    let slot = -1;
    for (let i = 0; i < maxSlots; i++) {
      if (!used.has(i)) { slot = i; break; }
    }

    let createdNewPage = false;
    if (slot === -1) {
      const newPage = {
        id: `page-${uuid().slice(0, 8)}`,
        name: getUniquePageName(targetPage.name),
        columns: targetPage.columns,
        rows: targetPage.rows,
        buttons: [],
      };
      const idx = state.config.pages.findIndex((p) => p.id === targetPage.id);
      state.config.pages.splice(idx + 1, 0, newPage);
      targetPage = newPage;
      slot = 0;
      createdNewPage = true;
    }

    targetPage.buttons.push({
      id: uuid(),
      slot,
      label,
      subtitle,
      icon: qaIcon,
      customImage: null,
      color: qaColor,
      style: 'glow',
      action,
    });

    state.selectedPageId = targetPage.id;
    state.selectedSlot = slot;
    closeAddBtnModal();
    renderAll();
    state.editRev++;
    await saveNow(false);
    showToast(createdNewPage
      ? `Saved "${label}" on new page "${targetPage.name}"`
      : `Saved "${label}" to "${targetPage.name}"`);
  });

  // Undo / Redo bindings
  el.undoBtn.addEventListener('click', performUndo);
  el.redoBtn.addEventListener('click', performRedo);
  window.addEventListener('keydown', (e) => {
    if (state.recordingHotkey || qaRecording) return;
    const target = e.target;
    const isTextInput = target && (
      target.tagName === 'TEXTAREA' ||
      (target.tagName === 'INPUT' && !['checkbox', 'radio', 'color', 'file', 'range'].includes(target.type)) ||
      target.isContentEditable
    );
    if (isTextInput) return;

    const mod = e.ctrlKey || e.metaKey;
    if (!mod) return;
    const key = e.key.toLowerCase();
    if (key === 'z' && !e.shiftKey) { e.preventDefault(); performUndo(); }
    else if (key === 'y' || (key === 'z' && e.shiftKey)) { e.preventDefault(); performRedo(); }
  });

  // WebSocket for live volume, brightness & connected devices
  function connectWs() {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${window.location.host}/ws?role=studio`);
    state.ws = ws;
    ws.addEventListener('message', (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }
      if (msg.audio) updateAudioPill(msg.audio);
      if (msg.brightness) updateBrightnessUI(msg.brightness);
      if (msg.obs) updateObsUI(msg.obs);
      if (msg.counts || msg.devices) updateClientsPill(msg.counts, msg.devices);
      if (msg.type === 'files_updated' && Array.isArray(msg.files)) {
        if (!el.filesModal.hidden) renderStudioFiles(msg.files);
      }
    });
    ws.addEventListener('close', () => setTimeout(connectWs, 2500));
  }

  async function init() {
    const res = await fetch('/api/studio/config', { cache: 'no-store' });
    const data = await res.json();
    if (!data.ok) throw new Error('Failed to load config');
    state.config = data.config;
    state.selectedPageId = state.config.pages[0]?.id || null;
    updateAudioPill(data.audio);
    updateBrightnessUI(data.brightness);
    updateObsUI(data.obs);
    updateClientsPill(data.connectedClients, data.devices);
    renderAll();
    connectWs();
  }

  init().catch((err) => {
    showToast(err.message || 'Could not load Studio');
  });
})();
