#!/usr/bin/env python3
"""Generate package-local contract types and codecs using Stellar CLI 28."""
import argparse
import json
import re
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "packages/sdk/src/generated"


def render(wasm, directory):
    subprocess.run(["stellar", "contract", "bindings", "typescript", "--wasm", wasm,
                    "--output-dir", directory], check=True)
    source = (directory / "src/index.ts").read_text()
    # Keep CLI-generated UDTs and method signatures. Supply only the runtime
    # client constructor, avoiding the standalone template's global Buffer shim.
    declarations = source.split("window.Buffer || Buffer;", 1)[1].split("}", 1)[1]
    declarations = declarations.split("export class Client extends ContractClient")[0]
    declarations = re.sub(r"/\*\*.*?\*/", "", declarations, flags=re.S)
    declarations = re.sub(r"\n\s*\n", "\n", declarations).strip()
    # stellar-sdk 16 decodes Soroban maps as ordered key/value pairs.
    declarations = declarations.replace("Map<string, i128>", "Array<[string, i128]>")
    declarations = declarations.replace("export interface Client {", "export interface Methods {")
    methods = re.findall(r"^  (\w+): \(.*=> Promise<AssembledTransaction", declarations, re.M)
    fields = "".join(f'  declare readonly {name}: Methods["{name}"];\n' for name in methods)
    entries = json.loads(re.search(r"new ContractSpec\((\[.*?\])\)", source, re.S)[1])
    types = [name for name in ["AssembledTransaction", "MethodOptions", "Option",
             "u32", "u64", "u128", "i32", "i64", "i128", "Timepoint", "Duration"]
             if re.search(r"\b" + name + r"\b", declarations)]
    imports = 'import type { Buffer } from "node:buffer";\n' if "Buffer" in declarations else ""
    return ('// Generated from compiled WASM by scripts/generate-bindings.py.\n'
            + imports + 'import { Client as ContractClient, Spec } from "@stellar/stellar-sdk/contract";\n'
            + 'import type { ClientOptions, ' + ', '.join(types) + ' } from "@stellar/stellar-sdk/contract";\n\n'
            + declarations + '\n\nexport const entries = ' + json.dumps(entries, indent=2)
            + ';\n\nexport class Client extends ContractClient {\n' + fields +
              '  constructor(options: ClientOptions) {\n    super(new Spec(entries), options);\n  }\n}\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    metadata = json.loads(subprocess.check_output(["cargo", "metadata", "--format-version", "1", "--no-deps"], cwd=ROOT))
    target = Path(metadata["target_directory"]) / "wasm32v1-none/release"
    with tempfile.TemporaryDirectory() as tmp:
        for component in ("will", "beneficiary_whitelist"):
            output = render(target / f"heirvia_{component}.wasm", Path(tmp) / component)
            dest = OUT / f"{component}.ts"
            if args.check:
                if dest.read_text() != output:
                    raise SystemExit(f"Compiled contract and SDK bindings differ: {dest}")
            else:
                OUT.mkdir(parents=True, exist_ok=True)
                dest.write_text(output)


if __name__ == "__main__":
    main()
