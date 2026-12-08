import { scValToNative, xdr } from '@stellar/stellar-sdk';
import { WillError } from './generated/will';

/** Decode a contract event as returned by Stellar RPC, preserving integer widths. */
export function decodeProtocolEvent(event: {topic: xdr.ScVal[]; value: xdr.ScVal}) {
  const [symbol, ...remaining] = event.topic;
  if (!symbol || symbol.switch().name !== 'scvSymbol') throw new TypeError('Expected an event symbol');
  return { name: symbol.sym().toString(), topics: remaining.map(value => scValToNative(value) as unknown),
    data: scValToNative(event.value) as unknown };
}

/** Resolve an on-chain contract error discriminant from diagnostics or an invocation result. */
export function contractErrorName(code: number): string | undefined {
  return Object.hasOwn(WillError, code) ? WillError[code as keyof typeof WillError].message : undefined;
}
