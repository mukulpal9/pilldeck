<p align="center">
  <img src="public/logo.png" alt="Pilldeck Logo" width="180">
</p>

<h1 align="center">Pilldeck</h1>

<p align="center">
  A local Wi-Fi <strong>phone Stream Deck</strong> (Neobrutalist PWA) for <strong>Windows 10/11</strong> with a real-time PC visual editor, live OBS Studio WebSocket v5 control, Audio Output Switcher, OLED Clock/Stopwatch, Lofi Screensaver, and Phone ↔ PC File Transfer.
</p>

---

## Requirements
- **Windows 10 or 11** (Windows PowerShell + Win32 Core Audio / WMI)
- **Node.js 18+**
- Phone and PC on the **same trusted Wi-Fi network**

> **Note:** GitHub Pages only hosts static sites and cannot run Pilldeck's Node.js server or control Windows. Run Pilldeck locally on your PC using `start.bat` or `npm start`.

## Features
- **Phone Deck (`/`)**
  - Bold Neobrutalist UI with **Light & Dark Mode**
  - One-click **`Clock`**, **`Screensaver`**, and **`Files`** quick strip at the top
  - Two-line wrapping button labels & optional **Safety Confirm (tap twice)** guard
  - Real-time **Volume + Mute**, **Screen Brightness** (laptops/built-in displays via WMI), and **Audio Output Switcher** (Speakers ↔ Headphones with live `LIVE` badge)
- **Pilldeck Studio (`/studio`)** *(localhost-only for security)*
  - Visual drag-and-drop grid editor (`2×2` up to `6×6`) with **Undo / Redo (`Ctrl+Z` / `Ctrl+Y`)**
  - **Cross-page drag-and-drop** (Android home screen style) + permanent **`‹ Prev`** / **`Next ›` / `+ New`** buttons
  - Auto-overflow buttons to a new page when shrinking a grid & auto-cleanup of empty pages
  - **`+ Add Button`** quick wizard + explicit **Save Button**
  - **32-app vector icon pack** (auto-fills button label & launch target), SVG icons, emojis, and custom image uploads
  - Interactive **Volume**, **Brightness**, **Phones** (connected device names/IPs), **OBS**, and **Files** header buttons
- **Pro Streamer Toolkit**
  - One-click **`+ Streamer`** starter deck page
  - Built-in **OBS Studio WebSocket v5** client (live `LIVE` / `REC` / `ON AIR` scene badges, replay buffer clips, audio input mute, Studio Mode)
  - Keyboard hotkeys with live key recorder, text snippets, and multi-step macros
- **OLED Clock / Stopwatch**
  - Pure `#000000` distraction-free desk clock (`12H / 24H`, optional seconds, burn-in drift, auto wake lock)
  - High-precision stopwatch with laps/splits; single-tap time returns straight to Main Deck
- **Lofi Fullscreen Screensaver**
  - Built-in animated **Lofi Rain** scene
  - Upload **photos, GIFs, live images, or looping MP4/WebM** directly from your phone gallery (stored offline in IndexedDB)
  - Built-in **Fullscreen** and **Fill / Fit** toggle buttons right inside the screensaver
- **Local Wi-Fi File Transfer**
  - Send files **Phone ↔ PC** (stored in `Downloads\Pilldeck\`, max 150 MB/file) with live WebSocket sync and **Open Folder** button in Studio

## Quick Start

```powershell
git clone https://github.com/mukulpal9/pilldeck.git
cd pilldeck
npm install
npm start
```
Or simply double-click **`start.bat`**.

1. Open **Pilldeck Studio** on your PC: `http://localhost:3840/studio`
2. Click **Connect Phone** and scan the QR code with your phone on the same Wi-Fi.
3. Click the **OBS** pill to connect OBS Studio (`Tools → WebSocket Server Settings`, port `4455`).

## Windows Firewall Tip
If your phone times out opening the deck URL, run this in **PowerShell as Administrator**:

```powershell
New-NetFirewallRule -DisplayName "Pilldeck (Port 3840)" -Direction Inbound -Protocol TCP -LocalPort 3840 -Action Allow
```

## Security Notes
- **Pilldeck Studio (`/studio` and `/api/studio/*`) is locked strictly to `localhost`** — paired phones can only trigger saved buttons, volume, brightness, audio output switching, and file transfer.
- Cross-origin (`Origin` / `Sec-Fetch-Site`) requests are blocked on state-changing API calls and WebSockets to prevent CSRF.
- `/api/auth/verify` rate-limits incorrect PIN attempts (5 attempts / minute / IP).
- New installs generate a **6-digit pairing PIN** and use `HttpOnly; SameSite=Lax` cookies.
- Runs over plain local HTTP — use only on a **trusted home/private Wi-Fi network**.
- `config/deck-config.json` is excluded via `.gitignore` so personal buttons, PINs, and OBS credentials are never committed.

## License
MIT — see [LICENSE](LICENSE).
