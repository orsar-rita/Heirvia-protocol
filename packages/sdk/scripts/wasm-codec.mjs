// Invoked by the Rust host test with addresses allocated by its isolated Env.
import assert from 'node:assert/strict';
import { xdr } from '@stellar/stellar-sdk';
import { HeirviaClient } from '@heirvia/sdk';

const [method, contractId, owner, beneficiary, first, second, result] = process.argv.slice(2);
const client = new HeirviaClient({ contractId, networkPassphrase: 'Standalone Network ; February 2017',
  rpcUrl: 'http://127.0.0.1:8000/rpc', allowHttp: true });
const amount = 9007199254740993n;
const inputs = {
  create_will: {owner, tokens: [[first, amount], [second, 111n]], beneficiaries: [
    {address: beneficiary, allocation: {tag: 'Percentage', values: [10000]}}],
    checkin_period_days: 3n, grace_period_days: 1n, guardians: [], guardian_threshold: 0,
    keeper_bounty_bps: undefined, confirmation_delay_seconds: 0n},
  get_will: {will_id: 1n}, check_in: {will_id: 1n, caller: owner},
  release_inheritance: {will_id: 1n, caller: undefined}, cancel_will: {will_id: 1n, owner},
};
if (result) {
  const native = client.spec.funcResToNative(method, xdr.ScVal.fromXDR(result, 'hex'));
  if (method === 'create_will') assert.equal(native, 1n);
  if (method === 'get_will') {
    assert.equal(native.owner, owner);
    assert.equal(new Map(native.balances).get(first), amount);
    assert.equal(new Map(native.balances).get(second), 111n);
    assert.equal(native.beneficiaries[0].allocation.tag, 'Percentage');
  }
} else {
  assert.ok(Object.hasOwn(inputs, method));
  for (const arg of client.spec.funcArgsToScVals(method, inputs[method])) console.log(arg.toXDR('hex'));
}
