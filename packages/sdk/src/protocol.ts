export { HeirviaClient } from './HeirviaClient';
export type { CreateWillInput } from './HeirviaClient';
export { Client as WhitelistClient } from './generated/beneficiary_whitelist';
export { WillError, GuardianConsent, GuardianVoteReason } from './generated/will';
export type { Will, Allocation, Beneficiary, Guardian, WillStatus } from './generated/will';
export { HeirviaError } from './errors';
export * from './adapters';
export { FreighterWalletAdapter, WalletConnectWalletAdapter, MultisigWalletAdapter } from './wallet';
export type { WalletAdapter } from './wallet';
