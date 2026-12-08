import { StrKey } from '@stellar/stellar-sdk';
import type { ClientOptions } from '@stellar/stellar-sdk/contract';
import { Client } from './generated/will';
import { HeirviaError } from './errors';

import { normalizeWill, type WillDeposit } from './createWill';

/** Current contract client. Each call returns a simulated transaction. */
export class HeirviaClient extends Client {
  constructor(options: ClientOptions) {
    if (!StrKey.isValidContract(options.contractId)) {
      throw new HeirviaError('A valid will contract address is required');
    }
    super(options);
  }

  createWill(input: WillDeposit, options?: Parameters<Client['create_will']>[1]) {
    return this.create_will(normalizeWill(input), options);
  }
}
