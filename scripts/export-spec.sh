#!/usr/bin/env bash
# Historical spec/will-v*.json snapshots are immutable. Export both current ABIs.
set -euo pipefail
cd "$(dirname "$0")/.."
case "${1:-}" in ''|--check) ;; *) exit 2 ;; esac
stellar contract build --locked
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p spec/current
for component in will beneficiary_whitelist; do
  stellar contract info interface --wasm "target/wasm32v1-none/release/heirvia_$component.wasm" --output json |
    jq -S . > "$work/$component.json"
  if [[ "${1:-}" == --check ]]; then
    diff -u "spec/current/$component.json" "$work/$component.json"
  else
    cp "$work/$component.json" "spec/current/$component.json"
  fi
done
python3 scripts/generate-bindings.py "$@"
