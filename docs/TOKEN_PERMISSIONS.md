# Token permission requirements

This document covers what an owner must have in place before the contract can
take their tokens (#713).

## How the contract pulls funds

Every owner-funded entry point (`create_will`, `batch_create_wills`,
`clone_will`, `top_up`) moves tokens with:

```
token.transfer(owner, contract_address, amount)
```

This call is authorized by the owner's own signature (`owner.require_auth()`),
which the entry point already requires. **No SEP-41 allowance (`approve`) is
needed** for these entry points. The contract never calls `transfer_from`.

## What is validated before a transfer

Before each owner-funded transfer the contract checks that the owner's balance
of that token is at least the amount being pulled. If it is not, the call
fails with:

- Error code `33`, `WillError::InsufficientBalance`.

Nothing is written. Because Soroban discards all storage writes from a failed
invocation, a multi-token `create_will` is all-or-nothing.

## Requirements checklist

| Requirement | Who | Checked by the contract |
| --- | --- | --- |
| Signs the transaction (`require_auth`) | Owner | Yes, by the auth framework |
| Holds at least `amount` of each token | Owner | Yes, before each transfer (`InsufficientBalance`) |
| Token implements SEP-41 | Token contract | Yes, `decimals()` probe in `create_will` (`InvalidToken`) |
| Amount is positive | Caller | Yes (`ZeroAmount`) |

Payouts (`release_inheritance`, `retry_failed_payout`, `reveal_and_claim`) move
tokens **out of** the contract and need no owner allowance.

## Zero-decimal and custom-precision tokens

`create_will` invokes `decimals()` solely as a read-only probe to reject addresses that do not implement SEP-41 (`WillError::InvalidToken`). The returned decimal count is discarded and `0` is accepted like any other value. All deposits, percentage shares, fixed allocations, and keeper bounties operate directly on integer base units (`i128`), leaving human-readable decimal formatting to client applications.

## Not checked up front

The pre-transfer balance check does not prevent a token-level freeze, clawback, missing trustline, or authorization flag on a beneficiary account from blocking an outbound payout. Soroban provides no host primitive to verify off-chain account funding or trustline readiness at will creation time. During `release_inheritance`, failed recipient transfers are isolated and recorded so remaining beneficiaries are still paid; once the recipient resolves the token authorization or trustline state, anyone can invoke `retry_failed_payout` for that `(will_id, token, recipient)` tuple.
