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
docker run -d --rm --name "$name" -p 127.0.0.1::8000 stellar/quickstart@sha256:9db8f6d1632695a2563e97066b3bd61c3a93d3fd3c1900c21f32912a29f81f44 \
  --local --protocol-version 29 --enable rpc >/dev/null
started=true
port="$(docker port "$name" 8000/tcp | cut -d: -f2)"
base="http://127.0.0.1:$port"
network='Standalone Network ; February 2017'
cli=(stellar --config-dir "$work")
net=(--rpc-url "$base/rpc" --network-passphrase "$network")
ready=false
for ((attempt=0; attempt<180; attempt++)); do
  if curl -fsS -X POST "$base/rpc" -H 'Content-Type: application/json' \
    -d '{"jsonrpc":"2.0","id":1,"method":"getHealth"}' 2>/dev/null | jq -e '.result.status=="healthy"' >/dev/null; then ready=true; break; fi
  sleep 2
done
if ! "$ready"; then
  docker logs --tail 60 "$name" >&2
  echo "Standalone RPC did not become healthy" >&2
  exit 1
fi
"${cli[@]}" keys generate owner
owner="$("${cli[@]}" keys address owner)"
# Friendbot starts after RPC health and the standalone protocol upgrades.
curl --retry 45 --retry-delay 2 --retry-max-time 120 -fsS "$base/friendbot?addr=$owner" >/dev/null
args=(--source-account owner "${net[@]}")
contract="$("${cli[@]}" contract deploy --wasm target/wasm32v1-none/release/heirvia_will.deploy.wasm "${args[@]}")"
token="$("${cli[@]}" contract asset deploy --asset native "${args[@]}")"
node packages/sdk/scripts/local-lifecycle.mjs "$work" "$base/rpc" "$contract" "$token"
