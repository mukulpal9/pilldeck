(() => {
  'use strict';

  const Icons = window.PocketIcons;

  const state = {
    config: null,
    pageIndex: 0,
    audio: { volume: 50, muted: false, outputId: '', outputName: '' },
    brightness: { brightness: 100, supported: false },
    obs: { enabled: false, connected: false, streaming: false, recording: false, currentScene: '' },
    armedButtonId: null,
    armedTimer: null,
    ws: null,
    connected: false,
    reconnectTimer: null,
    pendingReqs: new Map(),
    nextReqId: 1,
    wakeLock: null,
    isDraggingVolume: false,
    lastVolSend: 0,
    volTimer: null,
    isDraggingBrightness: false,
    lastBrightSend: 0,
    brightTimer: null,
  };

  const el = {
    connDot: document.getElementById('connDot'),
    pageTitle: document.getElementById('pageTitle'),
    pageDots: document.getElementById('pageDots'),
    saverBtn: document.getElementById('saverBtn'),
    saverBtnIcon: document.getElementById('saverBtnIcon'),
    clockBtn: document.getElementById('clockBtn'),
    clockBtnIcon: document.getElementById('clockBtnIcon'),
    filesBtn: document.getElementById('filesBtn'),
    filesBtnIcon: document.getElementById('filesBtnIcon'),
    filesOverlay: document.getElementById('filesOverlay'),
    filesCloseBtn: document.getElementById('filesCloseBtn'),
    phoneUploadBtn: document.getElementById('phoneUploadBtn'),
    phoneRefreshFilesBtn: document.getElementById('phoneRefreshFilesBtn'),
    phoneFileInput: document.getElementById('phoneFileInput'),
    phoneUploadStatus: document.getElementById('phoneUploadStatus'),
    phoneFilesList: document.getElementById('phoneFilesList'),
    themeBtn: document.getElementById('themeBtn'),
    wakeBtn: document.getElementById('wakeBtn'),
    fsBtn: document.getElementById('fsBtn'),
    volumeBar: document.getElementById('volumeBar'),
    muteBtn: document.getElementById('muteBtn'),
    volumeSlider: document.getElementById('volumeSlider'),
    volumeFill: document.getElementById('volumeFill'),
    volumeLabel: document.getElementById('volumeLabel'),
    brightnessBar: document.getElementById('brightnessBar'),
    brightIcon: document.getElementById('brightIcon'),
    brightnessSlider: document.getElementById('brightnessSlider'),
    brightnessFill: document.getElementById('brightnessFill'),
    brightnessLabel: document.getElementById('brightnessLabel'),
    deckGrid: document.getElementById('deckGrid'),
    gridWrap: document.getElementById('gridWrap'),
    offlineBanner: document.getElementById('offlineBanner'),
    toast: document.getElementById('toast'),
    pinModal: document.getElementById('pinModal'),
    pinLogo: document.getElementById('pinLogo'),
    pinDeckTitle: document.getElementById('pinDeckTitle'),
    pinForm: document.getElementById('pinForm'),
    pinInput: document.getElementById('pinInput'),
    pinError: document.getElementById('pinError'),
    clockOverlay: document.getElementById('clockOverlay'),
    oledTabClock: document.getElementById('oledTabClock'),
    oledTabStopwatch: document.getElementById('oledTabStopwatch'),
    oledCloseBtn: document.getElementById('oledCloseBtn'),
    oledClockView: document.getElementById('oledClockView'),
    oledClockTimeWrap: document.getElementById('oledClockTimeWrap'),
    oledStopwatchView: document.getElementById('oledStopwatchView'),
    oledSwTimeWrap: document.getElementById('oledSwTimeWrap'),
    oledTime: document.getElementById('oledTime'),
    oledAmPm: document.getElementById('oledAmPm'),
    oledSeconds: document.getElementById('oledSeconds'),
    oledDate: document.getElementById('oledDate'),
    oledFormatBtn: document.getElementById('oledFormatBtn'),
    oledSecToggleBtn: document.getElementById('oledSecToggleBtn'),
    swDigits: document.getElementById('swDigits'),
    swMillis: document.getElementById('swMillis'),
    swStartBtn: document.getElementById('swStartBtn'),
    swLapBtn: document.getElementById('swLapBtn'),
    swResetBtn: document.getElementById('swResetBtn'),
    swLaps: document.getElementById('swLaps'),
    saverOverlay: document.getElementById('saverOverlay'),
    saverBackdrop: document.getElementById('saverBackdrop'),
    saverCustomImg: document.getElementById('saverCustomImg'),
    saverCustomVideo: document.getElementById('saverCustomVideo'),
    saverCanvas: document.getElementById('saverCanvas'),
    saverClock: document.getElementById('saverClock'),
    saverTime: document.getElementById('saverTime'),
    saverDate: document.getElementById('saverDate'),
    saverSceneTitle: document.getElementById('saverSceneTitle'),
    saverFitBtn: document.getElementById('saverFitBtn'),
    saverClockToggle: document.getElementById('saverClockToggle'),
    saverFsBtn: document.getElementById('saverFsBtn'),
    saverCloseBtn: document.getElementById('saverCloseBtn'),
    saverStrip: document.getElementById('saverStrip'),
    saverUploadBtn: document.getElementById('saverUploadBtn'),
    saverFileInput: document.getElementById('saverFileInput'),
  };

  el.saverBtnIcon.innerHTML = Icons.svg('image', 2.4);
  el.clockBtnIcon.innerHTML = Icons.svg('clock', 2.4);
  el.filesBtnIcon.innerHTML = Icons.svg('upload', 2.4);

  el.wakeBtn.innerHTML = Icons.svg('eye', 2.4);
  el.fsBtn.innerHTML = Icons.svg('maximize', 2.4);
  el.muteBtn.innerHTML = Icons.svg('volume-2', 2.4);
  el.brightIcon.innerHTML = Icons.svg('sun', 2.4);
  el.saverFsBtn.innerHTML = Icons.svg('maximize', 2.4);
  if (el.pinLogo) el.pinLogo.innerHTML = '<img src="/logo.png" alt="Pilldeck">';

  // Theme management (Light / Dark Neobrutalism)
  function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('pd_theme', t); } catch {}
    el.themeBtn.innerHTML = t === 'dark' ? Icons.svg('sun', 2.4) : Icons.svg('moon', 2.4);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#131318' : '#f6f0df');
  }
  const savedTheme = (() => { try { return localStorage.getItem('pd_theme'); } catch { return null; } })();
  applyTheme(savedTheme || 'light');
  el.themeBtn.addEventListener('click', () => {
    vibrate(10);
    const cur = document.documentElement.getAttribute('data-theme');
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });

  // If opened from QR code ?pin=XXXX, store in localStorage and clean URL
  const urlParams = new URLSearchParams(window.location.search);
  const urlPin = urlParams.get('pin');
  if (urlPin) {
    try { localStorage.setItem('pd_pin', urlPin); } catch {}
    urlParams.delete('pin');
    const cleanSearch = urlParams.toString();
    history.replaceState({}, '', window.location.pathname + (cleanSearch ? `?${cleanSearch}` : ''));
  }

  function getSavedPin() {
    try { return localStorage.getItem('pd_pin') || ''; } catch { return ''; }
  }

  function savePin(pin) {
    try {
      if (pin) localStorage.setItem('pd_pin', pin);
      else localStorage.removeItem('pd_pin');
    } catch {}
  }

  let toastTimer = null;
  function showToast(msg, duration = 2000) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, duration);
  }

  function vibrate(ms = 14) {
    if (state.config?.settings?.haptics !== false && navigator.vibrate) {
      try { navigator.vibrate(ms); } catch {}
    }
  }

  function setConnected(ok) {
    state.connected = ok;
    el.connDot.classList.toggle('online', ok);
    el.connDot.classList.toggle('offline', !ok);
    el.offlineBanner.hidden = ok || !el.pinModal.hidden;
  }

  function updateAudioUI(audio) {
    if (!audio) return;
    state.audio = {
      volume: Math.max(0, Math.min(100, Math.round(Number(audio.volume) || 0))),
      muted: Boolean(audio.muted),
      outputId: typeof audio.outputId === 'string' ? audio.outputId : state.audio.outputId,
      outputName: typeof audio.outputName === 'string' ? audio.outputName : state.audio.outputName,
    };
    // Highlight dedicated Audio Output buttons matching active device
    el.deckGrid.querySelectorAll('.deck-key[data-output-id]').forEach((k) => {
      k.classList.toggle('is-active-output', Boolean(state.audio.outputId && k.dataset.outputId === state.audio.outputId));
    });
    if (!state.isDraggingVolume) {
      el.volumeSlider.value = String(state.audio.volume);
      el.volumeFill.style.width = `${state.audio.volume}%`;
      el.volumeLabel.textContent = state.audio.muted ? 'MUTE' : `${state.audio.volume}%`;
    }
    el.volumeBar.classList.toggle('muted', state.audio.muted);
    el.muteBtn.classList.toggle('muted', state.audio.muted);
    el.muteBtn.innerHTML = state.audio.muted || state.audio.volume === 0
      ? Icons.svg('volume-x', 2.4)
      : state.audio.volume < 50
        ? Icons.svg('volume-1', 2.4)
        : Icons.svg('volume-2', 2.4);
  }

  function updateBrightnessUI(br) {
    if (!br) return;
    state.brightness = {
      brightness: Math.max(0, Math.min(100, Math.round(Number(br.brightness) || 0))),
      supported: Boolean(br.supported),
    };
    const show = state.config?.settings?.showBrightnessBar !== false && state.brightness.supported;
    el.brightnessBar.hidden = !show;
    if (!state.isDraggingBrightness) {
      el.brightnessSlider.value = String(state.brightness.brightness);
      el.brightnessFill.style.width = `${state.brightness.brightness}%`;
      el.brightnessLabel.textContent = `${state.brightness.brightness}%`;
    }
  }

  function updateObsUI(obsState) {
    if (!obsState) return;
    state.obs = { ...state.obs, ...obsState };
    el.deckGrid.querySelectorAll('.deck-key[data-obs-cmd]').forEach((k) => {
      const cmd = k.dataset.obsCmd;
      const scene = k.dataset.obsScene || '';
      k.classList.remove('is-obs-live', 'is-obs-scene');
      k.removeAttribute('data-badge');
      if (['toggle_stream', 'start_stream', 'stop_stream'].includes(cmd) && state.obs.streaming) {
        k.classList.add('is-obs-live');
        k.dataset.badge = 'LIVE';
      } else if (['toggle_record', 'start_record', 'stop_record'].includes(cmd) && state.obs.recording) {
        k.classList.add('is-obs-live');
        k.dataset.badge = state.obs.recordPaused ? 'PAUSE' : 'REC';
      } else if (cmd === 'switch_scene' && scene && state.obs.currentScene === scene) {
        k.classList.add('is-obs-scene');
      }
    });
  }

  function renderPageDots() {
    const pages = state.config?.pages || [];
    if (pages.length <= 1) {
      el.pageDots.innerHTML = '';
      el.pageDots.style.display = 'none';
      return;
    }
    el.pageDots.style.display = 'flex';
    el.pageDots.innerHTML = pages.map((p, i) =>
      `<button class="page-dot ${i === state.pageIndex ? 'active' : ''}" data-idx="${i}" aria-label="${escapeAttr(p.name)}" title="${escapeAttr(p.name)}"></button>`
    ).join('');
    el.pageDots.querySelectorAll('.page-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        vibrate(10);
        goToPage(Number(dot.dataset.idx));
      });
    });
  }

  function escapeAttr(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function goToPage(index) {
    const pages = state.config?.pages || [];
    if (!pages.length) return;
    state.pageIndex = ((index % pages.length) + pages.length) % pages.length;
    try { localStorage.setItem('pd_page_id', pages[state.pageIndex].id); } catch {}
    renderDeck();
  }

  function goToPageById(pageId) {
    const pages = state.config?.pages || [];
    const idx = pages.findIndex((p) => p.id === pageId);
    if (idx !== -1) goToPage(idx);
  }

  function renderDeck() {
    if (!state.config) return;
    const pages = state.config.pages || [];
    if (!pages.length) return;

    if (state.pageIndex >= pages.length) state.pageIndex = 0;
    const page = pages[state.pageIndex];

    el.pageTitle.textContent = page.name || state.config.settings.deckName || 'PocketDeck';
    el.volumeBar.hidden = state.config.settings.showVolumeBar === false;
    el.brightnessBar.hidden = state.config.settings.showBrightnessBar === false || !state.brightness.supported;
    document.title = state.config.settings.deckName || 'PocketDeck';

    renderPageDots();

    const cols = page.columns || 3;
    const rows = page.rows || 4;
    const total = cols * rows;

    el.deckGrid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    el.deckGrid.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;

    const slotMap = new Map();
    for (const btn of page.buttons || []) {
      slotMap.set(btn.slot, btn);
    }

    el.deckGrid.innerHTML = '';
    for (let slot = 0; slot < total; slot++) {
      const btn = slotMap.get(slot);
      if (!btn) {
        const empty = document.createElement('div');
        empty.className = 'deck-key-empty';
        el.deckGrid.appendChild(empty);
        continue;
      }

      const key = document.createElement('button');
      key.type = 'button';
      key.className = `deck-key style-${btn.style || 'filled'}`;
      key.style.setProperty('--key-color', btn.color || '#3b82f6');
      key.style.setProperty('--key-rgb', Icons.hexToRgb(btn.color || '#3b82f6'));
      key.dataset.buttonId = btn.id;
      if (btn.action?.type === 'audio_output' && btn.action.mode === 'set' && btn.action.deviceId) {
        key.dataset.outputId = btn.action.deviceId;
        if (state.audio.outputId && btn.action.deviceId === state.audio.outputId) {
          key.classList.add('is-active-output');
        }
      }
      if (btn.action?.type === 'obs') {
        key.dataset.obsCmd = btn.action.command || '';
        if (btn.action.sceneName) key.dataset.obsScene = btn.action.sceneName;
      }
      if (btn.action?.type === 'clock' && btn.action.mode !== 'stopwatch') {
        key.dataset.liveClock = '1';
      }

      const labelHtml = btn.label ? `<div class="deck-key-label">${escapeAttr(btn.label)}</div>` : '';
      const subHtml = btn.subtitle ? `<div class="deck-key-sub">${escapeAttr(btn.subtitle)}</div>` : '';
      key.innerHTML = `${Icons.renderIcon(btn.icon, btn.customImage)}${labelHtml}${subHtml}`;

      key.addEventListener('pointerdown', () => key.classList.add('is-pressed'));
      const release = () => key.classList.remove('is-pressed');
      key.addEventListener('pointerup', release);
      key.addEventListener('pointercancel', release);
      key.addEventListener('pointerleave', release);

      key.addEventListener('click', () => handleButtonPress(btn, key));
      el.deckGrid.appendChild(key);
    }
    updateObsUI(state.obs);
    updateLiveClockTiles();
  }

  function flashKey(keyEl, cls) {
    keyEl.classList.remove('is-success', 'is-error');
    void keyEl.offsetWidth;
    keyEl.classList.add(cls);
  }

  async function handleButtonPress(btn, keyEl) {
    vibrate(14);
    const action = btn.action || { type: 'none' };

    if (action.type === 'page') {
      if (action.mode === 'next') goToPage(state.pageIndex + 1);
      else if (action.mode === 'prev') goToPage(state.pageIndex - 1);
      else if (action.pageId) goToPageById(action.pageId);
      return;
    }

    if (action.type === 'clock') {
      openClockOverlay(action.mode === 'stopwatch' ? 'stopwatch' : 'clock');
      return;
    }

    if (action.type === 'screensaver') {
      openSaverOverlay(action.scene || 'rain');
      return;
    }

    if (action.type === 'none') {
      showToast('No action set — configure this key in Studio');
      flashKey(keyEl, 'is-error');
      return;
    }

    // Helpful feedback when a newly created key still has an empty target
    if (action.type === 'hotkey' && !(action.keys || '').trim()) {
      showToast('No hotkey set — edit this key in Studio');
      flashKey(keyEl, 'is-error');
      return;
    }
    if (action.type === 'launch' && !(action.target || '').trim()) {
      showToast('No app/URL set — edit this key in Studio');
      flashKey(keyEl, 'is-error');
      return;
    }

    // Double-tap safety guard (great for Stop Stream / Lock PC!)
    if (btn.confirm) {
      if (state.armedButtonId !== btn.id) {
        state.armedButtonId = btn.id;
        el.deckGrid.querySelectorAll('.deck-key.is-armed').forEach((k) => k.classList.remove('is-armed'));
        keyEl.classList.add('is-armed');
        showToast(`Tap "${btn.label || 'button'}" again to confirm`, 2800);
        clearTimeout(state.armedTimer);
        state.armedTimer = setTimeout(() => {
          state.armedButtonId = null;
          keyEl.classList.remove('is-armed');
        }, 3000);
        return;
      }
      clearTimeout(state.armedTimer);
      state.armedButtonId = null;
      keyEl.classList.remove('is-armed');
    }

    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      const reqId = state.nextReqId++;
      const promise = new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          state.pendingReqs.delete(reqId);
          reject(new Error('Timeout'));
        }, 5000);
        state.pendingReqs.set(reqId, { resolve, reject, timer });
      });
      state.ws.send(JSON.stringify({ type: 'press', buttonId: btn.id, reqId }));
      try {
        const res = await promise;
        flashKey(keyEl, 'is-success');
        if (btn.action?.type === 'audio_output' && res.audio?.outputName) {
          updateAudioUI(res.audio);
          showToast(`Output → ${res.audio.outputName}`);
        }
      } catch (err) {
        flashKey(keyEl, 'is-error');
        showToast(err.message || 'Action failed');
      }
      return;
    }

    try {
      const headers = { 'Content-Type': 'application/json' };
      const pin = getSavedPin();
      if (pin) headers['X-Deck-Pin'] = pin;
      const res = await fetch('/api/action/button', {
        method: 'POST',
        headers,
        body: JSON.stringify({ buttonId: btn.id }),
      });
      if (res.status === 401) { showPinModal(); return; }
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Action failed');
      if (data.audio) updateAudioUI(data.audio);
      flashKey(keyEl, 'is-success');
      if (btn.action?.type === 'audio_output' && data.audio?.outputName) {
        showToast(`Output → ${data.audio.outputName}`);
      }
    } catch (err) {
      flashKey(keyEl, 'is-error');
      showToast(err.message || 'Offline');
    }
  }

  function showPinModal(deckName) {
    if (deckName) el.pinDeckTitle.textContent = deckName;
    el.pinModal.hidden = false;
    el.offlineBanner.hidden = true;
    setTimeout(() => el.pinInput.focus(), 80);
  }

  function hidePinModal() {
    el.pinModal.hidden = true;
    el.pinError.hidden = true;
    el.pinInput.value = '';
  }

  async function loadDeckInitial() {
    const headers = {};
    const pin = getSavedPin();
    if (pin) headers['X-Deck-Pin'] = pin;

    try {
      const res = await fetch('/api/deck', { headers, cache: 'no-store' });
      if (res.status === 401) {
        const info = await res.json().catch(() => ({}));
        showPinModal(info.deckName);
        return false;
      }
      const data = await res.json();
      if (!data.ok) throw new Error('Load failed');
      hidePinModal();
      state.config = data.config;

      try {
        const savedPageId = localStorage.getItem('pd_page_id');
        if (savedPageId) {
          const idx = state.config.pages.findIndex((p) => p.id === savedPageId);
          if (idx !== -1) state.pageIndex = idx;
        }
      } catch {}

      updateAudioUI(data.audio);
      updateBrightnessUI(data.brightness);
      if (data.obs) updateObsUI(data.obs);
      renderDeck();
      connectWebSocket();
      return true;
    } catch {
      setConnected(false);
      setTimeout(loadDeckInitial, 2000);
      return false;
    }
  }

  function connectWebSocket() {
    if (state.ws && (state.ws.readyState === WebSocket.OPEN || state.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const pin = getSavedPin();
    const qs = new URLSearchParams({ role: 'deck' });
    if (pin) qs.set('pin', pin);
    const customName = (() => { try { return localStorage.getItem('pd_device_name') || ''; } catch { return ''; } })();
    if (customName) qs.set('name', customName);

    const ws = new WebSocket(`${proto}//${window.location.host}/ws?${qs.toString()}`);
    state.ws = ws;

    ws.addEventListener('open', () => {
      setConnected(true);
    });

    ws.addEventListener('message', (event) => {
      let msg;
      try { msg = JSON.parse(event.data); } catch { return; }

      if (msg.type === 'welcome') {
        hidePinModal();
        if (msg.config) { state.config = msg.config; renderDeck(); }
        if (msg.audio) updateAudioUI(msg.audio);
        if (msg.brightness) updateBrightnessUI(msg.brightness);
        if (msg.obs) updateObsUI(msg.obs);
      } else if (msg.type === 'config_updated' && msg.config) {
        const currentPageId = state.config?.pages?.[state.pageIndex]?.id;
        state.config = msg.config;
        if (currentPageId) {
          const idx = msg.config.pages.findIndex((p) => p.id === currentPageId);
          state.pageIndex = idx !== -1 ? idx : 0;
        }
        renderDeck();
      } else if (msg.type === 'audio' && msg.audio) {
        updateAudioUI(msg.audio);
      } else if (msg.type === 'brightness' && msg.brightness) {
        updateBrightnessUI(msg.brightness);
      } else if (msg.type === 'obs' && msg.obs) {
        updateObsUI(msg.obs);
      } else if (msg.type === 'files_updated' && Array.isArray(msg.files)) {
        if (!el.filesOverlay.hidden) renderPhoneFiles(msg.files);
      } else if (msg.type === 'press_result' && msg.reqId && state.pendingReqs.has(msg.reqId)) {
        const req = state.pendingReqs.get(msg.reqId);
        state.pendingReqs.delete(msg.reqId);
        clearTimeout(req.timer);
        if (msg.ok) req.resolve(msg);
        else req.reject(new Error(msg.error || 'Action failed'));
      } else if (msg.type === 'auth_required') {
        showPinModal();
      }
    });

    ws.addEventListener('close', (ev) => {
      setConnected(false);
      if (ev.code === 4001) { showPinModal(); return; }
      clearTimeout(state.reconnectTimer);
      state.reconnectTimer = setTimeout(connectWebSocket, 1800);
    });

    ws.addEventListener('error', () => setConnected(false));
  }

  // Volume slider
  function sendVolume(value) {
    const num = Math.max(0, Math.min(100, Math.round(Number(value))));
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      state.ws.send(JSON.stringify({ type: 'volume_set', value: num }));
      return;
    }
    const headers = { 'Content-Type': 'application/json' };
    const pin = getSavedPin();
    if (pin) headers['X-Deck-Pin'] = pin;
    fetch('/api/volume', { method: 'POST', headers, body: JSON.stringify({ value: num }) }).catch(() => {});
  }

  el.volumeSlider.addEventListener('pointerdown', () => { state.isDraggingVolume = true; });
  const endVolDrag = () => {
    if (!state.isDraggingVolume) return;
    state.isDraggingVolume = false;
    sendVolume(el.volumeSlider.value);
  };
  el.volumeSlider.addEventListener('pointerup', endVolDrag);
  el.volumeSlider.addEventListener('pointercancel', endVolDrag);
  el.volumeSlider.addEventListener('change', endVolDrag);
  el.volumeSlider.addEventListener('input', () => {
    const val = Number(el.volumeSlider.value);
    el.volumeFill.style.width = `${val}%`;
    el.volumeLabel.textContent = `${val}%`;
    el.volumeBar.classList.remove('muted');
    const now = Date.now();
    if (now - state.lastVolSend > 45) {
      state.lastVolSend = now;
      sendVolume(val);
    } else {
      clearTimeout(state.volTimer);
      state.volTimer = setTimeout(() => { state.lastVolSend = Date.now(); sendVolume(val); }, 50);
    }
  });

  el.muteBtn.addEventListener('click', () => {
    vibrate(12);
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      state.ws.send(JSON.stringify({ type: 'volume_toggle_mute' }));
    } else {
      const headers = { 'Content-Type': 'application/json' };
      const pin = getSavedPin();
      if (pin) headers['X-Deck-Pin'] = pin;
      fetch('/api/volume', { method: 'POST', headers, body: JSON.stringify({ toggleMute: true }) })
        .then((r) => r.json()).then((d) => { if (d.audio) updateAudioUI(d.audio); }).catch(() => {});
    }
  });

  // Brightness slider
  function sendBrightness(value) {
    const num = Math.max(0, Math.min(100, Math.round(Number(value))));
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      state.ws.send(JSON.stringify({ type: 'brightness_set', value: num }));
      return;
    }
    const headers = { 'Content-Type': 'application/json' };
    const pin = getSavedPin();
    if (pin) headers['X-Deck-Pin'] = pin;
    fetch('/api/brightness', { method: 'POST', headers, body: JSON.stringify({ value: num }) }).catch(() => {});
  }

  el.brightnessSlider.addEventListener('pointerdown', () => { state.isDraggingBrightness = true; });
  const endBrightDrag = () => {
    if (!state.isDraggingBrightness) return;
    state.isDraggingBrightness = false;
    sendBrightness(el.brightnessSlider.value);
  };
  el.brightnessSlider.addEventListener('pointerup', endBrightDrag);
  el.brightnessSlider.addEventListener('pointercancel', endBrightDrag);
  el.brightnessSlider.addEventListener('change', endBrightDrag);
  el.brightnessSlider.addEventListener('input', () => {
    const val = Number(el.brightnessSlider.value);
    el.brightnessFill.style.width = `${val}%`;
    el.brightnessLabel.textContent = `${val}%`;
    const now = Date.now();
    if (now - state.lastBrightSend > 60) {
      state.lastBrightSend = now;
      sendBrightness(val);
    } else {
      clearTimeout(state.brightTimer);
      state.brightTimer = setTimeout(() => { state.lastBrightSend = Date.now(); sendBrightness(val); }, 65);
    }
  });

  // Swipe left/right to switch pages
  let swipeStartX = null;
  let swipeStartY = null;
  el.gridWrap.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    swipeStartX = e.touches[0].clientX;
    swipeStartY = e.touches[0].clientY;
  }, { passive: true });
  el.gridWrap.addEventListener('touchend', (e) => {
    if (swipeStartX === null || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - swipeStartX;
    const dy = e.changedTouches[0].clientY - swipeStartY;
    swipeStartX = null; swipeStartY = null;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4 && (state.config?.pages?.length || 0) > 1) {
      vibrate(10);
      if (dx < 0) goToPage(state.pageIndex + 1);
      else goToPage(state.pageIndex - 1);
    }
  }, { passive: true });

  // Screen Wake Lock with plain-HTTP silent video fallback (works on Android Chrome / Samsung Internet / iOS Safari without HTTPS)
  const keepAwake = (() => {
    let sentinel = null;
    let video = null;
    let canvasTimer = null;
    let active = false;
    let holders = new Set();

    function ensureVideo() {
      if (video) return video;
      const c = document.createElement('canvas');
      c.width = 16;
      c.height = 16;
      const ctx = c.getContext('2d');
      let flip = false;
      const draw = () => {
        flip = !flip;
        ctx.fillStyle = flip ? '#000000' : '#010101';
        ctx.fillRect(0, 0, 16, 16);
      };
      draw();
      if (!c.captureStream) return null;
      const v = document.createElement('video');
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.setAttribute('playsinline', '');
      v.setAttribute('muted', '');
      v.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0.001;pointer-events:none;left:-10px;top:-10px;';
      v.srcObject = c.captureStream(1);
      document.body.appendChild(v);
      video = v;
      canvasTimer = setInterval(draw, 1000);
      return v;
    }

    async function enable() {
      if ('wakeLock' in navigator) {
        try {
          if (!sentinel) {
            sentinel = await navigator.wakeLock.request('screen');
            sentinel.addEventListener('release', () => {
              sentinel = null;
              if (holders.size === 0) active = false;
              syncBtn();
            });
          }
          active = true;
          syncBtn();
          return 'native';
        } catch {}
      }
      // Fallback for plain http:// LAN IPs where navigator.wakeLock is disabled
      try {
        const v = ensureVideo();
        if (v) {
          await v.play();
          active = true;
          syncBtn();
          return 'fallback';
        }
      } catch {}
      return null;
    }

    async function disable() {
      if (sentinel) {
        try { await sentinel.release(); } catch {}
        sentinel = null;
      }
      if (video) {
        try { video.pause(); } catch {}
      }
      active = false;
      syncBtn();
    }

    function syncBtn() {
      el.wakeBtn.classList.toggle('active', active || holders.has('user'));
    }

    return {
      isActive: () => active,
      async acquire(owner) {
        holders.add(owner);
        const mode = await enable();
        if (!mode && holders.size === 1) holders.delete(owner);
        syncBtn();
        return mode;
      },
      async release(owner) {
        holders.delete(owner);
        if (holders.size === 0) await disable();
        else syncBtn();
      },
      has(owner) {
        return holders.has(owner);
      },
    };
  })();

  async function toggleWakeLock() {
    if (keepAwake.has('user')) {
      await keepAwake.release('user');
      showToast('Screen sleep allowed');
      return;
    }
    const mode = await keepAwake.acquire('user');
    if (mode === 'native') showToast('Screen will stay awake');
    else if (mode === 'fallback') showToast('Keep-awake ON (HTTP fallback mode)');
    else showToast('Could not enable keep-awake — raise phone Screen Timeout');
  }
  el.wakeBtn.addEventListener('click', toggleWakeLock);

  // Fullscreen toggle
  el.fsBtn.addEventListener('click', async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        el.fsBtn.innerHTML = Icons.svg('minimize', 2.4);
      } else {
        await document.exitFullscreen();
        el.fsBtn.innerHTML = Icons.svg('maximize', 2.4);
      }
    } catch {
      showToast('Tip: Add to Home Screen for fullscreen');
    }
  });
  document.addEventListener('fullscreenchange', () => {
    const isFs = Boolean(document.fullscreenElement);
    el.fsBtn.innerHTML = isFs ? Icons.svg('minimize', 2.4) : Icons.svg('maximize', 2.4);
    el.saverFsBtn.innerHTML = isFs ? Icons.svg('minimize', 2.4) : Icons.svg('maximize', 2.4);
    el.saverFsBtn.classList.toggle('active', isFs);
  });

  // PIN Form submit
  el.pinForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pin = el.pinInput.value.trim();
    if (!pin) return;
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        el.pinError.textContent = data.error || 'Incorrect PIN';
        el.pinError.hidden = false;
        return;
      }
      savePin(pin);
      hidePinModal();
      // Keep live Desk Clock buttons ticking every second in HH:MM:SS format
  setInterval(updateLiveClockTiles, 1000);

  loadDeckInitial();
    } catch {
      el.pinError.textContent = 'Could not reach PC server.';
      el.pinError.hidden = false;
    }
  });

  // OLED Fullscreen Clock & Stopwatch Mode
  const clockState = {
    open: false,
    mode: 'clock',
    is24H: (() => { try { return localStorage.getItem('pd_clock_24h') === '1'; } catch { return false; } })(),
    showSec: (() => { try { return localStorage.getItem('pd_clock_sec') !== '0'; } catch { return true; } })(),
    clockTimer: null,
    shiftTimer: null,
    tempWakeLock: null,
    swRunning: false,
    swStartPerf: 0,
    swElapsed: 0,
    swRaf: null,
    swLaps: [],
  };

  function pad2(n) { return String(Math.floor(n)).padStart(2, '0'); }

  function formatClockString(now = new Date(), includeAmPm = true) {
    let hrs = now.getHours();
    const mins = now.getMinutes();
    const secs = now.getSeconds();
    const secPart = clockState.showSec ? `:${pad2(secs)}` : '';
    if (clockState.is24H) {
      return { text: `${pad2(hrs)}:${pad2(mins)}${secPart}`, ampm: '' };
    }
    const ampm = hrs >= 12 ? 'PM' : 'AM';
    hrs = hrs % 12 || 12;
    return {
      text: `${pad2(hrs)}:${pad2(mins)}${secPart}`,
      ampm: includeAmPm ? ampm : '',
    };
  }

  function updateLiveClockTiles() {
    const tiles = el.deckGrid.querySelectorAll('.deck-key[data-live-clock="1"]');
    if (!tiles.length) return;
    const { text, ampm } = formatClockString(new Date(), false);
    const display = ampm ? `${text} ${ampm}` : text;
    tiles.forEach((tile) => {
      let sub = tile.querySelector('.deck-key-sub');
      if (!sub) {
        sub = document.createElement('div');
        sub.className = 'deck-key-sub';
        tile.appendChild(sub);
      }
      sub.textContent = display;
    });
  }

  function renderClockTick() {
    const now = new Date();
    const { text, ampm } = formatClockString(now, true);
    el.oledTime.textContent = text;
    if (ampm) {
      el.oledAmPm.textContent = ampm;
      el.oledAmPm.hidden = false;
    } else {
      el.oledAmPm.hidden = true;
    }
    el.oledTime.classList.toggle('no-sec', !clockState.showSec);
    el.oledDate.textContent = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function applyClockPrefs() {
    el.oledFormatBtn.textContent = clockState.is24H ? '24H' : '12H';
    el.oledFormatBtn.classList.toggle('active', clockState.is24H);
    el.oledSecToggleBtn.classList.toggle('active', clockState.showSec);
    renderClockTick();
  }

  function setClockMode(mode) {
    clockState.mode = mode === 'stopwatch' ? 'stopwatch' : 'clock';
    el.oledTabClock.classList.toggle('active', clockState.mode === 'clock');
    el.oledTabStopwatch.classList.toggle('active', clockState.mode === 'stopwatch');
    el.oledClockView.hidden = clockState.mode !== 'clock';
    el.oledStopwatchView.hidden = clockState.mode !== 'stopwatch';
    el.clockOverlay.classList.remove('is-quiet');
  }

  function renderStopwatch(ms) {
    const totalCs = Math.floor(ms / 10);
    const cs = totalCs % 100;
    const totalSec = Math.floor(totalCs / 100);
    const sec = totalSec % 60;
    const totalMin = Math.floor(totalSec / 60);
    const min = totalMin % 60;
    const hr = Math.floor(totalMin / 60);
    el.swDigits.textContent = hr > 0 ? `${pad2(hr)}:${pad2(min)}:${pad2(sec)}` : `${pad2(min)}:${pad2(sec)}`;
    el.swMillis.textContent = `.${pad2(cs)}`;
  }

  function swLoop() {
    if (!clockState.swRunning) return;
    renderStopwatch(clockState.swElapsed + (performance.now() - clockState.swStartPerf));
    clockState.swRaf = requestAnimationFrame(swLoop);
  }

  function renderLaps() {
    if (!clockState.swLaps.length) {
      el.swLaps.hidden = true;
      el.swLaps.innerHTML = '';
      return;
    }
    el.swLaps.hidden = false;
    el.swLaps.innerHTML = clockState.swLaps.map((lap, idx) => {
      const totalSec = Math.floor(lap.total / 1000);
      const min = Math.floor(totalSec / 60);
      const sec = totalSec % 60;
      const cs = Math.floor((lap.total % 1000) / 10);
      const sSec = Math.floor(lap.split / 1000);
      const sMin = Math.floor(sSec / 60);
      const sCs = Math.floor((lap.split % 1000) / 10);
      return `<div class="oled-lap-row"><span>Lap ${clockState.swLaps.length - idx}</span><span>+${pad2(sMin)}:${pad2(sSec % 60)}.${pad2(sCs)}</span><span>${pad2(min)}:${pad2(sec)}.${pad2(cs)}</span></div>`;
    }).join('');
  }

  async function openClockOverlay(mode = 'clock') {
    clockState.open = true;
    el.clockOverlay.classList.remove('is-quiet');
    el.clockOverlay.hidden = false;
    setClockMode(mode);
    applyClockPrefs();
    renderStopwatch(clockState.swElapsed + (clockState.swRunning ? performance.now() - clockState.swStartPerf : 0));

    clearInterval(clockState.clockTimer);
    clockState.clockTimer = setInterval(renderClockTick, 1000);

    // Subtle OLED burn-in drift every 2 min
    clearInterval(clockState.shiftTimer);
    clockState.shiftTimer = setInterval(() => {
      const dx = Math.round((Math.random() - 0.5) * 8);
      const dy = Math.round((Math.random() - 0.5) * 8);
      el.clockOverlay.querySelectorAll('.oled-time-wrap').forEach((w) => {
        w.style.transform = `translate(${dx}px, ${dy}px)`;
      });
    }, 120000);

    // Auto-keep screen awake while clock is open (supports plain HTTP fallback!)
    keepAwake.acquire('clock').catch(() => {});
  }

  function closeClockOverlay() {
    clockState.open = false;
    el.clockOverlay.hidden = true;
    clearInterval(clockState.clockTimer);
    clearInterval(clockState.shiftTimer);
    keepAwake.release('clock').catch(() => {});
  }

  el.clockBtn.addEventListener('click', () => { vibrate(10); openClockOverlay('clock'); });
  el.oledCloseBtn.addEventListener('click', (e) => { e.stopPropagation(); vibrate(10); closeClockOverlay(); });
  el.oledTabClock.addEventListener('click', (e) => { e.stopPropagation(); setClockMode('clock'); });
  el.oledTabStopwatch.addEventListener('click', (e) => { e.stopPropagation(); setClockMode('stopwatch'); });

  el.oledFormatBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    clockState.is24H = !clockState.is24H;
    try { localStorage.setItem('pd_clock_24h', clockState.is24H ? '1' : '0'); } catch {}
    applyClockPrefs();
  });

  el.oledSecToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    clockState.showSec = !clockState.showSec;
    try { localStorage.setItem('pd_clock_sec', clockState.showSec ? '1' : '0'); } catch {}
    applyClockPrefs();
  });

  el.swStartBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    vibrate(12);
    if (clockState.swRunning) {
      clockState.swElapsed += performance.now() - clockState.swStartPerf;
      clockState.swRunning = false;
      cancelAnimationFrame(clockState.swRaf);
      el.swStartBtn.textContent = 'Start';
      el.swStartBtn.classList.remove('is-running');
      el.swLapBtn.disabled = true;
      el.swResetBtn.disabled = clockState.swElapsed <= 0;
    } else {
      clockState.swStartPerf = performance.now();
      clockState.swRunning = true;
      el.swStartBtn.textContent = 'Pause';
      el.swStartBtn.classList.add('is-running');
      el.swLapBtn.disabled = false;
      el.swResetBtn.disabled = false;
      swLoop();
    }
  });

  el.swLapBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!clockState.swRunning) return;
    vibrate(10);
    const total = clockState.swElapsed + (performance.now() - clockState.swStartPerf);
    const prevTotal = clockState.swLaps.length ? clockState.swLaps[0].total : 0;
    clockState.swLaps.unshift({ total, split: total - prevTotal });
    renderLaps();
  });

  el.swResetBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    vibrate(12);
    clockState.swRunning = false;
    clockState.swElapsed = 0;
    clockState.swLaps = [];
    cancelAnimationFrame(clockState.swRaf);
    renderStopwatch(0);
    renderLaps();
    el.swStartBtn.textContent = 'Start';
    el.swStartBtn.classList.remove('is-running');
    el.swLapBtn.disabled = true;
    el.swResetBtn.disabled = true;
  });

  // Single tap on the clock OR stopwatch time closes and returns to Main Deck
  const handleTimeExit = (e) => {
    e.stopPropagation();
    vibrate(10);
    closeClockOverlay();
    goToPage(0);
  };
  el.oledClockTimeWrap.addEventListener('click', handleTimeExit);
  el.oledSwTimeWrap.addEventListener('click', handleTimeExit);

  // Tap blank area inside clock overlay to toggle quiet distraction-free mode
  el.clockOverlay.addEventListener('click', (e) => {
    if (
      e.target.closest('button') ||
      e.target.closest('.oled-laps') ||
      e.target.closest('#oledClockTimeWrap') ||
      e.target.closest('#oledSwTimeWrap')
    ) return;
    el.clockOverlay.classList.toggle('is-quiet');
  });

  // Relaxed Lofi Fullscreen Screensaver (Lofi Rain default + Gallery image/GIF/video uploads via IndexedDB)
  const SAVER_SCENES = [
    { id: 'rain', name: 'Lofi Rain' },
  ];

  const saverState = {
    open: false,
    activeId: (() => { try { return localStorage.getItem('pd_saver_id') || 'rain'; } catch { return 'rain'; } })(),
    showClock: (() => { try { return localStorage.getItem('pd_saver_clock') !== '0'; } catch { return true; } })(),
    fitMode: (() => { try { return localStorage.getItem('pd_saver_fit') || 'cover'; } catch { return 'cover'; } })(),
    customItems: [],
    activeObjUrl: null,
    raf: null,
    clockTimer: null,
    tempWakeLock: null,
    particles: [],
  };

  function openSaverDb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) { reject(new Error('No IndexedDB')); return; }
      const req = indexedDB.open('pocketdeck-saver-db', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('media')) {
          db.createObjectStore('media', { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadSaverMedia() {
    try {
      const db = await openSaverDb();
      return await new Promise((resolve) => {
        const tx = db.transaction('media', 'readonly');
        const req = tx.objectStore('media').getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
    } catch { return []; }
  }

  async function saveSaverMediaItem(item) {
    const db = await openSaverDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('media', 'readwrite');
      tx.objectStore('media').put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function deleteSaverMediaItem(id) {
    const db = await openSaverDb();
    return new Promise((resolve) => {
      const tx = db.transaction('media', 'readwrite');
      tx.objectStore('media').delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  function resizeSaverCanvas() {
    const c = el.saverCanvas;
    c.width = window.innerWidth;
    c.height = window.innerHeight;
  }

  function seedSaverParticles() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const list = [];
    for (let i = 0; i < 95; i++) {
      list.push({
        x: Math.random() * w * 1.2,
        y: Math.random() * h,
        len: 14 + Math.random() * 22,
        speed: 5.5 + Math.random() * 6,
        alpha: 0.14 + Math.random() * 0.25,
      });
    }
    saverState.particles = list;
  }

  function tickSaverCanvas() {
    if (!saverState.open) return;
    const c = el.saverCanvas;
    const ctx = c.getContext('2d');
    const w = c.width;
    const h = c.height;
    ctx.clearRect(0, 0, w, h);

    if (!saverState.activeId.startsWith('custom:')) {
      ctx.lineCap = 'round';
      ctx.lineWidth = 1.2;
      for (const p of saverState.particles) {
        ctx.strokeStyle = `rgba(210, 225, 255, ${p.alpha})`;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.len * 0.24, p.y + p.len);
        ctx.stroke();
        p.x -= p.speed * 0.24;
        p.y += p.speed;
        if (p.y > h + 30 || p.x < -30) {
          p.x = Math.random() * w * 1.25;
          p.y = -30;
        }
      }
    }

    saverState.raf = requestAnimationFrame(tickSaverCanvas);
  }

  function renderSaverClockTick() {
    const now = new Date();
    const { text, ampm } = formatClockString(now, true);
    el.saverTime.textContent = ampm ? `${text} ${ampm}` : text;
    el.saverDate.textContent = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function applyActiveSaver(id) {
    saverState.activeId = id;
    try { localStorage.setItem('pd_saver_id', id); } catch {}

    if (saverState.activeObjUrl) {
      URL.revokeObjectURL(saverState.activeObjUrl);
      saverState.activeObjUrl = null;
    }

    el.saverCustomImg.hidden = true;
    el.saverCustomVideo.hidden = true;
    el.saverCustomVideo.pause();
    el.saverCustomVideo.removeAttribute('src');

    const custom = saverState.customItems.find((m) => `custom:${m.id}` === id);
    if (custom) {
      el.saverBackdrop.hidden = true;
      const objUrl = URL.createObjectURL(custom.blob);
      saverState.activeObjUrl = objUrl;
      el.saverSceneTitle.textContent = custom.name || 'Gallery';
      if (custom.isVideo) {
        el.saverCustomVideo.src = objUrl;
        el.saverCustomVideo.hidden = false;
        el.saverCustomVideo.play().catch(() => {});
      } else {
        el.saverCustomImg.src = objUrl;
        el.saverCustomImg.hidden = false;
      }
    } else {
      const builtIn = SAVER_SCENES.find((s) => s.id === id) || SAVER_SCENES[0];
      saverState.activeId = builtIn.id;
      el.saverBackdrop.hidden = false;
      el.saverBackdrop.className = `saver-backdrop scene-${builtIn.id}`;
      el.saverSceneTitle.textContent = builtIn.name;
      seedSaverParticles(builtIn.id);
    }

    el.saverCustomImg.classList.toggle('fit-contain', saverState.fitMode === 'contain');
    el.saverCustomVideo.classList.toggle('fit-contain', saverState.fitMode === 'contain');
    el.saverFitBtn.textContent = saverState.fitMode === 'contain' ? 'Fit' : 'Fill';
    el.saverFitBtn.classList.toggle('active', saverState.fitMode === 'contain');
    el.saverClock.hidden = !saverState.showClock;
    el.saverClockToggle.classList.toggle('active', saverState.showClock);
    renderSaverStrip();
  }

  function renderSaverStrip() {
    const builtInHtml = SAVER_SCENES.map((s) =>
      `<button type="button" class="saver-chip ${saverState.activeId === s.id ? 'active' : ''}" data-saver-id="${s.id}">${escapeAttr(s.name)}</button>`
    ).join('');
    const customHtml = saverState.customItems.map((m) =>
      `<button type="button" class="saver-chip ${saverState.activeId === `custom:${m.id}` ? 'active' : ''}" data-saver-id="custom:${m.id}"><span>${escapeAttr(m.name || 'Photo')}</span><span class="saver-chip-del" data-del-id="${m.id}" title="Remove">&times;</span></button>`
    ).join('');
    el.saverStrip.innerHTML = builtInHtml + customHtml;

    el.saverStrip.querySelectorAll('.saver-chip').forEach((chip) => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        const del = e.target.closest('.saver-chip-del');
        if (del) {
          const delId = del.dataset.delId;
          deleteSaverMediaItem(delId).then(async () => {
            saverState.customItems = saverState.customItems.filter((x) => x.id !== delId);
            if (saverState.activeId === `custom:${delId}`) applyActiveSaver('rain');
            else renderSaverStrip();
          });
          return;
        }
        applyActiveSaver(chip.dataset.saverId);
      });
    });
  }

  async function openSaverOverlay(requestedScene = null) {
    saverState.open = true;
    el.saverOverlay.classList.remove('is-quiet');
    el.saverOverlay.hidden = false;

    // Auto-enter fullscreen & lock landscape (best effort on Android Chrome / desktop)
    try {
      if (!document.fullscreenElement && el.saverOverlay.requestFullscreen) {
        await el.saverOverlay.requestFullscreen();
      }
      if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
    } catch {}

    resizeSaverCanvas();

    // Render built-in scene IMMEDIATELY so screensaver NEVER blocks on IndexedDB!
    const initialId = requestedScene && requestedScene !== 'last' ? requestedScene : saverState.activeId;
    applyActiveSaver(initialId.startsWith('custom:') ? 'rain' : initialId);
    renderSaverClockTick();

    clearInterval(saverState.clockTimer);
    saverState.clockTimer = setInterval(renderSaverClockTick, 1000);
    cancelAnimationFrame(saverState.raf);
    tickSaverCanvas();

    // Load saved gallery media asynchronously in background
    loadSaverMedia().then((items) => {
      saverState.customItems = items || [];
      renderSaverStrip();
      const targetId = requestedScene && requestedScene !== 'last' ? requestedScene : saverState.activeId;
      if (targetId && targetId.startsWith('custom:') && saverState.customItems.some((m) => `custom:${m.id}` === targetId)) {
        applyActiveSaver(targetId);
      }
    }).catch(() => {});

    // Auto-keep screen awake while screensaver is open (supports plain HTTP fallback!)
    keepAwake.acquire('saver').catch(() => {});
  }

  function closeSaverOverlay() {
    saverState.open = false;
    el.saverOverlay.hidden = true;
    cancelAnimationFrame(saverState.raf);
    clearInterval(saverState.clockTimer);
    el.saverCustomVideo.pause();
    try {
      if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
      if (document.fullscreenElement === el.saverOverlay) document.exitFullscreen().catch(() => {});
    } catch {}
    keepAwake.release('saver').catch(() => {});
  }

  async function enterSaverFullscreen() {
    try {
      if (!document.fullscreenElement && el.saverOverlay.requestFullscreen) {
        await el.saverOverlay.requestFullscreen();
      }
      if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
    } catch {}
    const isFs = Boolean(document.fullscreenElement);
    el.saverFsBtn.innerHTML = isFs ? Icons.svg('minimize', 2.4) : Icons.svg('maximize', 2.4);
    el.saverFsBtn.classList.toggle('active', isFs);
  }

  el.saverFsBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    vibrate(10);
    if (document.fullscreenElement) {
      try {
        if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
        await document.exitFullscreen();
      } catch {}
    } else {
      await enterSaverFullscreen();
    }
  });

  el.saverFitBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    saverState.fitMode = saverState.fitMode === 'contain' ? 'cover' : 'contain';
    try { localStorage.setItem('pd_saver_fit', saverState.fitMode); } catch {}
    el.saverCustomImg.classList.toggle('fit-contain', saverState.fitMode === 'contain');
    el.saverCustomVideo.classList.toggle('fit-contain', saverState.fitMode === 'contain');
    el.saverFitBtn.textContent = saverState.fitMode === 'contain' ? 'Fit' : 'Fill';
    el.saverFitBtn.classList.toggle('active', saverState.fitMode === 'contain');
  });

  el.saverBtn.addEventListener('click', () => { vibrate(10); openSaverOverlay('last'); });
  el.saverCloseBtn.addEventListener('click', (e) => { e.stopPropagation(); vibrate(10); closeSaverOverlay(); });
  el.saverClock.addEventListener('click', (e) => {
    e.stopPropagation();
    vibrate(10);
    closeSaverOverlay();
    goToPage(0);
  });
  el.saverClockToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    saverState.showClock = !saverState.showClock;
    try { localStorage.setItem('pd_saver_clock', saverState.showClock ? '1' : '0'); } catch {}
    el.saverClock.hidden = !saverState.showClock;
    el.saverClockToggle.classList.toggle('active', saverState.showClock);
  });
  el.saverUploadBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    el.saverFileInput.click();
  });
  el.saverFileInput.addEventListener('change', async () => {
    const file = el.saverFileInput.files[0];
    el.saverFileInput.value = '';
    if (!file) return;
    const id = `m-${Date.now()}`;
    const isVideo = file.type.startsWith('video/');
    const name = (file.name || (isVideo ? 'Live Loop' : 'Photo')).replace(/\.[^.]+$/, '').slice(0, 18);
    const item = { id, name, isVideo, mime: file.type, blob: file };
    try {
      await saveSaverMediaItem(item);
      saverState.customItems.push(item);
      applyActiveSaver(`custom:${id}`);
      // Re-enter fullscreen + landscape after native gallery picker exits it
      await enterSaverFullscreen();
      showToast(document.fullscreenElement
        ? `Added "${name}" to screensaver`
        : `Added "${name}" — tap fullscreen icon if needed`);
    } catch {
      showToast('Could not save gallery media on this device');
    }
  });
  el.saverOverlay.addEventListener('click', (e) => {
    if (e.target.closest('button') || e.target.closest('#saverClock') || e.target.closest('.saver-bottom')) return;
    el.saverOverlay.classList.toggle('is-quiet');
  });
  window.addEventListener('resize', () => {
    if (saverState.open) {
      resizeSaverCanvas();
      if (!saverState.activeId.startsWith('custom:')) seedSaverParticles(saverState.activeId);
    }
  });

  // Local Wi-Fi File Transfer (Phone <-> PC Downloads\PocketDeck)
  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  }

  function renderPhoneFiles(files) {
    if (!files || !files.length) {
      el.phoneFilesList.innerHTML = '<div class="files-empty">No transferred files yet. Send a file from your phone or PC!</div>';
      return;
    }
    const pin = getSavedPin();
    el.phoneFilesList.innerHTML = files.map((f) => {
      const dlUrl = `/api/files/download?name=${encodeURIComponent(f.name)}${pin ? `&pin=${encodeURIComponent(pin)}` : ''}`;
      return `
        <div class="file-row">
          <div class="file-meta">
            <div class="file-name">${escapeAttr(f.name)}</div>
            <div class="file-size">${formatBytes(f.size)}</div>
          </div>
          <a class="file-action-btn" href="${dlUrl}" download="${escapeAttr(f.name)}">Save</a>
          <button type="button" class="file-action-btn del" data-del="${escapeAttr(f.name)}">Del</button>
        </div>
      `;
    }).join('');
    el.phoneFilesList.querySelectorAll('.file-action-btn.del').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const headers = {};
        if (pin) headers['X-Deck-Pin'] = pin;
        await fetch(`/api/files?name=${encodeURIComponent(btn.dataset.del)}`, { method: 'DELETE', headers });
        fetchPhoneFiles();
      });
    });
  }

  async function fetchPhoneFiles() {
    try {
      const headers = {};
      const pin = getSavedPin();
      if (pin) headers['X-Deck-Pin'] = pin;
      const res = await fetch('/api/files', { headers, cache: 'no-store' });
      const data = await res.json();
      if (data.ok) renderPhoneFiles(data.files);
    } catch {
      el.phoneFilesList.innerHTML = '<div class="files-empty">Could not load files from PC.</div>';
    }
  }

  async function uploadFileFromPhone(file) {
    el.phoneUploadStatus.hidden = false;
    el.phoneUploadStatus.textContent = `Sending "${file.name}"...`;
    const headers = { 'X-File-Name': encodeURIComponent(file.name) };
    const pin = getSavedPin();
    if (pin) headers['X-Deck-Pin'] = pin;
    try {
      const res = await fetch('/api/files/upload', { method: 'POST', headers, body: file });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Upload failed');
      renderPhoneFiles(data.files);
      el.phoneUploadStatus.textContent = `Sent "${data.name}" to PC!`;
      setTimeout(() => { el.phoneUploadStatus.hidden = true; }, 2200);
    } catch (err) {
      el.phoneUploadStatus.textContent = err.message || 'Upload failed';
    }
  }

  el.filesBtn.addEventListener('click', () => {
    vibrate(10);
    el.filesOverlay.hidden = false;
    fetchPhoneFiles();
  });
  el.filesCloseBtn.addEventListener('click', () => { el.filesOverlay.hidden = true; });
  el.filesOverlay.addEventListener('click', (e) => { if (e.target === el.filesOverlay) el.filesOverlay.hidden = true; });
  el.phoneRefreshFilesBtn.addEventListener('click', fetchPhoneFiles);
  el.phoneUploadBtn.addEventListener('click', () => el.phoneFileInput.click());
  el.phoneFileInput.addEventListener('change', async () => {
    const files = Array.from(el.phoneFileInput.files || []);
    el.phoneFileInput.value = '';
    for (const f of files) {
      await uploadFileFromPhone(f);
    }
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (!state.ws || state.ws.readyState !== WebSocket.OPEN) connectWebSocket();
    }
  });

  // Keep live Desk Clock buttons ticking every second in HH:MM:SS format
  setInterval(updateLiveClockTiles, 1000);

  loadDeckInitial();
})();
