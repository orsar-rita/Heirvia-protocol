# Migrating the TypeScript client

The implementation originated in SoroWill/sorowill-sdk at commit `172fe185f0579e1b50b6413bf63f22905f1753e4`. Replace `@sorowill/sdk` imports with `@heirvia/sdk` after installing a locally packed copy. The current client is `HeirviaClient`. The SDK preserves the upstream MIT notice and historical [release notes](CHANGELOG.md).

Pass a verified contract address, network passphrase and RPC URL explicitly. The repository records no testnet address or mainnet deployment. For old client configuration, change the environment prefix from `SOROWILL_` to `HEIRVIA_`. A historical address cannot establish ABI compatibility.

Current methods return Stellar assembled transactions. Use `.result` for reads and `(await tx.signAndSend()).result` for confirmed writes. The owner, guardian threshold, confirmation delay and bounty choice must be explicit at creation. Use exact bigint token base units, whole basis points for percentage shares, and bigint days for periods. A single deposit can use `token` and `amount`. Multi-token creation takes ordered pairs. Fixed allocations apply to the primary token.

The earlier convenience client remains available as `LegacyHeirviaClient` from `@heirvia/sdk/legacy` for integrations with a separately verified older contract. This subpath also carries the original caching, request management, batching, multisig and fee-bump utilities. Legacy React read hooks follow that older model. Use `useProtocolWill` for the current contract. Previously documented virtual operations such as suspending a will and transferring ownership have no current contract equivalent.

[Current SDK usage](README.md) · [Original SDK migration history](LEGACY-MIGRATION.md)
