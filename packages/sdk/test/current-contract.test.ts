import { Keypair, StrKey, xdr } from '@stellar/stellar-sdk';
import { describe, expect, it } from 'vitest';
import { normalizeWill } from '../src/createWill';
import { HeirviaClient, contractErrorName, decodeProtocolEvent } from '../src/protocol';

const token = StrKey.encodeContract(Buffer.alloc(32, 3));
const owner = Keypair.random().publicKey();
const terms = { owner, token, amount: 9007199254740993n, checkin_period_days: 4n, grace_period_days: 1n,
  beneficiaries: [{address: Keypair.random().publicKey(), allocation: {tag: 'Percentage' as const, values: [10000] as const}}],
  guardians: [], guardian_threshold: 0, keeper_bounty_bps: undefined, confirmation_delay_seconds: 2n };
describe('compiled contract interface', () => {
  it('encodes a single token exactly as its one-element multi-token equivalent', () => {
    const {spec} = new HeirviaClient({contractId: token, rpcUrl: 'http://localhost:8000/rpc', networkPassphrase:'local', allowHttp:true});
    const args = normalizeWill(terms);
    expect(args.tokens).toEqual([[token, terms.amount]]);
    expect(spec.funcArgsToScVals('create_will', args)).toHaveLength(9);
    expect(spec.funcArgsToScVals('create_will', normalizeWill(args))).toEqual(spec.funcArgsToScVals('create_will', args));
  });
  it('rejects invalid periods and percentage units before simulation', () => {
    expect(() => normalizeWill({...terms, grace_period_days:4n})).toThrow(/shorter/);
    expect(() => normalizeWill({...terms, beneficiaries: [{address: terms.beneficiaries[0]!.address,
      allocation:{tag:'Percentage',values:[100]}}]})).toThrow(/percentage total/);
  });
  it('resolves contract errors and decodes a cancellation event with exact id', () => {
    expect(contractErrorName(1)).toBe('WillNotFound');
    expect(contractErrorName(999999)).toBeUndefined();
    const id = 9007199254740993n;
    const event = decodeProtocolEvent({topic:[xdr.ScVal.scvSymbol('cancelled'), xdr.ScVal.scvU64(xdr.Uint64.fromString(String(id)))],
      value:xdr.ScVal.scvVoid()});
    expect(event.topics).toEqual([id]);
  });
});
