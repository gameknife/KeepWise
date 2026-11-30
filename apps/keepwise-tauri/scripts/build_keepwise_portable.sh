#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
APP_DIR="$ROOT_DIR/apps/keepwise-tauri"
OUT_DIR="$APP_DIR/dist-portable"

rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"

cd "$APP_DIR"
echo "[1/3] Build frontend"
npm run build

OS_NAME="$(uname -s)"
case "$OS_NAME" in
  Darwin)
    echo "[2/3] Build macOS portable single-app bundle (no DMG installer)"
    npx tauri build --bundles app -- --bin appskeepwise-tauri
    APP_BUNDLE="$APP_DIR/src-tauri/target/release/bundle/macos/KeepWise.app"
    if [[ ! -d "$APP_BUNDLE" ]]; then
      echo "ERROR: Expected macOS bundle not found at $APP_BUNDLE" >&2
      exit 1
    fi
    echo "[3/3] Export portable KeepWise.app -> $OUT_DIR/KeepWise.app"
    cp -R "$APP_BUNDLE" "$OUT_DIR/KeepWise.app"
    rm -f "$OUT_DIR/KeepWise.app/Contents/MacOS/kw_baseline_diff"
    echo "Portable build ready: $OUT_DIR/KeepWise.app"
    echo "Tip: Put a keepwise.db next to KeepWise.app to run in sidecar portable mode."
    ;;
  MINGW*|MSYS*|CYGWIN*)
    echo "[2/3] Build Windows single-file portable executable (no installer)"
    npx tauri build --no-bundle -- --bin appskeepwise-tauri
    EXE_PATH="$APP_DIR/src-tauri/target/release/appskeepwise-tauri.exe"
    if [[ ! -f "$EXE_PATH" ]]; then
      echo "ERROR: Expected Windows executable not found at $EXE_PATH" >&2
      exit 1
    fi
    echo "[3/3] Export portable KeepWise.exe -> $OUT_DIR/KeepWise.exe"
    cp "$EXE_PATH" "$OUT_DIR/KeepWise.exe"
    echo "Portable build ready: $OUT_DIR/KeepWise.exe"
    echo "Tip: Put keepwise.db next to KeepWise.exe for portable mode; WebView2 cache stays in %TEMP%."
    ;;
  *)
    echo "[2/3] Build Linux single-file portable binary"
    npx tauri build --no-bundle -- --bin appskeepwise-tauri
    BIN_PATH="$APP_DIR/src-tauri/target/release/appskeepwise-tauri"
    cp "$BIN_PATH" "$OUT_DIR/keepwise"
    chmod +x "$OUT_DIR/keepwise"
    echo "Portable build ready: $OUT_DIR/keepwise"
    ;;
esac
