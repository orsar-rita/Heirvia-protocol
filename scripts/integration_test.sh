#!/usr/bin/env bash
# Run only against a fresh standalone ledger on loopback.
set -euo pipefail
cd "$(dirname "$0")/.."
just contracts-build sdk-build
work="$(mktemp -d)"
name="heirvia-integration-$$"
started=false
cleanup() {
  if "$started"; then docker rm -f "$name" >/dev/null; fi
  rm -rf "$work"
}
trap cleanup EXIT
docker run -d --rm --name "$name" -p 127.0.0.1::8000 stellar/quickstart:testing \
  --local --protocol-version 28 --enable rpc >/dev/null
started=true
port="$(docker port "$name" 8000/tcp | cut -d: -f2)"
base="http://127.0.0.1:$port"
network='Standalone Network ; February 2017'
cli=(stellar --config-dir "$work")
net=(--rpc-url "$base/rpc" --network-passphrase "$network")
for ((attempt=0; attempt<180; attempt++)); do
  if curl -fsS -X POST "$base/rpc" -H 'Content-Type: application/json' \
    -d '{"jsonrpc":"2.0","id":1,"method":"getHealth"}' 2>/dev/null | jq -e '.result.status=="healthy"' >/dev/null; then break; fi
  sleep 2
done
"${cli[@]}" keys generate owner
owner="$("${cli[@]}" keys address owner)"
curl -fsS "$base/friendbot?addr=$owner" >/dev/null
args=(--source-account owner "${net[@]}")
contract="$("${cli[@]}" contract deploy --wasm target/wasm32v1-none/release/heirvia_will.deploy.wasm "${args[@]}")"
token="$("${cli[@]}" contract asset deploy --asset native "${args[@]}")"
node packages/sdk/scripts/local-lifecycle.mjs "$work" "$base/rpc" "$contract" "$token"
