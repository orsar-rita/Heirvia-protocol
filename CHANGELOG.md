# Changelog

All notable changes to the Will contract are documented here.

## Unreleased

- Consolidate the Rust contracts and TypeScript SDK under Heirvia Protocol.
- Generate current will and whitelist client interfaces from compiled contracts.
- Add deployable compact WASM artifacts and SDK integration checks.

## [1] - Contract versioning

- Added `VERSION` constant to the Will contract.
- Added `get_contract_version` read-only query entrypoint.
- Added `get_contract_version_symbol` for human-readable version display.
- Version is now explicit and queryable so multiple deployed versions can be distinguished.
