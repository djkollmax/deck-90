# ═══════════════════════════════════════════════════════════
#  The CD read as it is (7.10.44), for RIP (cdrip.js): Windows' own CD driver asked directly (DeviceIoControl on
#  \\.\E:), not MCI's CD audio, which only plays. One line in, one JSON line out:
#    toc                     → {"toc":{"tracks":[{"n":1,"lba":0,"audio":true},…],"leadout":N}}  (sectors from 0)
#    name                    → {"name":"HL-DT-ST - DVDRAM GP65NB60"}  (the drive's maker and model, as AccurateRip names it)
#    speed <KB/s>            → {"ok":1}  (65535: the fastest; 706: 4×, to read a doubtful track again more carefully)
#    read <lba> <n> <file>   → {"ok":1,"bad":k}  n sectors of sound (2352 bytes each) written to the file; a block
#                              that fails is tried again, then sector by sector, and a sector that never reads is
#                              left silent and counted
#    quit
#  Started with -Drive check, it only compiles its part in C# and says so (CI's Windows job).
# ═══════════════════════════════════════════════════════════
param([string]$Drive = '')
$ErrorActionPreference = 'Stop'
function Say($s) { [Console]::Out.WriteLine($s); [Console]::Out.Flush() }
function Err($m) { Say ('{"error":' + (ConvertTo-Json ([string]$m)) + '}') }
# the C# part's own message, not PowerShell's "Exception calling …" around it
function Why($e) { $x = $e.Exception; while ($x.InnerException) { $x = $x.InnerException }; return $x.Message }

