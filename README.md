# zkPhil

zkPhil is the public Sepolia testnet build of Phil: the legacy proof-gated mint, marketplace, backend signer flow, and account-abstraction stack wired to the new `zkPhilLayers` art backend. The art pipeline changed; the broader product surface stayed.

Code in this repo is licensed under [MIT](./LICENSE). SVG artwork in [`zkPhilLayers/`](./zkPhilLayers) is released under [CC0 1.0](./LICENSE-ARTWORK).

## Sepolia deployments

### Art backend

- `PhilSVGStorage`: `0x77C1A28296d39fb91F7575e85A4493E5036B8A4c`
- `PhilLayerRegistry`: `0xdA7213b2EB8FE33993655865b8e089908d29A0eB`
- `PhilNFT`: `0xAeE433F6B58340925B22341a0673e4019427194E`

### Legacy stack on top of the new art backend

- `PhilRenderer`: `0x390c00BBc252263CB0a1e5E60bca8bdFfA9f2784`
- `ProofGateTest13`: `0x76D505EC2b0Ee932A47AF7e9666A22CD1c6EBD75`
- `PhilTestMint`: `0xbd5C1EE0e4Fa290f8A18293Ff92427DaCe5cFFD5`
- `PhilWeb3`: `0xe70ff7eE79d4c46B16B09a2F782E6458915C88d7`
- `PhilMarketplace`: `0x8dF18310C9F55ed9B65329900F3aAe4fbA94e821`

The live art backend addresses are stored in [`deployments/sepolia-addresses.json`](./deployments/sepolia-addresses.json). The hybrid legacy-stack deployment is stored in [`deployments/stark_11155111.json`](./deployments/stark_11155111.json), and the marketplace deployment is stored in [`deployments/marketplace_11155111.json`](./deployments/marketplace_11155111.json).

## Status

- The old proof-gated mint flow, on-chain renderer interface, ERC-4804 gateway, and CryptoPunks-style marketplace are wired to `zkPhilLayers`.
- The 4337 unlock/paymaster deployment scripts are still present, but live Sepolia broadcast requires `STARKNET_CORE` and `L2_UNLOCK_VERIFIER` in `.env`. Those were not available in this pass, so the 4337 Sepolia rollout is pending.
- This is a Sepolia testnet release. Mainnet is still forthcoming.

## Docs

- Architecture: [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- Layer structure: [`docs/LAYERS.md`](./docs/LAYERS.md)
- Deployment notes: [`docs/AUDIT_SEPOLIA.md`](./docs/AUDIT_SEPOLIA.md)
- Deployment log: [`DEPLOYMENT_LOG.md`](./DEPLOYMENT_LOG.md)

## Setup

1. Install dependencies:

```bash
npm install
cd server-ts && npm install && cd ..
```

2. Create your local env file:

```bash
cp .env.example .env
```

3. Fill in the required values in `.env`:

- `RPC_URL_SEPOLIA`
- `PRIVATE_KEY`
- `ALLOWLIST_SIGNER_KEY`
- `PAYMASTER_SIGNER_KEY`
- `PROGRAM_HASH`
- `DROP_ID`

For live 4337 Sepolia deployment you also need:

- `STARKNET_CORE`
- `L2_UNLOCK_VERIFIER`

## Common commands

```bash
npm run compile
npm test
npm run frontend:build
```

### Deploy the hybrid legacy stack on Sepolia

```bash
node scripts/deploy_stark.mjs
node scripts/deploy_marketplace.mjs
```

### Deploy the 4337 layer after Starknet bindings are set

```bash
node scripts/deploy_4337.mjs
npm run verify:sepolia
```

### Run the frontend preview

```bash
npm run frontend:dev
```

The Vite preview app reads the current Sepolia manifests at build time, so after a fresh `deploy_stark` it will automatically point at the latest `PhilRenderer`, `PhilTestMint`, `PhilWeb3`, `PhilLayerRegistry`, and `PhilSVGStorage` addresses.
