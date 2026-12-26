[CmdletBinding()]
param([switch]$Offline)
$ErrorActionPreference = 'Stop'
$previousCache = $env:TECTONIC_CACHE_DIR
$previousFonts = $env:FONTCONFIG_FILE
Push-Location -LiteralPath $PSScriptRoot
try {
    $runtime = Join-Path $HOME '.cache/codex-runtimes/codex-primary-runtime/selected-framework'
    $engine = (Get-Command tectonic.exe -ErrorAction SilentlyContinue).Source
    if (-not $engine -and (Test-Path -LiteralPath $runtime)) {
        $engine = Join-Path (Get-Content -LiteralPath $runtime -Raw).Trim() 'dependencies/native/tectonic/tectonic.exe'
    }
    if (-not $engine -or -not (Test-Path -LiteralPath $engine)) {
        throw 'Tectonic is unavailable. See ../REPORT_PLAN.md for the pdfLaTeX build.'
    }
    $build = Join-Path $PSScriptRoot 'build'
    $env:TECTONIC_CACHE_DIR = Join-Path $build 'tex-cache'
    $fonts = Join-Path $build 'font-cache'
    foreach ($path in @($fonts, $env:TECTONIC_CACHE_DIR)) {
        New-Item -ItemType Directory -Path $path -Force | Out-Null
    }
    $env:FONTCONFIG_FILE = Join-Path $build 'fonts.conf'
    $fontPath = [Security.SecurityElement]::Escape($fonts.Replace('\','/'))
    $winFonts = [Security.SecurityElement]::Escape((Join-Path $env:WINDIR 'Fonts').Replace('\','/'))
    $config = "<fontconfig><dir>$winFonts</dir><cachedir>$fontPath</cachedir></fontconfig>"
    [IO.File]::WriteAllText($env:FONTCONFIG_FILE,$config)
    $options = @('--keep-logs','--outdir','build')
    if ($Offline) { $options += '--only-cached' }
    & $engine @options 'Report.tex'
    if ($LASTEXITCODE -ne 0) { throw "Tectonic failed with exit code $LASTEXITCODE." }
    Copy-Item -LiteralPath 'build/Report.pdf' -Destination 'Report.pdf'
    Write-Output "Built $PSScriptRoot\Report.pdf"
} finally {
    $env:TECTONIC_CACHE_DIR = $previousCache
    $env:FONTCONFIG_FILE = $previousFonts
    Pop-Location
}