$code = @'
using System;
using System.IO;
using System.Text;
using System.Runtime.InteropServices;
using Microsoft.Win32.SafeHandles;
public static class Deck90Raw {
  [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
  static extern SafeFileHandle CreateFileW(string name, uint access, uint share, IntPtr sa, uint disposition, uint flags, IntPtr template);
  [DllImport("kernel32.dll", SetLastError = true)]
  static extern bool DeviceIoControl(SafeFileHandle h, uint code, byte[] inBuf, int inLen, byte[] outBuf, int outLen, out int returned, IntPtr overlapped);
  const uint READ_TOC = 0x00024000, RAW_READ = 0x0002403E, SET_SPEED = 0x00024060, QUERY_PROPERTY = 0x002D1400;
  public const int RAW = 2352;
  static SafeFileHandle h;

  public static void Open(string drive) {
    string d = drive.Trim().TrimEnd('\\').TrimEnd(':') + ":";
    h = CreateFileW("\\\\.\\" + d, 0x80000000u, 3u, IntPtr.Zero, 3u, 0u, IntPtr.Zero);   // read, shared, existing
    if (h.IsInvalid) throw new Exception("no se pudo abrir la lectora " + d + " (" + Marshal.GetLastWin32Error() + ")");
  }
  public static void Close() { if (h != null) h.Dispose(); }
  static byte[] Ioctl(uint code, byte[] input, int outLen) {
    byte[] o = new byte[outLen]; int got;
    if (!DeviceIoControl(h, code, input, input == null ? 0 : input.Length, o, outLen, out got, IntPtr.Zero))
      throw new Exception("la lectora no respondió (" + Marshal.GetLastWin32Error() + ")");
    if (got < outLen) Array.Resize(ref o, got);
    return o;
  }
  // the table of contents, in MSF: every track's start and whether it's sound, and the lead-out
  public static string Toc() {
    byte[] t = Ioctl(READ_TOC, null, 804);
    int first = t[2], last = t[3], leadout = 0;
    StringBuilder sb = new StringBuilder("{\"toc\":{\"tracks\":[");
    bool any = false;
    for (int i = 0; i <= last - first + 1; i++) {
      int p = 4 + i * 8; if (p + 8 > t.Length) break;
      int control = t[p + 1] & 0x0F, n = t[p + 2];
      int lba = ((t[p + 5] * 60) + t[p + 6]) * 75 + t[p + 7] - 150;
      if (n == 0xAA) { leadout = lba; break; }
      if (any) sb.Append(',');
      sb.Append("{\"n\":" + n + ",\"lba\":" + lba + ",\"audio\":" + ((control & 4) == 0 ? "true" : "false") + "}");
      any = true;
    }
    sb.Append("],\"leadout\":" + leadout + "}}");
    return sb.ToString();
  }
  // the drive's maker and model (STORAGE_DEVICE_DESCRIPTOR's vendor and product)
  public static string Name() {
    byte[] o = Ioctl(QUERY_PROPERTY, new byte[12], 1024);
    return (Str(o, BitConverter.ToInt32(o, 12)) + " - " + Str(o, BitConverter.ToInt32(o, 16))).Trim();
  }
  static string Str(byte[] b, int at) {
    if (at <= 0 || at >= b.Length) return "";
    int e = at; while (e < b.Length && b[e] != 0) e++;
    return Encoding.ASCII.GetString(b, at, e - at).Trim();
  }
  public static void Speed(int kbs) {
    byte[] i = new byte[12];
    BitConverter.GetBytes((ushort)kbs).CopyTo(i, 4); BitConverter.GetBytes((ushort)0xFFFF).CopyTo(i, 6);
    Ioctl(SET_SPEED, i, 0);
  }
  static byte[] TryRead(long lba, int n, int tries) {
    byte[] info = new byte[16];                                   // RAW_READ_INFO: offset (× 2048), sectors, CDDA
    BitConverter.GetBytes(lba * 2048L).CopyTo(info, 0);
    BitConverter.GetBytes(n).CopyTo(info, 8);
    BitConverter.GetBytes(2).CopyTo(info, 12);
    for (int i = 0; i < tries; i++) {
      byte[] o = new byte[n * RAW]; int got;
      if (DeviceIoControl(h, RAW_READ, info, 16, o, o.Length, out got, IntPtr.Zero) && got == o.Length) return o;
    }
    return null;
  }
  public static int Read(long lba, int count, string path) {
    int bad = 0;
    using (FileStream f = new FileStream(path, FileMode.Create, FileAccess.Write)) {
      int done = 0;
      while (done < count) {
        int n = Math.Min(20, count - done);                       // 20 sectors: within any drive's transfer
        byte[] b = TryRead(lba + done, n, 3);
        if (b == null) {
          b = new byte[n * RAW];
          for (int k = 0; k < n; k++) {
            byte[] one = TryRead(lba + done + k, 1, 5);
            if (one == null) bad++; else Buffer.BlockCopy(one, 0, b, k * RAW, RAW);
          }
        }
        f.Write(b, 0, b.Length); done += n;
      }
    }
    return bad;
  }
}
'@
try { Add-Type -TypeDefinition $code } catch { Err (Why $_); exit 1 }
if ($Drive -eq 'check') { Say '{"ready":1,"check":1}'; exit 0 }
try { [Deck90Raw]::Open($Drive); Say '{"ready":1}' } catch { Err (Why $_); exit 1 }
while ($true) {
  $line = [Console]::In.ReadLine()
  if ($null -eq $line -or $line -eq 'quit') { break }
  try {
    $p = $line.Split(' ', 4)
    switch ($p[0]) {
      'toc'   { Say ([Deck90Raw]::Toc()) }
      'name'  { Say ('{"name":' + (ConvertTo-Json ([Deck90Raw]::Name())) + '}') }
      'speed' { [Deck90Raw]::Speed([int]$p[1]); Say '{"ok":1}' }
      'read'  { $bad = [Deck90Raw]::Read([long]$p[1], [int]$p[2], $p[3]); Say ('{"ok":1,"bad":' + $bad + '}') }
      default { Err ('unknown: ' + $p[0]) }
    }
  } catch { Err (Why $_) }
}
[Deck90Raw]::Close()
