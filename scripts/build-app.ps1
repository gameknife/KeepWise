$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
Push-Location $project
try {
    Write-Host '[1/3] Build frontend (React + Vite)'
    npm run build
    if ($LASTEXITCODE -ne 0) { throw 'KeepWise frontend build failed.' }

    Write-Host '[2/3] Build KeepWise release binary'
    cargo build --release --features custom-protocol --bin keepwise --manifest-path src-tauri/Cargo.toml --target-dir src-tauri/target
    if ($LASTEXITCODE -ne 0) { throw 'KeepWise Rust build failed.' }

    Write-Host '[3/3] Export portable KeepWise.exe'
    Copy-Item -LiteralPath src-tauri/target/release/keepwise.exe -Destination KeepWise.exe -Force
    Get-Item -LiteralPath KeepWise.exe | Select-Object FullName, Length
} finally {
    Pop-Location
}
