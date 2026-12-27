/* Pilldeck shared crisp SVG icon library (Lucide-inspired) */
window.PocketIcons = (() => {
  const ICONS = {
    'play': '<polygon points="6 4 20 12 6 20 6 4"/>',
    'pause': '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    'play-pause': '<polygon points="3 5 12 12 3 19 3 5"/><rect x="14" y="5" width="3" height="14" rx="1"/><rect x="19" y="5" width="3" height="14" rx="1"/>',
    'skip-back': '<polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/>',
    'skip-forward': '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>',
    'square': '<rect x="5" y="5" width="14" height="14" rx="2"/>',
    'volume-2': '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
    'volume-1': '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>',
    'volume-x': '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>',
    'mic': '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
    'mic-off': '<line x1="2" y1="2" x2="22" y2="22"/><path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"/><path d="M5 10v2a7 7 0 0 0 12 5"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/><line x1="12" y1="19" x2="12" y2="22"/>',
    'headphones': '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>',
    'music': '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    'radio': '<circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/>',
    'camera': '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    'video': '<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>',
    'film': '<rect x="2" y="2" width="20" height="20" rx="2.2"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/>',
    'tv': '<rect x="2" y="7" width="20" height="15" rx="2"/><polyline points="17 2 12 7 7 2"/>',
    'monitor': '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
    'smartphone': '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
    'keyboard': '<rect x="2" y="4" width="20" height="16" rx="2"/><line x1="6" y1="8" x2="6.01" y2="8"/><line x1="10" y1="8" x2="10.01" y2="8"/><line x1="14" y1="8" x2="14.01" y2="8"/><line x1="18" y1="8" x2="18.01" y2="8"/><line x1="8" y1="12" x2="8.01" y2="12"/><line x1="12" y1="12" x2="12.01" y2="12"/><line x1="16" y1="12" x2="16.01" y2="12"/><line x1="7" y1="16" x2="17" y2="16"/>',
    'terminal': '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
    'code': '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    'command': '<path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/>',
    'zap': '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    'activity': '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    'cpu': '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/>',
    'layers': '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    'folder': '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
    'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    'calculator': '<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="16" y1="14" x2="16" y2="18"/><line x1="8" y1="10" x2="8.01" y2="10"/><line x1="12" y1="10" x2="12.01" y2="10"/><line x1="16" y1="10" x2="16.01" y2="10"/><line x1="8" y1="14" x2="8.01" y2="14"/><line x1="12" y1="14" x2="12.01" y2="14"/><line x1="8" y1="18" x2="8.01" y2="18"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
    'settings': '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    'globe': '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    'search': '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    'copy': '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    'clipboard': '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
    'scissors': '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/>',
    'undo': '<polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/>',
    'redo': '<polyline points="15 14 20 9 15 4"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/>',
    'save': '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
    'trash': '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
    'lock': '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    'unlock': '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
    'power': '<path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/>',
    'moon': '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    'sun': '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
    'smile': '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
    'heart': '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    'star': '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    'bell': '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    'message': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    'mail': '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    'gamepad': '<line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="2"/>',
    'rocket': '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    'flame': '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    'bookmark': '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    'home': '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    'grid': '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    'clock': '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
    'image': '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
    'maximize': '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>',
    'minimize': '<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/>',
    'refresh': '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
    'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    'share': '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
    'arrow-right-circle': '<circle cx="12" cy="12" r="10"/><polyline points="12 16 16 12 12 8"/><line x1="8" y1="12" x2="16" y2="12"/>',
    'arrow-left-circle': '<circle cx="12" cy="12" r="10"/><polyline points="12 8 8 12 12 16"/><line x1="16" y1="12" x2="8" y2="12"/>',
    'chevron-left': '<polyline points="15 18 9 12 15 6"/>',
    'chevron-right': '<polyline points="9 18 15 12 9 6"/>',
    'plus': '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    'check': '<polyline points="20 6 9 17 4 12"/>',
    'x': '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    'qr': '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="3" height="3"/><rect x="18" y="18" width="3" height="3"/><line x1="18" y1="14" x2="21" y2="14"/><line x1="14" y1="18" x2="14" y2="21"/>',
    'type': '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
    'wifi': '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
    'eye': '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    'scissors-2': '<path d="M4 20h16"/><path d="m6 16 6-12 6 12"/>',
    'list': '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
  };

  const APPS = {
    'youtube': { name: 'YouTube', bg: '#FF0000', fg: '#FFFFFF', svg: '<polygon points="10 8 17 12 10 16 10 8" fill="currentColor" stroke="none"/>' },
    'spotify': { name: 'Spotify', bg: '#1DB954', fg: '#111111', svg: '<path d="M6.5 9.2c3.8-1 8-.7 11.2 1" stroke-width="2.1"/><path d="M7.5 12.6c3.1-.8 6.5-.5 9.1.9" stroke-width="1.9"/><path d="M8.5 15.8c2.3-.5 4.8-.3 6.9.7" stroke-width="1.7"/>' },
    'discord': { name: 'Discord', bg: '#5865F2', fg: '#FFFFFF', svg: '<path d="M8.2 9.2c1.2-.6 2.5-.9 3.8-.9s2.6.3 3.8.9c.9 1.6 1.5 3.6 1.5 5.8-.9.8-2 1.4-3.1 1.7l-.6-1.2c-.5.1-1 .2-1.6.2s-1.1-.1-1.6-.2l-.6 1.2c-1.1-.3-2.2-.9-3.1-1.7 0-2.2.6-4.2 1.5-5.8Z" stroke-width="1.7"/><circle cx="9.8" cy="12.8" r="1" fill="currentColor" stroke="none"/><circle cx="14.2" cy="12.8" r="1" fill="currentColor" stroke="none"/>' },
    'chrome': { name: 'Chrome', bg: '#4285F4', fg: '#FFFFFF', svg: '<circle cx="12" cy="12" r="7.5" stroke-width="2"/><circle cx="12" cy="12" r="2.8" fill="currentColor" stroke="none"/><line x1="12" y1="9.2" x2="18.8" y2="9.2" stroke-width="1.8"/><line x1="9.6" y1="13.4" x2="6.2" y2="7.5" stroke-width="1.8"/><line x1="14.4" y1="13.4" x2="11" y2="19.3" stroke-width="1.8"/>' },
    'edge': { name: 'Edge', bg: '#0078D7', fg: '#FFFFFF', svg: '<path d="M18.2 14.5a6.5 6.5 0 1 1-11.2-5.9 4.2 4.2 0 0 1 6.7 1.1c.6 1.2-.2 2.7-1.6 2.7H9.2" stroke-width="2.1"/><circle cx="13.5" cy="14" r="2.8" stroke-width="1.8"/>' },
    'firefox': { name: 'Firefox', bg: '#FF7139', fg: '#FFFFFF', svg: '<path d="M17.8 8.2a6.5 6.5 0 1 1-8.6-2.4c-.3 1.8.8 3.2 2.5 3.6 1.5.4 2.8 1.5 2.8 3.1a2.6 2.6 0 0 1-5 1.1" stroke-width="2"/>' },
    'vscode': { name: 'VS Code', bg: '#007ACC', fg: '#FFFFFF', svg: '<path d="M16.5 4.5 9.2 12l7.3 7.5 2.5-1.3V5.8l-2.5-1.3Z" stroke-width="1.8"/><path d="M5.5 9 9.2 12l-3.7 3" stroke-width="2.2"/>' },
    'github': { name: 'GitHub', bg: '#18181B', fg: '#FFFFFF', svg: '<path d="M9.5 18.5c-3 1-3-1.5-4.5-2m9.5 4v-3.2a2.6 2.6 0 0 0-.7-2c2.3-.3 4.7-1.1 4.7-5A3.9 3.9 0 0 0 17.5 7.5a3.6 3.6 0 0 0-.1-2.8s-.8-.3-2.9 1a9.8 9.8 0 0 0-5 0C7.4 4.4 6.6 4.7 6.6 4.7a3.6 3.6 0 0 0-.1 2.8A3.9 3.9 0 0 0 5.5 10.3c0 3.9 2.4 4.7 4.7 5a2.6 2.6 0 0 0-.7 2v3.2" stroke-width="1.7"/>' },
    'chatgpt': { name: 'ChatGPT', bg: '#10A37F', fg: '#FFFFFF', svg: '<circle cx="12" cy="12" r="3" stroke-width="1.9"/><path d="M12 5a3 3 0 0 1 2.6 4.5M18 8.5a3 3 0 0 1-1.1 4.1M18 15.5a3 3 0 0 1-4.1 1.1M12 19a3 3 0 0 1-2.6-4.5M6 15.5a3 3 0 0 1 1.1-4.1M6 8.5a3 3 0 0 1 4.1-1.1" stroke-width="1.8"/>' },
    'notion': { name: 'Notion', bg: '#FFFFFF', fg: '#111111', svg: '<rect x="5" y="5" width="14" height="14" rx="2" stroke-width="2"/><path d="M9 16V8l6 8V8" stroke-width="2.1"/>' },
    'figma': { name: 'Figma', bg: '#1E1E1E', fg: '#FFFFFF', svg: '<path d="M12 3H9.5a2.5 2.5 0 0 0 0 5H12V3Z" fill="#F24E1E" stroke="none"/><path d="M12 3h2.5a2.5 2.5 0 0 1 0 5H12V3Z" fill="#FF7262" stroke="none"/><path d="M12 8H9.5a2.5 2.5 0 0 0 0 5H12V8Z" fill="#A259FF" stroke="none"/><circle cx="14.5" cy="10.5" r="2.5" fill="#1ABCFE" stroke="none"/><path d="M12 13H9.5a2.5 2.5 0 1 0 2.5 2.5V13Z" fill="#0ACF83" stroke="none"/>' },
    'slack': { name: 'Slack', bg: '#4A154B', fg: '#FFFFFF', svg: '<line x1="9" y1="6" x2="9" y2="18" stroke="#36C5F0" stroke-width="2.6"/><line x1="15" y1="6" x2="15" y2="18" stroke="#2EB67D" stroke-width="2.6"/><line x1="6" y1="9" x2="18" y2="9" stroke="#E01E5A" stroke-width="2.6"/><line x1="6" y1="15" x2="18" y2="15" stroke="#ECB22E" stroke-width="2.6"/>' },
    'teams': { name: 'Teams', bg: '#5059C9', fg: '#FFFFFF', svg: '<path d="M8 9h8M12 9v8" stroke-width="2.6"/><circle cx="17.5" cy="7.5" r="1.8" fill="currentColor" stroke="none"/>' },
    'zoom': { name: 'Zoom', bg: '#2D8CFF', fg: '#FFFFFF', svg: '<rect x="4" y="7" width="11" height="10" rx="2.5" fill="currentColor" stroke="none"/><polygon points="16 10.5 20.5 8 20.5 16 16 13.5" fill="currentColor" stroke="none"/>' },
    'steam': { name: 'Steam', bg: '#1B2838', fg: '#FFFFFF', svg: '<circle cx="15" cy="9" r="3" stroke-width="2"/><circle cx="8" cy="15.5" r="2.2" stroke-width="2"/><line x1="9.7" y1="14" x2="13" y2="11" stroke-width="2.2"/>' },
    'twitch': { name: 'Twitch', bg: '#9146FF', fg: '#FFFFFF', svg: '<path d="M6 4h13v9.5L15.5 17H12l-2.5 2.5V17H6V4Z" stroke-width="2"/><line x1="11" y1="8.5" x2="11" y2="12.2" stroke-width="2.2"/><line x1="15" y1="8.5" x2="15" y2="12.2" stroke-width="2.2"/>' },
    'netflix': { name: 'Netflix', bg: '#141414', fg: '#E50914', svg: '<path d="M8 19V5l8 14V5" stroke-width="3.2"/>' },
    'reddit': { name: 'Reddit', bg: '#FF4500', fg: '#FFFFFF', svg: '<circle cx="12" cy="13.5" r="5" stroke-width="2"/><circle cx="10" cy="13" r=".9" fill="currentColor" stroke="none"/><circle cx="14" cy="13" r=".9" fill="currentColor" stroke="none"/><path d="M12 8.5 13.5 5l3 .8" stroke-width="1.8"/><circle cx="17.2" cy="6" r="1.2" fill="currentColor" stroke="none"/>' },
    'x': { name: 'X', bg: '#000000', fg: '#FFFFFF', svg: '<line x1="6.5" y1="6" x2="17.5" y2="18" stroke-width="2.6"/><line x1="17.5" y1="6" x2="6.5" y2="18" stroke-width="2.6"/>' },
    'instagram': { name: 'Instagram', bg: '#E1306C', fg: '#FFFFFF', svg: '<rect x="5.5" y="5.5" width="13" height="13" rx="3.8" stroke-width="2"/><circle cx="12" cy="12" r="3.2" stroke-width="2"/><circle cx="15.8" cy="8.2" r=".9" fill="currentColor" stroke="none"/>' },
    'whatsapp': { name: 'WhatsApp', bg: '#25D366', fg: '#FFFFFF', svg: '<path d="M12 4.5a7.2 7.2 0 0 0-6.2 10.8L4.8 19.2l4-1A7.2 7.2 0 1 0 12 4.5Z" stroke-width="2"/><path d="M9.6 9.8c.2 1.8 2.8 4.4 4.6 4.6" stroke-width="2"/>' },
    'telegram': { name: 'Telegram', bg: '#229ED9', fg: '#FFFFFF', svg: '<path d="M19.5 5.5 4 11.5l5.2 2 2.2 5.5 2.9-3.6 3.5 2.6 1.7-12.5Z" stroke-width="1.8"/>' },
    'gmail': { name: 'Gmail', bg: '#FFFFFF', fg: '#EA4335', svg: '<rect x="4" y="6.5" width="16" height="11" rx="1.8" stroke-width="2"/><polyline points="4.5 7 12 13 19.5 7" stroke-width="2"/>' },
    'drive': { name: 'Drive', bg: '#FFFFFF', fg: '#1F2937', svg: '<polygon points="12 5 6.5 15 9 19 14.5 9" fill="#0F9D58" stroke="none"/><polygon points="12 5 17.5 15 12.5 15 9.5 9.5" fill="#FFCD40" stroke="none"/><polygon points="9 19 15 19 17.5 15 6.5 15" fill="#4285F4" stroke="none"/>' },
    'obsidian': { name: 'Obsidian', bg: '#6C31E3', fg: '#FFFFFF', svg: '<polygon points="12 4 17.5 9 15.5 18.5 9.5 19.5 6.5 12" stroke-width="1.9"/><polyline points="12 4 11 12.5 15.5 18.5" stroke-width="1.6"/>' },
    'vlc': { name: 'VLC', bg: '#FF8800', fg: '#FFFFFF', svg: '<polygon points="12 4.5 7 18.5 17 18.5" stroke-width="2"/><line x1="8.8" y1="13" x2="15.2" y2="13" stroke-width="2"/><line x1="5" y1="19" x2="19" y2="19" stroke-width="2"/>' },
    'obs': { name: 'OBS', bg: '#1E1E2E', fg: '#FFFFFF', svg: '<circle cx="12" cy="12" r="7.5" stroke-width="2"/><circle cx="12" cy="9.2" r="2.6" stroke-width="1.7"/><circle cx="9.6" cy="13.8" r="2.6" stroke-width="1.7"/><circle cx="14.4" cy="13.8" r="2.6" stroke-width="1.7"/>' },
    'terminal': { name: 'Terminal', bg: '#111827', fg: '#4ADE80', svg: '<polyline points="6 8.5 10.5 12 6 15.5" stroke-width="2.3"/><line x1="12.5" y1="15.5" x2="18" y2="15.5" stroke-width="2.3"/>' },
    'explorer': { name: 'Explorer', bg: '#FACC15', fg: '#111111', svg: '<path d="M4.5 7.5a1.5 1.5 0 0 1 1.5-1.5h4l1.5 2H18a1.5 1.5 0 0 1 1.5 1.5v7.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5v-9.5Z" stroke-width="2"/>' },
    'notepad': { name: 'Notepad', bg: '#38BDF8', fg: '#111111', svg: '<rect x="6" y="4.5" width="12" height="15" rx="1.8" stroke-width="2"/><line x1="9" y1="9" x2="15" y2="9" stroke-width="1.8"/><line x1="9" y1="12.5" x2="15" y2="12.5" stroke-width="1.8"/><line x1="9" y1="16" x2="13" y2="16" stroke-width="1.8"/>' },
    'calculator': { name: 'Calc', bg: '#14B8A6', fg: '#FFFFFF', svg: '<rect x="5.5" y="4.5" width="13" height="15" rx="2" stroke-width="2"/><rect x="8.5" y="7" width="7" height="3" rx=".5" fill="currentColor" stroke="none"/><circle cx="9.2" cy="13.5" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="13.5" r=".9" fill="currentColor" stroke="none"/><circle cx="14.8" cy="13.5" r=".9" fill="currentColor" stroke="none"/><circle cx="9.2" cy="16.5" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="16.5" r=".9" fill="currentColor" stroke="none"/><circle cx="14.8" cy="16.5" r=".9" fill="currentColor" stroke="none"/>' },
    'settings': { name: 'Settings', bg: '#64748B', fg: '#FFFFFF', svg: '<circle cx="12" cy="12" r="3.2" stroke-width="2"/><path d="M12 4.5v2M12 17.5v2M4.5 12h2M17.5 12h2M6.7 6.7l1.4 1.4M15.9 15.9l1.4 1.4M17.3 6.7l-1.4 1.4M8.1 15.9l-1.4 1.4" stroke-width="2.1"/>' },
  };

  function svg(name, strokeWidth = 2) {
    const inner = ICONS[name] || ICONS.zap;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  }

  function appBadge(appId) {
    const app = APPS[appId];
    if (!app) return svg('rocket');
    return `<div class="app-badge" style="background:${app.bg};color:${app.fg}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${app.svg}</svg></div>`;
  }

  function renderIcon(iconName, customImage) {
    if (customImage) {
      return `<img class="deck-key-img" src="${customImage.replace(/"/g, '&quot;')}" alt="">`;
    }
    if (!iconName) return `<div class="deck-key-icon">${svg('zap', 2.4)}</div>`;
    if (iconName.startsWith('emoji:')) {
      const emoji = iconName.slice(6);
      return `<div class="deck-key-icon">${emoji.replace(/</g, '&lt;')}</div>`;
    }
    if (iconName.startsWith('app:')) {
      const appId = iconName.slice(4);
      return `<div class="deck-key-icon deck-key-app">${appBadge(appId)}</div>`;
    }
    return `<div class="deck-key-icon">${svg(iconName, 2.4)}</div>`;
  }

  function hexToRgb(hex) {
    const clean = (hex || '#3b82f6').replace('#', '');
    if (clean.length !== 6) return '59, 130, 246';
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }

  return {
    list: Object.keys(ICONS),
    apps: APPS,
    appList: Object.keys(APPS),
    svg,
    appBadge,
    renderIcon,
    hexToRgb,
  };
})();
