<img src="docs/logo.svg" width="56" height="56" alt="Heirvia" />

# Heirvia Protocol

Heirvia is a decentralized inheritance protocol built on Stellar Soroban. A will holds one or more SEP-41 tokens, records beneficiary allocations and gives its owner a check-in period. After a missed deadline, a submitted transaction triggers the will. A separate release transaction distributes eligible balances once the grace period expires.

The Rust workspace contains the [will contract](contracts/will/src/lib.rs) and an independent [beneficiary whitelist](contracts/beneficiary-whitelist/README.md). See the [status transitions](docs/STATUS_TRANSITIONS.md), [security policy](SECURITY.md) and [contributor guide](CONTRIBUTING.md).

## Development

Use Rust, the wasm32v1-none target and Stellar CLI 28. Run the following commands at the repository root.

```sh
rustup target add wasm32v1-none
stellar contract build --locked
cargo test --workspace --locked
```

The [testnet manifest](deployments/testnet.json) contains no deployment address. Use an explicitly configured contract instance for development.

## License

[MIT](LICENSE). See the [change history](CHANGELOG.md) for previous releases.
