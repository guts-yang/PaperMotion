# Default to a dry run. Never recurse, follow links, or remove video files.
param([switch]$Apply)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath (Split-Path -Parent $PSScriptRoot)).Path
$patterns = @{
    'cache\v2' = '^(qc-\d{5}|ch[478]|first|mid|end|corrections)\.jpg$|^test\.(mp3|vtt)$'
    'cache' = '^(rework\.jpg|v2-fig7\.png|v2-motion-reference\.jpg|(demo|native|check|test)\.(wav|txt|txt\.csv))$'
    'inputs' = '^(ref\.jpg|page\.png)$'
    'outputs\tofu\v2' = '^(Carmen|frames)\.jpg$'
    'outputs\tofu\full' = '^(f\d{5}|sheet)\.jpg$'
    'outputs\tofu\preview' = '^(f\d{5}|sheet)\.jpg$'
    'outputs\calibration\preview' = '^(f\d{5}|sheet)\.jpg$'
}
$files = @(foreach ($relative in $patterns.Keys) {
    $folder = $root
    foreach ($part in $relative.Split('\')) {
        $folder = Join-Path $folder $part
        if (Test-Path -LiteralPath $folder) {
            if ((Get-Item -LiteralPath $folder -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) {
                throw "Refusing link: $folder"
            }
        }
    }
    if (!(Test-Path -LiteralPath $folder -PathType Container)) { continue }
    foreach ($file in Get-ChildItem -LiteralPath $folder -File) {
        if ($file.Name -notmatch $patterns[$relative]) { continue }
        if ($file.Attributes -band [IO.FileAttributes]::ReparsePoint) { continue }
        if ($file.DirectoryName -ne $folder) { throw $file.FullName }
        $file
    }
})
$files | Group-Object DirectoryName | Select-Object Name,Count
$bytes = ($files | Measure-Object Length -Sum).Sum
Write-Host ("Candidates {0} / {1:N2} MiB" -f $files.Count,($bytes/1MB))
if ($Apply) {
    foreach ($file in $files) {
        Remove-Item -LiteralPath $file.FullName -ErrorAction Stop
    }
}
