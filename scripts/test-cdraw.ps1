# Checks RIP's raw CD reader (electron/cdraw.ps1, 7.10.44). CI runs it on GitHub's Windows machines with Windows
# PowerShell 5.1, the one Deck 90 starts (they have no CD drive):
#   1. the script parses;
#   2. its C# part compiles (-Drive check);
#   3. a drive that isn't there is said as an error, not a hang.
$ErrorActionPreference = 'Stop'
$file = (Resolve-Path (Join-Path $PSScriptRoot '..\electron\cdraw.ps1')).Path
$tokens = $null; $errors = $null
[void][System.Management.Automation.Language.Parser]::ParseFile($file, [ref]$tokens, [ref]$errors)
if ($errors.Count) { foreach ($e in $errors) { Write-Host "parse error, line $($e.Extent.StartLineNumber): $($e.Message)" }; exit 1 }
Write-Host "cdraw.ps1 parses ($($tokens.Count) tokens)"
$out = & powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $file -Drive check
if ($out -notmatch '"check":1') { Write-Host "FAIL the C# part: $out"; exit 1 }
Write-Host "ok   its C# part compiles"
$out = 'quit' | & powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $file -Drive 'Q:'
if ($out -notmatch '"error"') { Write-Host "FAIL a missing drive said: $out"; exit 1 }
Write-Host "ok   a missing drive: $out"
exit 0                                            # (the reader itself ended with 1, as it should)
