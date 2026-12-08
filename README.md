<img src="docs/logo.svg" width="56" height="56" alt="Heirvia" />

# Heirvia Protocol

Heirvia is a decentralized inheritance protocol built on Stellar Soroban. An owner deposits Stellar assets into a will, names beneficiaries and sets a check-in schedule. The contract holds the assets and enforces the conditions for recovering or distributing them. A wallet signs every transaction that changes ledger state.

## How succession works

1. Create a will with one or more distinct SEP-41 tokens. Specify exact amounts in token base units. Beneficiaries can receive fixed amounts of the primary asset or percentage shares in basis points.
2. Check in as the owner or an authorized delegate. An optional confirmation delay requires the owner to activate the will first.
3. After a missed deadline, a caller submits a trigger transaction. The owner can recover during the grace period. After grace expires, a caller submits a release transaction to distribute eligible balances. Time passing alone moves no funds.
4. Accepted guardians can vote under the will's quorum and cooldown rules. Separate entrypoints handle guardian consent, weighted votes, beneficiary updates, failed payout retries and claims backed by a secret commitment.

```mermaid
stateDiagram-v2
    [*] --> Active: create without delay
    [*] --> PendingConfirmation: create with delay
    PendingConfirmation --> Active: owner confirms
    Active --> Active: owner or delegate checks in
    Active --> Triggered: caller triggers after deadline
    Triggered --> Active: emergency check-in or guardian cancel quorum
    Triggered --> Released: release after grace
    Active --> Released: guardian release quorum
    PendingConfirmation --> Cancelled: owner cancels
    Active --> Cancelled: owner cancels
    Released --> Settled: owner closes
    Released --> [*]: archive record
    Cancelled --> [*]: archive record
```

## Architecture

```mermaid
flowchart LR
    App[Application] --> SDK[HeirviaClient]
    SDK <--> Wallet[Wallet adapter]
    SDK --> RPC[Stellar RPC]
    RPC --> Will[Will contract]
    Will --> Tokens[SEP-41 token contracts]
    App --> WC[WhitelistClient]
    WC --> RPC
    RPC --> List[Independent whitelist contract]
```

The will contract owns the succession state and invokes token transfers. The separate whitelist contract maintains admin-controlled membership. Applications decide how they use that list.

```mermaid
flowchart LR
    Rust[Rust entrypoints and types] --> Wasm[Release WASM]
    Wasm --> Spec[Embedded contract specification]
    Spec --> Bindings[Generated TypeScript methods and XDR codecs]
    Bindings --> SDK[Packaged SDK]
```

```mermaid
sequenceDiagram
    participant App
    participant SDK
    participant RPC as Stellar RPC
    participant Wallet
    App->>SDK: createWill with explicit terms
    SDK->>RPC: simulate invocation
    RPC-->>SDK: cost, authorization and simulated result
    App->>SDK: signAndSend
    SDK->>Wallet: request signature
    SDK->>RPC: submit signed transaction and await inclusion
    RPC-->>App: confirmed result via SDK
```

## Repository

| Path | Responsibility |
|---|---|
| [contracts](contracts) | Will and beneficiary-whitelist Rust crates |
| [packages/sdk](packages/sdk) | Current clients, wallet adapters, React bindings and legacy utilities |
| [spec](spec) | Historical and current interfaces |
| [deployments](deployments) | Network records |
| [contracts/will/tests](contracts/will/tests) | Contract stress tests, WASM and integration entrypoints |
| [scripts](scripts) | Artifact preparation, network testing and testnet deployment tooling |
| [fuzz](fuzz) | Standalone Rust fuzz targets |
| [docs](docs) | Architecture, protocol behavior and engineering records |

## Quick start

Install stable Rust, Stellar CLI 28.0.0, Node 24, just, jq and Python 3. Running a standalone ledger also requires a Docker-compatible daemon.

```sh
just setup
just build
just test
just integration-host
```

| Command | Checks or outputs |
|---|---|
| `just contracts-test` | Rust behavior, authorization, timing and accounting |
| `just sdk-typecheck`, `just sdk-test` | Strict TypeScript and Vitest |
| `just fmt-check`, `just lint` | Rust formatting, Clippy and ESLint |
| `just spec-check` | Both compiled specifications and SDK bindings |
| `just integration-host` | SDK XDR, actual WASM, native test-host authorization and balances |
| `just integration-test` | Local RPC, disposable identity, signed SDK lifecycle |
| `just verify` | Combined validation and consumer package checks |

## Deployment and security

The [testnet manifest](deployments/testnet.json) has no recorded contract ID. Supply a verified address for the network you use. The deployment artifact keeps executable code and contract types while omitting embedded documentation to fit host size limits. The SDK ships the full interface. Source-level checks and integration tests do not establish the state of an external deployment.

See [private vulnerability reporting](SECURITY.md), [security review records](docs/SECURITY-REVIEW.md) and [token permissions](docs/TOKEN_PERMISSIONS.md).

## Developer references

- [SDK quick start and wallet integration](packages/sdk/README.md)
- [Contract and SDK compatibility inventory](docs/architecture/contract-sdk-integration.md)
- [Contract status transitions](docs/STATUS_TRANSITIONS.md)
- [Project migration](docs/guides/migration.md) and [SDK migration](packages/sdk/MIGRATION.md)
- [Contributing](CONTRIBUTING.md), [changelog](CHANGELOG.md) and [MIT license](LICENSE)
