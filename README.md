# Aragon VE Governance

Aragon VE Governance lets DAOs use locked tokens to vote on proposals and allocate incentives. Holders can delegate their voting power or vote directly. For gauge votes, the DAO decides how to translate the results into payments.

## Client examples

These examples span several versions of Aragon’s voting escrow contracts.

| Project | Use case |
| --- | --- |
| [Bedrock](https://docs.bedrockdao.com/governance/bedrock-dao) | veBR holders vote every two weeks to direct emissions across gauges. |
| [Citrea](https://app.aragon.org/dao/citrea-mainnet/0xA941b1C1D9aDC88C9241aA3ACA59E8B8f0386419/dashboard) | xCTR stakers can veto proposed DAO actions before execution. |
| [Cryptex](https://app.aragon.org/dao/ethereum-mainnet/0xf204245b0B05E9A0780761E326552A569c1D6ceb/members) | Keepers vote on proposals using the veCTX voting power they represent. |
| [Katana](https://docs.katana.network/katana/katana-staking/) | Katana used vKAT for gauge voting. It has since moved rewards to avKAT. |
| [Mode](https://blog.aragon.org/introducing-mode-governance/) | Mode launched gauge voting for holders who staked MODE or MODE/WETH liquidity tokens. |
| [Puffer](https://blog.aragon.org/announcing-the-launch-of-puffer-governance/) | At launch, PUFFER stakers earned more voting power the longer they kept their tokens locked. |
| [YieldNest](https://docs.yieldnest.finance/governance-and-tokenomics/ynd-and-veynd-tokenomics/veynd-parameters) | veYND holders vote on governance proposals and direct incentives to strategies. |

## Documentation

User and developer guides live in [protocol-doc](https://github.com/aragon/protocol-doc). For the documentation that accompanies this revision, see the [VE guide snapshot](https://github.com/aragon/protocol-doc/blob/531db47fe4127c36da2993d569781fce85d1b02d/plugins/ve-governance.md).

| Goal | Read |
| --- | --- |
| Evaluate VE and understand its components | [VE Governance overview](https://github.com/aragon/protocol-doc/blob/main/plugins/ve-governance.md) |
| Register gauges, test a vote and calculate allocations | [Configure and Run a Gauge Vote](https://github.com/aragon/protocol-doc/blob/main/guides/use-ve-governance.md) |
| Configure and simulate a deployment | [Deployment guide](./DEPLOYMENT.md) |
| Identify a configuration or plan an upgrade | [Versions and upgrades](https://github.com/aragon/protocol-doc/blob/main/plugins/ve-governance/versions-and-upgrades.md) |
| Review individual contract requirements | [Contract specifications](src/specs/) |

## Technical stack

The repository uses Solidity 0.8.18, Foundry, OpenZeppelin upgradeable contracts, and the Aragon OSx permission and plugin framework. Dependencies are pinned Git submodules under `lib/`. [foundry.toml](foundry.toml) sets the compiler, Shanghai EVM target, optimizer, and test profiles.

The [setup reference](https://github.com/aragon/protocol-doc/blob/main/plugins/ve-governance/setup.md) maps the v1.4 components and helper contracts. The [version map](https://github.com/aragon/protocol-doc/blob/main/plugins/ve-governance/versions-and-upgrades.md) identifies the other retained configurations.

## Local development

Install [Foundry](https://getfoundry.sh/), Git, and GNU Make. Python 3 runs the curve inspection script. Upgrade safety validation also requires Node.js and npm, which provides `npx`.

Check that `forge` is available in the shell where you run the commands. If you just installed Foundry, load your shell configuration or open a new terminal first.

For a fresh clone:

```sh
git clone --recurse-submodules https://github.com/aragon/ve-governance.git
cd ve-governance
```

For an existing clone, fetch the pinned submodules and build:

```sh
git submodule update --init --recursive
forge build
```

Run the v1.4 unit and integration suite, then inspect the configured curve:

```sh
make test-ui-140
make check-curve
```

The curve command prints the coefficients and sampled voting-power values.

### Test commands

| Command | Scope |
| --- | --- |
| `make test-ui` | Unit and integration tests across configurations |
| `make test-ui-140` | v1.4 unit and integration tests |
| `make test-unit` | Unit tests across configurations |
| `make test-invariant-v1-4-0` | v1.4 invariant suite |
| `make test-upgrade-140` | Tests under the v1.4 upgrade directory; currently reuses a v1.0-to-v1.3 regression path |
| `make test-upgrade-130` | v1.3 upgrade tests, with a forced rebuild |
| `make check-curve` | Print the current curve's shape and sampled values |

The [Makefile](Makefile) has targets for other versions. Invariant suites can take much longer than unit tests; their run counts and depth are set in [foundry.toml](foundry.toml).

Fork tests need a chain RPC and matching configuration. See [fork validation](./DEPLOYMENT.md#fork-validation).

### Upgrade safety validation prerequisites

Upgrade safety tests invoke OpenZeppelin's validator through `npx`. Install Node.js and npm and confirm both commands are available in the same shell as Foundry:

```sh
node --version
npx --version
```

The first validation run may download the validator through npm and needs network access if it is not cached. The upgrades dependency specifies the package version range. A missing `npx` command prevents safety validation even if the Solidity build and other tests pass.

## Deployment configuration

Follow the [deployment guide](./DEPLOYMENT.md) to configure, simulate and verify a v1.4 deployment.

Older quadratic-curve deployments through `DeployGauges.s.sol`, `DeployGaugesSeason.s.sol`, or `DeployGauges_v1_1_0.s.sol` also require `WARMUP_PERIOD` in seconds.

## Repository layout

| Path | Contents |
| --- | --- |
| [`src/`](src/) | Contracts, interfaces, and versioned setup and factory configurations |
| [`src/specs/`](src/specs/) | Contract-level requirements and design notes |
| [`test/`](test/) | Tests grouped by configuration, including unit, integration, upgrade, invariant, and fork tests |
| [`script/deploy/`](script/deploy/) | Version-specific deployment scripts |
| [`src/factory/upgrades/`](src/factory/upgrades/) | Upgrade factories for particular migration paths |
| [`audits/`](audits/) | Audit reports, scope documents, and follow-up reviews |

Identify deployed contracts through the setup's imports and the [version map](https://github.com/aragon/protocol-doc/blob/main/plugins/ve-governance/versions-and-upgrades.md).

## Contract specifications

These specifications describe individual contracts and their design requirements. After adding or renaming a specification, run `node script/gen-nav.js` to refresh this list.

<!-- specs:start -->

- [AddressGaugeVoter.sol Specification](src/specs/AddressGaugeVoter.spec.md)
- [Clock_v1_2_0.sol Specification](src/specs/Clock_v1_2_0.spec.md)
- [DynamicExitQueue.sol Specification](src/specs/DynamicExitQueue.spec.md)
- [EscrowIVotesAdapter.sol Specification](src/specs/EscrowIVotesAdapter.spec.md)
- [GaugeVoterSetup Specification (All Versions)](src/specs/GaugeVoterSetup.spec.md)
- [GaugesDaoFactory Specification (All Versions)](src/specs/GaugesDaoFactory.spec.md)
- [LinearIncreasingCurve.sol Specification](src/specs/LinearIncreasingCurve.spec.md)
- [Lock_v1_2_0.sol Specification](src/specs/Lock_v1_2_0.spec.md)
- [UpgradeFactory_v1_0_0\_\_v1_2_0.sol Specification](src/specs/UpgradeFactory_v1_0_0__v1_2_0.spec.md)
- [VotingEscrowIncreasing_v1_2_0.sol Specification](src/specs/VotingEscrowIncreasing_v1_2_0.spec.md)

<!-- specs:end -->

## Security and reviews

Audit reports and scope documents are stored in [`audits/`](audits/). The [review evidence](https://github.com/aragon/protocol-doc/blob/main/plugins/ve-governance/versions-and-upgrades.md#review-evidence) page explains their scope and revision limits.
