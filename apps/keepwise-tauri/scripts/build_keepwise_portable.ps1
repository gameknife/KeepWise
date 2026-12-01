$ErrorActionPreference = 'Stop'
$appDir = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $appDir 'dist-portable'
Push-Location $appDir
try {
    Write-Host '[1/3] Build frontend (Vite + TypeScript)'
    npm run build
    if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }

    Write-Host '[2/3] Build Windows single-file portable KeepWise.exe'
    cargo build --release --features tauri/custom-protocol --manifest-path src-tauri/Cargo.toml --bin appskeepwise-tauri
    if ($LASTEXITCODE -ne 0) { throw 'Rust release build failed.' }

    Write-Host '[3/3] Export portable KeepWise.exe'
    New-Item -ItemType Directory -Force -Path $outDir | Out-Null
    Copy-Item -LiteralPath 'src-tauri/target/release/appskeepwise-tauri.exe' -Destination (Join-Path $outDir 'KeepWise.exe') -Force
    Get-Item -LiteralPath (Join-Path $outDir 'KeepWise.exe') | Select-Object FullName, Length
} finally {
    Pop-Location
}
