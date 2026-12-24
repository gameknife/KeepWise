#!/usr/bin/env bash
# Build KeepWise.app (macOS) or the plain binary (Linux) for this machine.
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ "$(uname)" == Darwin ]]; then
  npx tauri build --bundles app
  ls -d src-tauri/target/release/bundle/macos/*.app
else
  npx tauri build --no-bundle -- --bin keepwise
  ls src-tauri/target/release/keepwise
fi
