#!/usr/bin/env python3
"""Retain executable sections and full contract schema, omit embedded docstrings."""
import json
import subprocess
import sys
from pathlib import Path


def read_uint(data, pos):
    value = 0
    for shift in range(0, 35, 7):
        byte = data[pos]
        pos += 1
        value |= (byte & 127) << shift
        if byte < 128:
            return value, pos
    raise ValueError("invalid WASM section length")


def uint(value):
    result = bytearray()
    while value >= 128:
        result.append(128 | (value & 127))
        value >>= 7
    result.append(value)
    return result


def without_docs(node):
    if isinstance(node, list):
        return [without_docs(item) for item in node]
    if isinstance(node, dict):
        return {key: "" if key == "doc" else without_docs(value) for key, value in node.items()}
    return node


def interface(path):
    return json.loads(subprocess.check_output([
        "stellar", "contract", "info", "interface", "--wasm", path, "--output", "json"]))


def main(source, output):
    spec = without_docs(interface(source))
    encoded = b"".join(subprocess.check_output(
        ["stellar", "xdr", "encode", "--type", "ScSpecEntry", "--output", "single"],
        input=json.dumps(entry).encode()) for entry in spec)
    data = source.read_bytes()
    result = bytearray(data[:8])
    pos = 8
    while pos < len(data):
        start = pos
        section = data[pos]
        length, body = read_uint(data, pos + 1)
        pos = body + length
        if section == 0:
            size, name = read_uint(data, body)
            if data[name:name + size] == b"contractspecv0":
                payload = data[body:name + size] + encoded
                result.extend(b"\x00" + uint(len(payload)) + payload)
                continue
        result.extend(data[start:pos])
    output.write_bytes(result)
    if interface(output) != spec:
        raise ValueError("Deployment artifact differs from the compiled contract schema")


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
