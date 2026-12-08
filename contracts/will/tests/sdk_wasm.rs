//! Exercise the packed SDK's ScVal boundary against the compiled contract.
use soroban_sdk::{
    testutils::Address as _,
    token,
    xdr::{FromXdr, ToXdr},
    Address, Bytes, Env, Symbol, Val, Vec,
};
use std::{path::Path, process::Command};

#[test]
#[ignore = "requires compiled contract WASM and SDK; run just integration-host"]
fn sdk_arguments_and_results_round_trip_through_wasm() {
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
    let wasm = std::fs::read(std::env::var("HEIRVIA_WILL_WASM").unwrap()).unwrap();
    let env = Env::default();
    env.cost_estimate().budget().reset_unlimited();
    env.mock_all_auths();
    let contract = env.register(wasm.as_slice(), ());
    let owner = Address::generate(&env);
    let beneficiary = Address::generate(&env);
    let first = env
        .register_stellar_asset_contract_v2(owner.clone())
        .address();
    let second = env
        .register_stellar_asset_contract_v2(owner.clone())
        .address();
    let deposits = [(&first, 9_007_199_254_740_993i128), (&second, 111)];
    for (token_id, amount) in deposits {
        token::StellarAssetClient::new(&env, token_id).mint(&owner, &amount);
    }
    let codec = |method: &str, result: Option<Val>| {
        let mut cmd = Command::new("node");
        cmd.arg(root.join("packages/sdk/scripts/wasm-codec.mjs"))
            .arg(method);
        for addr in [&contract, &owner, &beneficiary, &first, &second] {
            cmd.arg(addr.to_string().to_string());
        }
        if let Some(value) = result {
            let hex: String = value
                .to_xdr(&env)
                .iter()
                .map(|b| format!("{b:02x}"))
                .collect();
            cmd.arg(hex);
        }
        let output = cmd.output().unwrap();
        assert!(
            output.status.success(),
            "{}",
            String::from_utf8_lossy(&output.stderr)
        );
        let mut args = Vec::new(&env);
        for line in std::str::from_utf8(&output.stdout).unwrap().lines() {
            let bytes: std::vec::Vec<_> = (0..line.len())
                .step_by(2)
                .map(|i| u8::from_str_radix(&line[i..i + 2], 16).unwrap())
                .collect();
            args.push_back(Val::from_xdr(&env, &Bytes::from_slice(&env, &bytes)).unwrap());
        }
        args
    };
    for method in ["create_will", "get_will", "check_in"] {
        let value =
            env.invoke_contract::<Val>(&contract, &Symbol::new(&env, method), codec(method, None));
        codec(method, Some(value));
    }
    let release = "release_inheritance";
    assert!(env
        .try_invoke_contract::<Val, soroban_sdk::Error>(
            &contract,
            &Symbol::new(&env, release),
            codec(release, None)
        )
        .is_err());
    let cancel = "cancel_will";
    env.mock_auths(&[]);
    assert!(env
        .try_invoke_contract::<Val, soroban_sdk::Error>(
            &contract,
            &Symbol::new(&env, cancel),
            codec(cancel, None)
        )
        .is_err());
    env.mock_all_auths();
    env.invoke_contract::<()>(&contract, &Symbol::new(&env, cancel), codec(cancel, None));
    for (token_id, amount) in deposits {
        assert_eq!(token::Client::new(&env, token_id).balance(&owner), amount);
    }
}
