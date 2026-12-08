// Generated from compiled WASM by scripts/generate-bindings.py.
import { Client as ContractClient, Spec } from "@stellar/stellar-sdk/contract";
import type { ClientOptions, AssembledTransaction, MethodOptions } from "@stellar/stellar-sdk/contract";

export interface Methods {
  add: ({beneficiary}: {beneficiary: string}, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>
  remove: ({beneficiary}: {beneficiary: string}, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>
  contains: ({beneficiary}: {beneficiary: string}, options?: MethodOptions) => Promise<AssembledTransaction<boolean>>
}

export const entries = [
  "AAAABQAAAAAAAAAAAAAAEU1lbWJlcnNoaXBDaGFuZ2VkAAAAAAAAAQAAABJtZW1iZXJzaGlwX2NoYW5nZWQAAAAAAAIAAAAAAAAAC2JlbmVmaWNpYXJ5AAAAABMAAAABAAAAAAAAAAdhbGxvd2VkAAAAAAEAAAAAAAAAAg==",
  "AAAAAAAAADlBZGRzIGEgYmVuZWZpY2lhcnkuIFJldHVybnMgdHJ1ZSB3aGVuIG1lbWJlcnNoaXAgY2hhbmdlcy4AAAAAAAADYWRkAAAAAAEAAAAAAAAAC2JlbmVmaWNpYXJ5AAAAABMAAAABAAAAAQ==",
  "AAAAAAAAADxSZW1vdmVzIGEgYmVuZWZpY2lhcnkuIFJldHVybnMgdHJ1ZSB3aGVuIG1lbWJlcnNoaXAgY2hhbmdlcy4AAAAGcmVtb3ZlAAAAAAABAAAAAAAAAAtiZW5lZmljaWFyeQAAAAATAAAAAQAAAAE=",
  "AAAAAAAAAAAAAAAIY29udGFpbnMAAAABAAAAAAAAAAtiZW5lZmljaWFyeQAAAAATAAAAAQAAAAE=",
  "AAAAAAAAAAAAAAANX19jb25zdHJ1Y3RvcgAAAAAAAAEAAAAAAAAABWFkbWluAAAAAAAAEwAAAAA="
];

export class Client extends ContractClient {
  declare readonly add: Methods["add"];
  declare readonly remove: Methods["remove"];
  declare readonly contains: Methods["contains"];
  constructor(options: ClientOptions) {
    super(new Spec(entries), options);
  }
}
