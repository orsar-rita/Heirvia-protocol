set shell := ["bash", "-eu", "-o", "pipefail", "-c"]

default:
    just --list

setup: sdk-install
    rustup target add wasm32v1-none

contracts-build:
    stellar contract build --locked
    python3 scripts/prepare-wasm.py target/wasm32v1-none/release/heirvia_will.wasm target/wasm32v1-none/release/heirvia_will.deploy.wasm

contracts-test:
    cargo test --workspace --locked

sdk-install:
    npm ci --prefix packages/sdk

sdk-build:
    npm run build --prefix packages/sdk

sdk-test: sdk-build
    npm test --prefix packages/sdk

sdk-typecheck:
    npm run typecheck --prefix packages/sdk

build: contracts-build sdk-build

test: contracts-test sdk-test

fmt:
    cargo fmt --all

fmt-check:
    cargo fmt --all -- --check

lint:
    cargo clippy --locked --workspace --all-targets -- -D warnings
    npm run lint --prefix packages/sdk

audit:
    cargo audit --file Cargo.lock --deny warnings

spec-generate: contracts-build
    python3 scripts/generate-bindings.py

spec-check: contracts-build
    python3 scripts/generate-bindings.py --check

integration-host: contracts-build sdk-build
    HEIRVIA_WILL_WASM="$PWD/target/wasm32v1-none/release/heirvia_will.deploy.wasm" cargo test --locked -p heirvia-will --test sdk_wasm -- --ignored

integration-test:
    bash scripts/integration_test.sh

verify: fmt-check lint sdk-typecheck test spec-check integration-host integration-test
    npm run check:exports --prefix packages/sdk
    npm run smoke-test --prefix packages/sdk

ci: verify
