# Deploy VE Governance

[`DeployGauges_v1_4_0.s.sol`](./script/deploy/DeployGauges_v1_4_0.s.sol) creates a DAO with a multisig and a separate voting system for each staking token. For other versions, see the [configuration map](https://github.com/aragon/protocol-doc/blob/main/plugins/ve-governance/versions-and-upgrades.md).

Build and test the checkout using the [repository instructions](./README.md#local-development) before running this script.

## Configure the v1.4 script

Copy [`.env.example`](./.env.example) to a local `.env` if needed. Keep private keys out of commits and logs.

| Variable | Use and units |
| --- | --- |
| `DEPLOYMENT_PRIVATE_KEY` | Account used by the script's broadcast modifier, including during simulation |
| `MULTISIG_MEMBERS_JSON_FILE_NAME` | Path appended to the project root, such as `/script/multisig-members.json`; JSON must contain a nonempty `members` array |
| `MIN_APPROVALS` | Initial multisig approval threshold |
| `MULTISIG_METADATA_URI` | Metadata string passed to the multisig installation |
| `TOKEN1_ADDRESS` | First underlying ERC-20 token |
| `VE_TOKEN1_NAME`, `VE_TOKEN1_SYMBOL` | Name and symbol of its position NFT |
| `TOKEN2_ADDRESS` | Second underlying token, or the zero address to use only the first |
| `VE_TOKEN2_NAME`, `VE_TOKEN2_SYMBOL` | Metadata for the second position NFT, when enabled |
| `FEE_PERCENT` | Initial fixed withdrawal fee, in basis points: `100` means 1% |
| `COOLDOWN_PERIOD` | Initial withdrawal wait, in seconds |
| `MIN_LOCK_DURATION` | Nonzero minimum age of the recorded lock, in seconds, before exit can be queued |
| `MIN_DEPOSIT` | Minimum lock amount in the token's smallest units |
| `VOTING_PAUSED` | Whether each gauge voter starts paused |
| `MULTISIG_PLUGIN_REPO_ADDRESS` | Existing OSx multisig plugin repository on the target chain |
| `MULTISIG_PLUGIN_RELEASE`, `MULTISIG_PLUGIN_BUILD` | Multisig plugin version tag |
| `SIMPLE_GAUGE_VOTER_REPO_ENS_SUBDOMAIN` | Subdomain used when publishing the gauge-voter plugin repository |
| `DAO_FACTORY` | OSx DAO factory used for the new organization |
| `PLUGIN_SETUP_PROCESSOR` | OSx installation processor |
| `PLUGIN_REPO_FACTORY` | OSx plugin-repository factory |
| `MINT_TEST_TOKENS` | Defaults to false. Set to true to deploy two mock tokens for testing. |

Set `RPC_URL` for the Makefile targets and `ETHERSCAN_API_KEY` for source verification. Export `RPC_URL` in your shell before passing it to Forge on the command line.

For a single real token, set `TOKEN2_ADDRESS` to the zero address. The script reads both token addresses when mock tokens are disabled.

Check that the OSx and multisig contracts exist at the configured addresses on your target chain.

### Script settings and contract authority

Check [which settings the DAO can change](https://github.com/aragon/protocol-doc/blob/main/plugins/ve-governance/setup.md#administrative-authority) after deployment. Choose the [curve parameters](https://github.com/aragon/protocol-doc/blob/main/plugins/ve-governance/voting-power.md#implementation-choices) and review the [voting window](https://github.com/aragon/protocol-doc/blob/main/plugins/ve-governance/gauge-voting.md#the-voting-window) before deploying.

## Simulate a deployment

```sh
make deploy-preview-1-4-sepolia
```

The target uses the network specified by `RPC_URL`.

For a direct Forge simulation, export `RPC_URL` and run the following command.

```sh
forge script script/deploy/DeployGauges_v1_4_0.s.sol:DeployGaugesV1_4_0 \
  --rpc-url "$RPC_URL" \
  -vvvv
```

Confirm the multisig members and threshold, token addresses, constructor parameters, plugin dependencies, fees and pause settings. Set `MINT_TEST_TOKENS=false` to exercise your actual tokens.

## Installation and wiring

The script deploys the implementations and setup, then calls `deployOnce()` on a new `GaugesDaoFactoryV1_4_0`. The factory [connects the contracts and assigns permissions](https://github.com/aragon/protocol-doc/blob/main/plugins/ve-governance/setup.md). If you use the setup directly, complete those steps yourself.

## Fork validation

The v1.4 [fork test](./test/v1_4_0/fork/e2e.t.sol) is commented out. To validate a deployment, run a fork test that exercises the contracts and tokens you plan to use.

Record the chain and block. Deposit, delegate, vote and request withdrawal. Test both completion and cancellation, then verify the configured transfer, split, merge and fee rules.

For migration test coverage and supported transition tooling, see [VE versions and upgrades](https://github.com/aragon/protocol-doc/blob/main/plugins/ve-governance/versions-and-upgrades.md#upgrade-tooling).

## Broadcast and verify

Once the simulation matches your intended deployment, use this target to broadcast and verify.

```sh
make deploy-1-4-sepolia
```

The target uses `RPC_URL`. Confirm the chain and signer before broadcasting.

After deployment:

- Record the chain, repository commit, factory, deployment transaction, proxy addresses, and implementation addresses.
- Read `getDeployment()` and `getDeploymentParameters()` from the factory and compare them with the reviewed configuration.
- Verify the component wiring and permissions, including the removal of temporary factory authority.
- Verify source code and constructor arguments for the exact implementations and proxies deployed.
- Check the voter, escrow and delegation pause states separately. `VOTING_PAUSED` sets the voter's initial state.
- Register the intended gauges through an authorized DAO action and validate the application against the deployed component set.
