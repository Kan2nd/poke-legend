# Puts "Pokemon Legend" on the Desktop and in the Start menu, with its own icon.
# Double-click "Install on Windows.bat", or run:
#     powershell -File install\install-windows.ps1
# To undo:   powershell -File install\install-windows.ps1 -Remove
# -To <folder> puts the shortcuts there instead (for trying it out).
param(
  [switch]$Remove,
  [string]$To
)

$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$root = Split-Path -Parent $here
$name = 'Pokemon Legend'
$places = if ($To) { @($To) } else { @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs')) }

foreach ($folder in $places) {
  New-Item -ItemType Directory -Force -Path $folder | Out-Null
  $file = Join-Path $folder "$name.lnk"
  if ($Remove) {
    if (Test-Path $file) { Remove-Item $file; "Removed $file" }
    continue
  }
  $shell = New-Object -ComObject WScript.Shell
  $link = $shell.CreateShortcut($file)
  $link.TargetPath = Join-Path $env:WINDIR 'System32\wscript.exe'
  $link.Arguments = '"' + (Join-Path $here 'launch-hidden.vbs') + '"'
  $link.WorkingDirectory = $root
  $link.IconLocation = (Join-Path $here 'pokemon-legend.ico') + ',0'
  $link.Description = 'Pokemon Legend: a fan-made Pokemon party battle game'
  $link.Save()
  "Made $file"
}

if (-not $Remove) {
  ''
  'Done. Open "Pokemon Legend" from the Desktop or the Start menu.'
  'The first start after a change takes a few seconds. Your save is in save\save.json.'
}
