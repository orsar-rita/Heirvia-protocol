# Contract and SDK interface inventory

The current will client exposes the compiled function names directly. `createWill` additionally accepts a single token and exact amount. Each method returns an assembled transaction whose `result` has the type shown below. Read methods use simulation. For writes, sign and send the transaction and inspect its confirmed result. Source revision and package migration details are in the [SDK guide](../../packages/sdk/MIGRATION.md).

The binding check rebuilds and compares the complete compiled schema for every row. The WASM host test exercises creation, retrieval, check-in, premature release and cancellation. Schema verification alone covers the other rows unless tested separately. Complex record fields, enum tags, integer widths and error discriminants appear in the [compiled will interface](../../spec/current/will.json). The contract enforces authorization independently of the transaction fee payer.

## Will

| Function and ordered arguments | Result | Authorization | Original SDK |
|---|---|---|---|
| `accept_guardian_role(will_id: u64, guardian: address)` | `void` | guardian | Missing dedicated wrapper. |
| `add_hashed_beneficiary(will_id: u64, owner: address, commitment: bytes, percentage: u32)` | `void` | owner | Missing dedicated wrapper. |
| `archive_will(will_id: u64)` | `void` | contract conditions | Missing dedicated wrapper. |
| `audit_protocol_stats()` | `ProtocolStatsAudit` | read | Missing dedicated wrapper. |
| `batch_check_in(will_ids: vec<u64>, owner: address)` | `void` | owner | Legacy batch helper operates client-side. |
| `batch_check_in_each(will_ids: vec<u64>, owner: address)` | `vec<u32>` | owner | Missing dedicated wrapper. |
| `batch_create_wills(owner: address, will_specs: vec<(vec<(address, i128)>, vec<Beneficiary>, u64, u64, vec<address>, u32)>)` | `vec<u64>` | owner | Legacy batch helper operates client-side. |
| `cancel_guardian_vote(will_id: u64, guardian: address)` | `void` | guardian | Missing dedicated wrapper. |
| `cancel_will(will_id: u64, owner: address)` | `void` | owner | Compatible call. Legacy refund projection is single-token. |
| `check_in(will_id: u64, caller: address)` | `void` | owner or delegate | Incompatible. Used owner instead of caller. |
| `clone_will(source_will_id: u64, owner: address, tokens: vec<(address, i128)>)` | `u64` | owner | Missing dedicated wrapper. |
| `close_will(will_id: u64, owner: address)` | `void` | owner | Missing dedicated wrapper. |
| `confirm_will(will_id: u64, owner: address)` | `void` | owner | Missing dedicated wrapper. |
| `create_will(owner: address, tokens: vec<(address, i128)>, beneficiaries: vec<Beneficiary>, checkin_period_days: u64, grace_period_days: u64, guardians: vec<address>, guardian_threshold: u32, keeper_bounty_bps: option<u32>, confirmation_delay_seconds: u64)` | `u64` | owner | Incompatible. Seven arguments and flat percentage records. |
| `emergency_checkin(will_id: u64, owner: address)` | `void` | owner | Owner call compatible. Guardian signature extensions unsupported. |
| `get_contract_version()` | `u32` | read | Missing dedicated wrapper. |
| `get_emergency_actions(scope: ActionLogScope, after: option<u64>, limit: u32)` | `vec<EmergencyActionRecord>` | read | Missing dedicated wrapper. |
| `get_guardian_vote_expiry(will_id: u64)` | `u64` | read | Missing dedicated wrapper. |
| `get_guardian_vote_status(will_id: u64, guardian: address)` | `option<GuardianVoteRecord>` | read | Legacy helper inferred votes locally. |
| `get_owner_stats(owner: address)` | `OwnerStats` | read | Missing dedicated wrapper. |
| `get_owner_status_page(owner: address, status: WillStatus, cursor: option<u64>, limit: u32)` | `WillPage` | read | Missing dedicated wrapper. |
| `get_protocol_stats()` | `ProtocolStats` | read | Missing dedicated wrapper. |
| `get_time_until_deadline(will_id: u64)` | `option<i64>` | read | Missing dedicated wrapper. |
| `get_triggered_wills(cursor: option<u64>, limit: u32)` | `vec<u64>` | read | Missing dedicated wrapper. |
| `get_will(will_id: u64)` | `Will` | read | Incompatible result. Legacy mapping loses allocation and guardian structure. |
| `get_will_history(will_id: u64)` | `vec<WillStatusTransition>` | read | Missing dedicated wrapper. |
| `get_will_history_page(will_id: u64, cursor: option<u32>, limit: u32)` | `vec<WillStatusTransition>` | read | Missing dedicated wrapper. |
| `get_will_status(will_id: u64)` | `WillStatus` | read | Legacy helper derived status via get_will. |
| `get_wills(ids: vec<u64>)` | `vec<Will>` | read | Incompatible. Used will_ids instead of ids. |
| `get_wills_by_beneficiary(beneficiary: address, cursor: option<u64>, limit: u32)` | `vec<Will>` | read | Incompatible. Missing pagination arguments. |
| `get_wills_by_owner(owner: address, cursor: option<u64>, limit: u32)` | `vec<Will>` | read | Incompatible. Missing pagination arguments. |
| `get_wills_by_owner_and_status(owner: address, status: WillStatus, cursor: option<u64>, limit: u32)` | `vec<Will>` | read | Missing dedicated wrapper. |
| `guardian_cancel_trigger(will_id: u64, guardian: address)` | `void` | guardian | Missing dedicated wrapper. |
| `guardian_trigger(will_id: u64, guardian: address, reason: GuardianVoteReason)` | `void` | guardian | Incompatible. Missing vote reason. |
| `merge_wills(owner: address, will_id_a: u64, will_id_b: u64)` | `void` | owner | Missing dedicated wrapper. |
| `migrate_will(will_id: u64, owner: address)` | `void` | owner | Incompatible. Schema migration has no new_owner argument. |
| `reject_guardian_role(will_id: u64, guardian: address)` | `void` | guardian | Missing dedicated wrapper. |
| `release_inheritance(will_id: u64, caller: option<address>)` | `void` | optional caller for bounty | Incompatible. Missing optional caller slot and imposed an owner check. |
| `renounce_beneficiary(will_id: u64, beneficiary: address)` | `void` | beneficiary | Missing dedicated wrapper. |
| `repair_protocol_stats()` | `ProtocolStats` | contract conditions | Missing dedicated wrapper. |
| `retry_failed_payout(will_id: u64, token: address, recipient: address)` | `void` | contract conditions | Missing dedicated wrapper. |
| `reveal_and_claim(will_id: u64, claimant: address, preimage: bytes)` | `void` | claimant | Missing dedicated wrapper. |
| `set_delegate(will_id: u64, owner: address, delegate: option<address>)` | `void` | owner | Missing dedicated wrapper. |
| `set_guardian_cooldown(will_id: u64, owner: address, days: u64)` | `void` | owner | Missing dedicated wrapper. |
| `set_guardian_vote_expiry(will_id: u64, owner: address, days: option<u64>)` | `void` | owner | Missing dedicated wrapper. |
| `split_will(will_id: u64, owner: address, beneficiaries_to_split: vec<Beneficiary>, tokens: vec<(address, i128)>)` | `u64` | owner | Missing dedicated wrapper. |
| `top_up(will_id: u64, owner: address, token: address, amount: i128)` | `void` | owner | Incompatible. Missing token address. |
| `trigger_will(will_id: u64, caller: option<address>)` | `void` | optional caller for bounty | Incompatible. Missing optional caller slot. |
| `update_beneficiaries(will_id: u64, owner: address, beneficiaries: vec<Beneficiary>)` | `void` | owner | Incompatible. Flat basis_points field. |
| `update_guardians(will_id: u64, owner: address, guardians: vec<address>)` | `void` | owner | Missing dedicated wrapper. |
| `update_guardians_weighted(will_id: u64, owner: address, guardians: vec<GuardianSpec>, guardian_threshold: option<u32>)` | `void` | owner | Missing dedicated wrapper. |
| `update_periods(will_id: u64, owner: address, checkin_period_days: option<u64>, grace_period_days: option<u64>)` | `void` | owner | Missing dedicated wrapper. |
| `update_will_settings(will_id: u64, owner: address, beneficiaries: option<vec<Beneficiary>>, guardians: option<vec<address>>, checkin_period_days: option<u64>, grace_period_days: option<u64>)` | `void` | owner | Missing dedicated wrapper. |

## Beneficiary Whitelist

| Function and ordered arguments | Result | Authorization | Original SDK |
|---|---|---|---|
| `__constructor(admin: address)` | `void` | admin (deploy-time only) | Missing dedicated wrapper. |
| `add(beneficiary: address)` | `bool` | stored admin | Missing dedicated wrapper. |
| `contains(beneficiary: address)` | `bool` | read | Missing dedicated wrapper. |
| `remove(beneficiary: address)` | `bool` | stored admin | Missing dedicated wrapper. |

## Legacy-only operations

The current will contract exposes no suspend, resume, generic claim or owner-transfer entrypoint. Direct beneficiary distribution uses release or a guardian quorum. Committed beneficiaries use reveal_and_claim with a preimage. The whitelist is a separate contract with its own admin. The will contract does not automatically query it.

See the [will events](../../contracts/will/src/events.rs) for topic and payload ordering, including dynamically published events outside the compiled spec. The SDK event decoder preserves integer values and exposes raw topic and payload structure. The whitelist event schema is in its [compiled interface](../../spec/current/beneficiary_whitelist.json).
