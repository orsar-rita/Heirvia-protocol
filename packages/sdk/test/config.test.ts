import { describe, it, expect } from 'vitest';
import { DEFAULT_NETWORK, getDefaultContractId, resolveHeirviaConfig } from '../src/config';
import { DEFAULT_CONTRACT_IDS } from '../src/LegacyHeirviaClient';

describe('getDefaultContractId', () => {
  it('returns the default contract id for each network', () => {
    expect(getDefaultContractId('testnet')).toBe(DEFAULT_CONTRACT_IDS.testnet);
    expect(getDefaultContractId('mainnet')).toBe(DEFAULT_CONTRACT_IDS.mainnet);
  });
});

describe('resolveHeirviaConfig', () => {
  it('defaults to testnet with its default contract id and RPC URL', () => {
    const config = resolveHeirviaConfig();
    expect(config.network).toBe(DEFAULT_NETWORK);
    expect(config.contractId).toBe(DEFAULT_CONTRACT_IDS.testnet);
    expect(config.rpcUrl).toBe('https://rpc-testnet.stellar.org');
  });

  it('resolves defaults for an explicit network', () => {
    const config = resolveHeirviaConfig({ network: 'mainnet' });
    expect(config.network).toBe('mainnet');
    expect(config.contractId).toBe(DEFAULT_CONTRACT_IDS.mainnet);
    expect(config.rpcUrl).toBe('https://rpc-mainnet.stellar.org');
  });

  it('honours explicit overrides for contractId and rpcUrl', () => {
    const config = resolveHeirviaConfig({
      network: 'mainnet',
      contractId: 'CCUSTOM',
      rpcUrl: 'https://custom.example.com',
    });
    expect(config.contractId).toBe('CCUSTOM');
    expect(config.rpcUrl).toBe('https://custom.example.com');
  });
});
