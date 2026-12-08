# Heirvia Protocol SDK

Build locally with Node 24 and `npm ci && npm run build` in this directory. Run `npm pack` to create a tarball for a consumer project. The package includes both contract specifications. Consumers supply a contract ID, RPC URL and matching network passphrase.

## Create, sign and read

The following function accepts an already connected wallet, addresses from the intended network, and a deposit amount in token base units. Creation returns an assembled transaction. Signing submits it to the configured network.

```ts
import { HeirviaClient, walletOptions, type WalletAdapter } from '@heirvia/sdk';

export async function create(wallet: WalletAdapter, rpcUrl: string, networkPassphrase: string,
  contractId: string, token: string, amount: bigint, beneficiary: string) {
  const signing = await walletOptions(wallet, networkPassphrase);
  const client = new HeirviaClient({ contractId, rpcUrl, networkPassphrase, ...signing });
  const tx = await client.createWill({
    owner: signing.publicKey, token, amount,
    beneficiaries: [{ address: beneficiary, allocation: { tag: 'Percentage', values: [10000] } }],
    checkin_period_days: 90n, grace_period_days: 7n, guardians: [],
    guardian_threshold: 0, keeper_bounty_bps: undefined, confirmation_delay_seconds: 0n,
  });
  const will_id = (await tx.signAndSend()).result;
  return (await client.get_will({ will_id })).result;
}
```

Use `tokens: [[first, amount], [second, otherAmount]]` in place of the single asset fields for a multi-token will. An allocation may also be `{ tag: 'FixedAmount', values: [amount] }`. The returned balances are address–bigint pairs.

## Other operations

`HeirviaClient` exposes each current will entrypoint under its on-chain name. `WhitelistClient` exposes add, remove and contains against a separately configured address. Local HTTP RPC requires `allowHttp: true`. For adapters, pass a connected Freighter or WalletConnect adapter to `walletOptions`. Catch errors around simulation and submission separately. Input validation throws `HeirviaError`. Use `contractErrorName(code)` for numeric contract errors, and `decodeProtocolEvent` for Stellar RPC contract event records.

React applications can import `useProtocolWill(client, id)` from `@heirvia/sdk/react` to track loading, errors and the decoded current record. Keep the client instance stable between renders.

## Development

Use `npm run typecheck`, `npm run lint`, `npm run build`, `npm test`, `npm run check:exports` and `npm run smoke-test`. Build before testing because the packaging tests inspect the generated bundles. Run `npm run docs:api` for TypeDoc.

[Migration guide](MIGRATION.md) · [Contract operation inventory](../../docs/architecture/contract-sdk-integration.md)
