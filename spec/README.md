# Contract specifications

The versioned will snapshots preserve earlier interfaces. The current snapshots cover both contracts and come from the release WASM built by Stellar CLI 28.0.0. The SDK bundles the corresponding XDR and TypeScript declarations.

Use `just spec-generate` after changing contract interfaces and inspect the diff. CI runs `just spec-check`. The check regenerates and compares function signatures, user-defined types, error codes and embedded event specifications. The will contract also publishes events directly. Its event schema requires contract regression tests because these topics and payloads are outside the embedded specification.
