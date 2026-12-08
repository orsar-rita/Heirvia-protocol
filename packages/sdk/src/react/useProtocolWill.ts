import { useEffect, useState } from 'react';
import type { HeirviaClient } from '../HeirviaClient';
import type { Will } from '../generated/will';

type ReadState = { loading: true } | { loading: false; will: Will } | { loading: false; error: Error };

/** Read a will from the current contract using the client's configured RPC. */
export function useProtocolWill(client: HeirviaClient, id: bigint): ReadState {
  const [state, setState] = useState<ReadState>({ loading: true });
  useEffect(() => {
    let active = true;
    setState({ loading: true });
    void client.get_will({ will_id: id }).then(tx => {
      if (active) setState({ loading: false, will: tx.result });
    }).catch((error: unknown) => {
      if (active) setState({ loading: false, error: error instanceof Error ? error : new Error(String(error)) });
    });
    return () => { active = false; };
  }, [client, id]);
  return state;
}
