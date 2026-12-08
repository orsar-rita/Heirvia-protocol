import { Address, StrKey } from '@stellar/stellar-sdk';
import type { Client } from './generated/will';
import { HeirviaError } from './errors';

export type CreateWillInput = Parameters<Client['create_will']>[0];
type SingleAsset = Omit<CreateWillInput, 'tokens'> & { token: string; amount: bigint };
export type WillDeposit = CreateWillInput | SingleAsset;

export function normalizeWill(input: WillDeposit): CreateWillInput {
  const tokens = 'tokens' in input ? input.tokens : [[input.token, input.amount] as const];
  if (!tokens.length || tokens.length > 10 || new Set(tokens.map(([id]) => id)).size !== tokens.length) {
    throw new HeirviaError('Supply 1 to 10 distinct tokens');
  }
  for (const [id, amount] of tokens) {
    if (!StrKey.isValidContract(id) || typeof amount !== 'bigint' || amount <= 0n || amount > 10n ** 30n) {
      throw new HeirviaError('Each token requires a contract address and a positive bigint balance within the contract limit');
    }
  }
  for (const value of [input.checkin_period_days, input.grace_period_days, input.confirmation_delay_seconds]) {
    if (typeof value !== 'bigint' || value < 0n || value > 0xffffffffffffffffn) {
      throw new HeirviaError('Periods and confirmation delay must be unsigned 64-bit bigint values');
    }
  }
  if (input.grace_period_days < 1n || input.grace_period_days >= input.checkin_period_days ||
      input.checkin_period_days > 3650n) {
    throw new HeirviaError('Grace must be positive and shorter than the check-in period (maximum 3650 days)');
  }
  Address.fromString(input.owner);
  const guardians = new Set(input.guardians);
  if (guardians.size !== input.guardians.length || guardians.size > 3 || guardians.has(input.owner) ||
      !Number.isInteger(input.guardian_threshold) || input.guardian_threshold < 0 || input.guardian_threshold > 0xffffffff ||
      (guardians.size && (input.guardian_threshold < 1 || input.guardian_threshold > guardians.size))) {
    throw new HeirviaError('Invalid guardian list or quorum');
  }
  input.guardians.forEach(address => Address.fromString(address));
  if (input.keeper_bounty_bps != null && (!Number.isInteger(input.keeper_bounty_bps) ||
      input.keeper_bounty_bps < 0 || input.keeper_bounty_bps > 100)) {
    throw new HeirviaError('Keeper bounty must be between 0 and 100 basis points');
  }
  const beneficiaries = new Set(input.beneficiaries.map(({address}) => address));
  if (!beneficiaries.size || beneficiaries.size !== input.beneficiaries.length || beneficiaries.size > 10 || beneficiaries.has(input.owner)) {
    throw new HeirviaError('Supply 1 to 10 distinct beneficiaries other than the owner');
  }
  let basisPoints = 0;
  let fixed = 0n;
  for (const {address, allocation} of input.beneficiaries) {
    Address.fromString(address);
    if (allocation.tag === 'Percentage') {
      const [share] = allocation.values;
      if (!Number.isInteger(share) || share <= 0) throw new HeirviaError('Percentage shares must be positive integer basis points');
      basisPoints += share;
    } else {
      const [amount] = allocation.values;
      if (typeof amount !== 'bigint' || amount <= 0n) throw new HeirviaError('Fixed allocations must be positive bigint amounts');
      fixed += amount;
    }
  }
  if ((basisPoints && basisPoints !== 10000) || fixed > tokens[0]![1]) {
    throw new HeirviaError('Check the percentage total and fixed allocations against the primary token balance');
  }
  const {owner, beneficiaries: allocations, checkin_period_days, grace_period_days, guardians: voters,
    guardian_threshold, keeper_bounty_bps, confirmation_delay_seconds} = input;
  return {owner, tokens, beneficiaries: allocations, checkin_period_days, grace_period_days,
    guardians: voters, guardian_threshold, keeper_bounty_bps, confirmation_delay_seconds};
}
