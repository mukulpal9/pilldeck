# PocketDeck persistent Windows automation worker
# Handles system volume (Core Audio COM), media keys, keyboard shortcuts, and text typing.
# Communicates via newline-delimited JSON on stdin/stdout.

$ErrorActionPreference = 'Stop'
[Console]::InputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$code = @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Threading;

namespace PocketDeck {
    [Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IAudioEndpointVolume {
        int RegisterControlChangeNotify(IntPtr pNotify);
        int UnregisterControlChangeNotify(IntPtr pNotify);
        int GetChannelCount(out int pnChannelCount);
        int SetMasterVolumeLevel(float fLevelDB, ref Guid pguidEventContext);
        int SetMasterVolumeLevelScalar(float fLevel, ref Guid pguidEventContext);
        int GetMasterVolumeLevel(out float pfLevelDB);
        int GetMasterVolumeLevelScalar(out float pfLevel);
        int SetChannelVolumeLevel(uint nChannel, float fLevelDB, ref Guid pguidEventContext);
        int SetChannelVolumeLevelScalar(uint nChannel, float fLevel, ref Guid pguidEventContext);
        int GetChannelVolumeLevel(uint nChannel, out float pfLevelDB);
        int GetChannelVolumeLevelScalar(uint nChannel, out float pfLevel);
        int SetMute([MarshalAs(UnmanagedType.Bool)] bool bMute, ref Guid pguidEventContext);
        int GetMute([MarshalAs(UnmanagedType.Bool)] out bool pbMute);
    }

    [StructLayout(LayoutKind.Sequential)]
    internal struct PROPERTYKEY {
        public Guid fmtid;
        public uint pid;
    }

    [StructLayout(LayoutKind.Explicit)]
    internal struct PROPVARIANT {
        [FieldOffset(0)] public ushort vt;
        [FieldOffset(8)] public IntPtr pointerValue;
    }

    [Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IPropertyStore {
        int GetCount(out uint cProps);
        int GetAt(uint iProp, out PROPERTYKEY pkey);
        int GetValue(ref PROPERTYKEY key, out PROPVARIANT pv);
    }

    [Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IMMDevice {
        int Activate(ref Guid iid, int dwClsCtx, IntPtr pActivationParams, [MarshalAs(UnmanagedType.IUnknown)] out object ppInterface);
        int OpenPropertyStore(int stgmAccess, out IPropertyStore ppProperties);
        int GetId([MarshalAs(UnmanagedType.LPWStr)] out string ppstrId);
        int GetState(out int pdwState);
    }

    [Guid("0BD7A1BE-7A1A-44DB-8397-CC5392387B5E"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IMMDeviceCollection {
        int GetCount(out int pcDevices);
        int Item(int nDevice, out IMMDevice ppDevice);
    }

    [Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IMMDeviceEnumerator {
        int EnumAudioEndpoints(int dataFlow, int dwStateMask, out IMMDeviceCollection ppDevices);
        int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice ppEndpoint);
    }

    [Guid("F8679F50-850A-41CF-9C72-430F290290C8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IPolicyConfig {
        int GetMixFormat(string pszDeviceName, IntPtr ppFormat);
        int GetDeviceFormat(string pszDeviceName, bool bDefault, IntPtr ppFormat);
        int ResetDeviceFormat(string pszDeviceName);
        int SetDeviceFormat(string pszDeviceName, IntPtr pEndpointFormat, IntPtr mixFormat);
        int GetProcessingPeriod(string pszDeviceName, bool bDefault, IntPtr pmftDefaultPeriod, IntPtr pmftMinimumPeriod);
        int SetProcessingPeriod(string pszDeviceName, IntPtr pmftPeriod);
        int GetShareMode(string pszDeviceName, IntPtr pMode);
        int SetShareMode(string pszDeviceName, IntPtr mode);
        int GetPropertyValue(string pszDeviceName, bool bFxStore, IntPtr key, IntPtr pv);
        int SetPropertyValue(string pszDeviceName, bool bFxStore, IntPtr key, IntPtr pv);
        int SetDefaultEndpoint([MarshalAs(UnmanagedType.LPWStr)] string pszDeviceName, int role);
        int SetEndpointVisibility(string pszDeviceName, bool bVisible);
    }

    [ComImport, Guid("870AF99C-171D-4F9E-AF0D-E63DF40C2BC9")]
    internal class PolicyConfigClientComObject { }

    [ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")]
    internal class MMDeviceEnumeratorComObject { }

    public class AudioDeviceInfo {
        public string id { get; set; }
        public string name { get; set; }
        public bool isDefault { get; set; }
    }

    public static class Audio {
        [DllImport("ole32.dll")]
        private static extern int PropVariantClear(ref PROPVARIANT pvar);

        private static readonly PROPERTYKEY PKEY_Device_FriendlyName = new PROPERTYKEY {
            fmtid = new Guid("A45C254E-DF1C-4EFD-8020-67D146A850E0"),
            pid = 14
        };

        private static IMMDevice GetDefaultDevice() {
            var enumerator = (IMMDeviceEnumerator)(new MMDeviceEnumeratorComObject());
            IMMDevice device;
            Marshal.ThrowExceptionForHR(enumerator.GetDefaultAudioEndpoint(0, 1, out device));
            return device;
        }

        private static IAudioEndpointVolume GetEndpoint() {
            var device = GetDefaultDevice();
            Guid iid = typeof(IAudioEndpointVolume).GUID;
            object obj;
            Marshal.ThrowExceptionForHR(device.Activate(ref iid, 23, IntPtr.Zero, out obj));
            return (IAudioEndpointVolume)obj;
        }

        private static string GetFriendlyName(IMMDevice dev) {
            try {
                IPropertyStore store;
                Marshal.ThrowExceptionForHR(dev.OpenPropertyStore(0, out store));
                var key = PKEY_Device_FriendlyName;
                PROPVARIANT pv;
                Marshal.ThrowExceptionForHR(store.GetValue(ref key, out pv));
                string name = pv.vt == 31 && pv.pointerValue != IntPtr.Zero
                    ? Marshal.PtrToStringUni(pv.pointerValue)
                    : "Audio Device";
                PropVariantClear(ref pv);
                return name;
            } catch {
                return "Audio Device";
            }
        }

        public static string GetDefaultId() {
            var dev = GetDefaultDevice();
            string id;
            Marshal.ThrowExceptionForHR(dev.GetId(out id));
            return id;
        }

        public static string GetDefaultName() {
            return GetFriendlyName(GetDefaultDevice());
        }

        public static List<AudioDeviceInfo> ListOutputs() {
            var result = new List<AudioDeviceInfo>();
            var enumerator = (IMMDeviceEnumerator)(new MMDeviceEnumeratorComObject());
            string defaultId = "";
            try { defaultId = GetDefaultId(); } catch {}

            IMMDeviceCollection col;
            Marshal.ThrowExceptionForHR(enumerator.EnumAudioEndpoints(0, 1, out col));
            int count;
            Marshal.ThrowExceptionForHR(col.GetCount(out count));
            for (int i = 0; i < count; i++) {
                IMMDevice dev;
                Marshal.ThrowExceptionForHR(col.Item(i, out dev));
                string id;
                Marshal.ThrowExceptionForHR(dev.GetId(out id));
                result.Add(new AudioDeviceInfo {
                    id = id,
                    name = GetFriendlyName(dev),
                    isDefault = string.Equals(id, defaultId, StringComparison.OrdinalIgnoreCase)
                });
            }
            return result;
        }

        public static AudioDeviceInfo SetDefaultOutput(string targetId) {
            var policy = (IPolicyConfig)(new PolicyConfigClientComObject());
            Marshal.ThrowExceptionForHR(policy.SetDefaultEndpoint(targetId, 0));
            Marshal.ThrowExceptionForHR(policy.SetDefaultEndpoint(targetId, 1));
            Marshal.ThrowExceptionForHR(policy.SetDefaultEndpoint(targetId, 2));
            Thread.Sleep(60);
            var outputs = ListOutputs();
            foreach (var d in outputs) {
                if (d.isDefault) return d;
            }
            return new AudioDeviceInfo { id = targetId, name = targetId, isDefault = true };
        }

        public static int GetVolume() {
            var ep = GetEndpoint();
            float level;
            Marshal.ThrowExceptionForHR(ep.GetMasterVolumeLevelScalar(out level));
            return (int)Math.Round(Math.Max(0f, Math.Min(1f, level)) * 100f);
        }

        public static bool GetMute() {
            var ep = GetEndpoint();
            bool muted;
            Marshal.ThrowExceptionForHR(ep.GetMute(out muted));
            return muted;
        }

        public static int SetVolume(int percent) {
            var ep = GetEndpoint();
            int clamped = Math.Max(0, Math.Min(100, percent));
            Guid ctx = Guid.Empty;
            Marshal.ThrowExceptionForHR(ep.SetMasterVolumeLevelScalar(clamped / 100f, ref ctx));
            if (clamped > 0 && GetMute()) {
                Marshal.ThrowExceptionForHR(ep.SetMute(false, ref ctx));
            }
            return GetVolume();
        }

        public static bool SetMute(bool muted) {
            var ep = GetEndpoint();
            Guid ctx = Guid.Empty;
            Marshal.ThrowExceptionForHR(ep.SetMute(muted, ref ctx));
            return GetMute();
        }

        public static bool ToggleMute() {
            return SetMute(!GetMute());
        }
    }

    public static class Keyboard {
        [DllImport("user32.dll")]
        private static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);

        [DllImport("user32.dll", SetLastError = true)]
        private static extern uint SendInput(uint nInputs, INPUT[] pInputs, int cbSize);

        private const uint KEYEVENTF_EXTENDEDKEY = 0x0001;
        private const uint KEYEVENTF_KEYUP = 0x0002;
        private const uint KEYEVENTF_UNICODE = 0x0004;
        private const uint INPUT_KEYBOARD = 1;

        [StructLayout(LayoutKind.Sequential)]
        private struct INPUT {
            public uint type;
            public InputUnion u;
        }

        [StructLayout(LayoutKind.Explicit)]
        private struct InputUnion {
            [FieldOffset(0)] public KEYBDINPUT ki;
            [FieldOffset(0)] public MOUSEINPUT mi;
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct KEYBDINPUT {
            public ushort wVk;
            public ushort wScan;
            public uint dwFlags;
            public uint time;
            public IntPtr dwExtraInfo;
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct MOUSEINPUT {
            public int dx;
            public int dy;
            public uint mouseData;
            public uint dwFlags;
            public uint time;
            public IntPtr dwExtraInfo;
        }

        private static bool IsExtended(byte vk) {
            return vk == 0x21 || vk == 0x22 || vk == 0x23 || vk == 0x24 ||
                   vk == 0x25 || vk == 0x26 || vk == 0x27 || vk == 0x28 ||
                   vk == 0x2D || vk == 0x2E || vk == 0x5B || vk == 0x5C ||
                   vk == 0x6F || vk == 0xA3 || vk == 0xA5 || vk == 0xAD ||
                   vk == 0xAE || vk == 0xAF || vk == 0xB0 || vk == 0xB1 ||
                   vk == 0xB2 || vk == 0xB3;
        }

        public static void TapVirtualKey(byte vk) {
            uint ext = IsExtended(vk) ? KEYEVENTF_EXTENDEDKEY : 0;
            keybd_event(vk, 0, ext, UIntPtr.Zero);
            Thread.Sleep(15);
            keybd_event(vk, 0, ext | KEYEVENTF_KEYUP, UIntPtr.Zero);
        }

        public static void PressChord(byte[] vks) {
            for (int i = 0; i < vks.Length; i++) {
                uint ext = IsExtended(vks[i]) ? KEYEVENTF_EXTENDEDKEY : 0;
                keybd_event(vks[i], 0, ext, UIntPtr.Zero);
                Thread.Sleep(10);
            }
            Thread.Sleep(25);
            for (int i = vks.Length - 1; i >= 0; i--) {
                uint ext = IsExtended(vks[i]) ? KEYEVENTF_EXTENDEDKEY : 0;
                keybd_event(vks[i], 0, ext | KEYEVENTF_KEYUP, UIntPtr.Zero);
                Thread.Sleep(10);
            }
        }

        public static void TypeUnicode(string text) {
            if (string.IsNullOrEmpty(text)) return;
            var inputs = new List<INPUT>(text.Length * 2);
            foreach (char ch in text) {
                if (ch == '\r') continue;
                if (ch == '\n') {
                    var downEnter = new INPUT { type = INPUT_KEYBOARD };
                    downEnter.u.ki = new KEYBDINPUT { wVk = 0x0D, wScan = 0, dwFlags = 0 };
                    var upEnter = new INPUT { type = INPUT_KEYBOARD };
                    upEnter.u.ki = new KEYBDINPUT { wVk = 0x0D, wScan = 0, dwFlags = KEYEVENTF_KEYUP };
                    inputs.Add(downEnter);
                    inputs.Add(upEnter);
                    continue;
                }
                var down = new INPUT { type = INPUT_KEYBOARD };
                down.u.ki = new KEYBDINPUT { wVk = 0, wScan = ch, dwFlags = KEYEVENTF_UNICODE };
                var up = new INPUT { type = INPUT_KEYBOARD };
                up.u.ki = new KEYBDINPUT { wVk = 0, wScan = ch, dwFlags = KEYEVENTF_UNICODE | KEYEVENTF_KEYUP };
                inputs.Add(down);
                inputs.Add(up);
            }
            if (inputs.Count > 0) {
                SendInput((uint)inputs.Count, inputs.ToArray(), Marshal.SizeOf(typeof(INPUT)));
            }
        }
    }
}
'@

Add-Type -TypeDefinition $code -Language CSharp

$MediaMap = @{
    'play_pause' = 0xB3
    'next'       = 0xB0
    'prev'       = 0xB1
    'stop'       = 0xB2
    'vol_up'     = 0xAF
    'vol_down'   = 0xAE
    'mute'       = 0xAD
}

$KeyMap = @{
    'ctrl' = 0x11; 'control' = 0x11; 'lctrl' = 0xA2; 'rctrl' = 0xA3
    'shift' = 0x10; 'lshift' = 0xA0; 'rshift' = 0xA1
    'alt' = 0x12; 'lalt' = 0xA4; 'ralt' = 0xA5; 'altgr' = 0xA5
    'win' = 0x5B; 'meta' = 0x5B; 'super' = 0x5B; 'cmd' = 0x5B; 'lwin' = 0x5B; 'rwin' = 0x5C
    'enter' = 0x0D; 'return' = 0x0D
    'tab' = 0x09
    'esc' = 0x1B; 'escape' = 0x1B
    'space' = 0x20; 'spacebar' = 0x20
    'backspace' = 0x08; 'back' = 0x08
    'del' = 0x2E; 'delete' = 0x2E
    'ins' = 0x2D; 'insert' = 0x2D
    'home' = 0x24; 'end' = 0x23
    'pgup' = 0x21; 'pageup' = 0x21
    'pgdn' = 0x22; 'pagedown' = 0x22
    'left' = 0x25; 'up' = 0x26; 'right' = 0x27; 'down' = 0x28
    'capslock' = 0x14; 'caps' = 0x14
    'numlock' = 0x90; 'scrolllock' = 0x91
    'prtsc' = 0x2C; 'printscreen' = 0x2C; 'snapshot' = 0x2C
    'pause' = 0x13; 'break' = 0x13
    'menu' = 0x5D; 'apps' = 0x5D
    'plus' = 0xBB; '=' = 0xBB; 'equal' = 0xBB
    'minus' = 0xBD; '-' = 0xBD; 'dash' = 0xBD
    ',' = 0xBC; 'comma' = 0xBC
    '.' = 0xBE; 'period' = 0xBE; 'dot' = 0xBE
    '/' = 0xBF; 'slash' = 0xBF
    ';' = 0xBA; 'semicolon' = 0xBA
    "'" = 0xDE; 'quote' = 0xDE
    '[' = 0xDB; ']' = 0xDD
    '\' = 0xDC; 'backslash' = 0xDC
    '`' = 0xC0; 'backtick' = 0xC0; 'tilde' = 0xC0
}

for ($i = 1; $i -le 24; $i++) {
    $KeyMap["f$i"] = [byte](0x6F + $i)
}
for ($c = [int][char]'a'; $c -le [int][char]'z'; $c++) {
    $ch = [char]$c
    $KeyMap["$ch"] = [byte]([int][char]$ch - 32)
}
for ($d = 0; $d -le 9; $d++) {
    $KeyMap["$d"] = [byte](0x30 + $d)
}

function Resolve-Hotkey([string]$chord) {
    $parts = $chord -split '\+'
    $vks = New-Object System.Collections.Generic.List[byte]
    foreach ($raw in $parts) {
        $k = $raw.Trim().ToLowerInvariant()
        if ([string]::IsNullOrEmpty($k)) { continue }
        if ($KeyMap.ContainsKey($k)) {
            $vks.Add([byte]$KeyMap[$k])
        } else {
            throw "Unknown key name: '$raw'"
        }
    }
    if ($vks.Count -eq 0) {
        throw "No keys specified."
    }
    return [byte[]]$vks.ToArray()
}

function Get-ScreenBrightness {
    try {
        $b = Get-CimInstance -Namespace root/WMI -ClassName WmiMonitorBrightness -ErrorAction Stop | Select-Object -First 1
        if ($null -ne $b) {
            return @{ supported = $true; brightness = [int]$b.CurrentBrightness }
        }
    } catch {}
    return @{ supported = $false; brightness = 100 }
}

function Set-ScreenBrightness([int]$percent) {
    $clamped = [Math]::Max(0, [Math]::Min(100, $percent))
    $m = Get-CimInstance -Namespace root/WMI -ClassName WmiMonitorBrightnessMethods -ErrorAction Stop | Select-Object -First 1
    if ($null -eq $m) {
        throw "Brightness control is not supported on this display."
    }
    Invoke-CimMethod -InputObject $m -MethodName WmiSetBrightness -Arguments @{ Timeout = 1; Brightness = $clamped } | Out-Null
    return @{ supported = $true; brightness = $clamped }
}

function Send-Reply($obj) {
    $json = $obj | ConvertTo-Json -Compress -Depth 6
    [Console]::Out.WriteLine($json)
    [Console]::Out.Flush()
}

$initBright = Get-ScreenBrightness
$initOutId = ''
$initOutName = ''
try {
    $initOutId = [PocketDeck.Audio]::GetDefaultId()
    $initOutName = [PocketDeck.Audio]::GetDefaultName()
} catch {}
Send-Reply @{
    event = 'ready'
    volume = [PocketDeck.Audio]::GetVolume()
    muted = [PocketDeck.Audio]::GetMute()
    outputId = $initOutId
    outputName = $initOutName
    brightness = $initBright.brightness
    brightnessSupported = $initBright.supported
}

while ($true) {
    $line = [Console]::In.ReadLine()
    if ($null -eq $line) { break }
    if ([string]::IsNullOrWhiteSpace($line)) { continue }

    $id = $null
    try {
        $msg = $line | ConvertFrom-Json
        $id = $msg.id
        $cmd = $msg.cmd

        switch ($cmd) {
            'volume_get' {
                $vol = [PocketDeck.Audio]::GetVolume()
                $muted = [PocketDeck.Audio]::GetMute()
                $outId = ''
                $outName = ''
                try {
                    $outId = [PocketDeck.Audio]::GetDefaultId()
                    $outName = [PocketDeck.Audio]::GetDefaultName()
                } catch {}
                Send-Reply @{ id = $id; ok = $true; volume = $vol; muted = $muted; outputId = $outId; outputName = $outName }
            }
            'audio_outputs_get' {
                $devs = [PocketDeck.Audio]::ListOutputs()
                $outId = ''
                $outName = ''
                foreach ($d in $devs) {
                    if ($d.isDefault) { $outId = $d.id; $outName = $d.name }
                }
                Send-Reply @{
                    id = $id
                    ok = $true
                    devices = @($devs | ForEach-Object { @{ id = $_.id; name = $_.name; isDefault = $_.isDefault } })
                    outputId = $outId
                    outputName = $outName
                    volume = [PocketDeck.Audio]::GetVolume()
                    muted = [PocketDeck.Audio]::GetMute()
                }
            }
            'audio_output_set' {
                $devs = [PocketDeck.Audio]::ListOutputs()
                $targetId = [string]$msg.deviceId
                $targetName = [string]$msg.deviceName
                $match = $null
                if (-not [string]::IsNullOrWhiteSpace($targetId)) {
                    $match = $devs | Where-Object { $_.id -eq $targetId } | Select-Object -First 1
                }
                if ($null -eq $match -and -not [string]::IsNullOrWhiteSpace($targetName)) {
                    $match = $devs | Where-Object { $_.name -like "*$targetName*" } | Select-Object -First 1
                }
                if ($null -eq $match) {
                    throw "Audio output device not found."
                }
                $active = [PocketDeck.Audio]::SetDefaultOutput($match.id)
                Send-Reply @{
                    id = $id
                    ok = $true
                    outputId = $active.id
                    outputName = $active.name
                    volume = [PocketDeck.Audio]::GetVolume()
                    muted = [PocketDeck.Audio]::GetMute()
                }
            }
            'audio_output_cycle' {
                $devs = @([PocketDeck.Audio]::ListOutputs())
                if ($devs.Count -eq 0) {
                    throw "No active playback devices found."
                }
                $devA = [string]$msg.deviceA
                $devB = [string]$msg.deviceB
                $next = $null
                $curIdx = -1
                for ($i = 0; $i -lt $devs.Count; $i++) {
                    if ($devs[$i].isDefault) { $curIdx = $i; break }
                }
                if (-not [string]::IsNullOrWhiteSpace($devA) -and -not [string]::IsNullOrWhiteSpace($devB)) {
                    $matchA = $devs | Where-Object { $_.id -eq $devA } | Select-Object -First 1
                    $matchB = $devs | Where-Object { $_.id -eq $devB } | Select-Object -First 1
                    if ($null -ne $matchA -and $null -ne $matchB) {
                        $next = if ($matchA.isDefault) { $matchB } else { $matchA }
                    }
                }
                if ($null -eq $next) {
                    $nextIdx = if ($curIdx -ge 0) { ($curIdx + 1) % $devs.Count } else { 0 }
                    $next = $devs[$nextIdx]
                }
                $active = [PocketDeck.Audio]::SetDefaultOutput($next.id)
                Send-Reply @{
                    id = $id
                    ok = $true
                    outputId = $active.id
                    outputName = $active.name
                    volume = [PocketDeck.Audio]::GetVolume()
                    muted = [PocketDeck.Audio]::GetMute()
                }
            }
            'volume_set' {
                $vol = [PocketDeck.Audio]::SetVolume([int]$msg.value)
                $muted = [PocketDeck.Audio]::GetMute()
                Send-Reply @{ id = $id; ok = $true; volume = $vol; muted = $muted }
            }
            'volume_mute_toggle' {
                $muted = [PocketDeck.Audio]::ToggleMute()
                $vol = [PocketDeck.Audio]::GetVolume()
                Send-Reply @{ id = $id; ok = $true; volume = $vol; muted = $muted }
            }
            'volume_mute_set' {
                $muted = [PocketDeck.Audio]::SetMute([bool]$msg.muted)
                $vol = [PocketDeck.Audio]::GetVolume()
                Send-Reply @{ id = $id; ok = $true; volume = $vol; muted = $muted }
            }
            'brightness_get' {
                $br = Get-ScreenBrightness
                Send-Reply @{ id = $id; ok = $true; brightness = $br.brightness; brightnessSupported = $br.supported }
            }
            'brightness_set' {
                $br = Set-ScreenBrightness ([int]$msg.value)
                Send-Reply @{ id = $id; ok = $true; brightness = $br.brightness; brightnessSupported = $br.supported }
            }
            'media' {
                $mcmd = [string]$msg.command
                if (-not $MediaMap.ContainsKey($mcmd)) {
                    throw "Unknown media command: $mcmd"
                }
                [PocketDeck.Keyboard]::TapVirtualKey([byte]$MediaMap[$mcmd])
                Start-Sleep -Milliseconds 15
                $vol = [PocketDeck.Audio]::GetVolume()
                $muted = [PocketDeck.Audio]::GetMute()
                Send-Reply @{ id = $id; ok = $true; volume = $vol; muted = $muted }
            }
            'hotkey' {
                $vks = Resolve-Hotkey ([string]$msg.keys)
                [PocketDeck.Keyboard]::PressChord($vks)
                Send-Reply @{ id = $id; ok = $true }
            }
            'text' {
                [PocketDeck.Keyboard]::TypeUnicode([string]$msg.text)
                if ($msg.pressEnter) {
                    Start-Sleep -Milliseconds 20
                    [PocketDeck.Keyboard]::TapVirtualKey(0x0D)
                }
                Send-Reply @{ id = $id; ok = $true }
            }
            'ping' {
                Send-Reply @{ id = $id; ok = $true }
            }
            default {
                throw "Unknown command: $cmd"
            }
        }
    } catch {
        Send-Reply @{ id = $id; ok = $false; error = $_.Exception.Message }
    }
}
