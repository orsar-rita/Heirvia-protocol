import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { Keypair, Networks, TransactionBuilder } from '@stellar/stellar-sdk';
import { HeirviaClient } from '@heirvia/sdk';

const [dir, rpcUrl, contractId, token] = process.argv.slice(2);
assert.equal(new URL(rpcUrl).hostname, '127.0.0.1');
const signer = Keypair.fromSecret(execFileSync('stellar', ['--config-dir', dir, 'keys', 'secret', 'owner'], {encoding:'utf8'}).trim());
const owner = signer.publicKey();
const client = new HeirviaClient({
  contractId, publicKey: owner, rpcUrl, allowHttp: true, networkPassphrase: Networks.STANDALONE,
  signTransaction: async (envelope) => {
    const tx = TransactionBuilder.fromXDR(envelope, Networks.STANDALONE);
    tx.sign(signer);
    return {signedTxXdr: tx.toXDR(), signerAddress: owner};
  },
});
const created = await client.createWill({
  owner, token, amount: 1000n, checkin_period_days: 3n, grace_period_days: 1n,
  beneficiaries: [{address: Keypair.random().publicKey(), allocation: {tag:'Percentage', values:[10000]}}],
  guardians: [], guardian_threshold: 0, keeper_bounty_bps: undefined, confirmation_delay_seconds: 0n,
});
const will_id = (await created.signAndSend()).result;
assert.equal(typeof will_id, 'bigint');
const state = (await client.get_will({will_id})).result;
assert.equal(state.owner, owner);
assert.equal(new Map(state.balances).get(token), 1000n);
assert.equal(state.status.tag, 'Active');
await (await client.check_in({will_id, caller:owner})).signAndSend();
await (await client.cancel_will({will_id, owner})).signAndSend();
assert.equal((await client.get_will_status({will_id})).result.tag, 'Cancelled');
console.log('Verified signed creation, retrieval, check-in and cancellation on standalone RPC.');
