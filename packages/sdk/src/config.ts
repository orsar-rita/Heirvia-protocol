import { DEFAULT_CONTRACT_IDS } from './LegacyHeirviaClient';
import type { HeirviaNetwork } from './LegacyHeirviaClient';

export type HeirviaConfigInput = {
  network?: HeirviaNetwork;
  contractId?: string;
  rpcUrl?: string;
};

export type HeirviaConfig = Required<HeirviaConfigInput>;

export const DEFAULT_NETWORK: HeirviaNetwork = 'testnet';

export function getDefaultContractId(network: HeirviaNetwork): string {
  return DEFAULT_CONTRACT_IDS[network];
}

export function resolveHeirviaConfig(input: HeirviaConfigInput = {}): HeirviaConfig {
  const network = input.network ?? DEFAULT_NETWORK;
  return {
    network,
    contractId: input.contractId ?? getDefaultContractId(network),
    rpcUrl: input.rpcUrl ?? `https://rpc-${network}.stellar.org`,
  };
}
