import type { ClientOptions } from '@stellar/stellar-sdk/contract';
import { HeirviaError } from './errors';
import { extractSignedEnvelopeXdr, type WalletAdapter } from './wallet';

/** Connect a selected wallet before creating a contract client. */
export async function walletOptions(wallet: WalletAdapter, networkPassphrase: string) {
  const publicKey = await wallet.getPublicKey();
  const signTransaction: NonNullable<ClientOptions['signTransaction']> = async (xdr, options) => {
    const network = await wallet.getNetwork?.();
    if ((network && network.networkPassphrase !== networkPassphrase) ||
        (options?.networkPassphrase && options.networkPassphrase !== networkPassphrase)) {
      throw new HeirviaError('The wallet and contract client must use the same network');
    }
    if ((options?.address && options.address !== publicKey) || await wallet.getPublicKey() !== publicKey) {
      throw new HeirviaError('The selected wallet account has changed');
    }
    return { signedTxXdr: extractSignedEnvelopeXdr(await wallet.signTransaction(xdr, { networkPassphrase })), signerAddress: publicKey };
  };
  return { publicKey, signTransaction };
}
