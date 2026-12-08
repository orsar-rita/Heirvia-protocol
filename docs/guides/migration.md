# Migrating to Heirvia Protocol

This branch continues SoroWill contracts at `45cb8fc71163e227c8808640ec94a2f92dd907de`. The configured GitHub remote remains SoroWill/sorowill-contracts. The intended repository name is heirvia-protocol.

Cargo packages `will` and `beneficiary-whitelist` become `heirvia-will` and `heirvia-beneficiary-whitelist`. Update package selectors, Rust imports and paths to `heirvia_will.wasm` and `heirvia_beneficiary_whitelist.wasm` under the release target directory. The on-chain contract type names, storage keys, function names and event topics retain their existing spellings.

Historical specification snapshots, audits, copyright notices and GitHub source links retain the original project identity. Rebuilding a contract produces a new WASM hash. A local rebuild does not update a deployed instance.

Testnet deployment tooling accepts `HEIRVIA_DEPLOY_IDENTITY`, `HEIRVIA_NETWORK` and `HEIRVIA_RPC_URL`. The earlier unprefixed variables remain fallbacks. The script checks the reported contract version before recording the ID.
