# Phil NFT

Phil is an open-source on-chain generative SVG NFT project deployed on Sepolia for this testnet release. The artwork is built from the `zkPhilLayers/` asset set, uploaded as raw SVG, and composited on-chain by the ERC-721 contract.

This repository is the clean public release for the Sepolia test deployment. Mainnet is forthcoming.

## Licenses

- Code and smart contracts: MIT, see [LICENSE](LICENSE)
- Artwork in `zkPhilLayers/`: CC0 1.0 Universal, see [LICENSE-ARTWORK](LICENSE-ARTWORK)

## Sepolia deployment

- Date: `2026-03-14`
- Network: `Sepolia`
- `PhilSVGStorage`: `0x77C1A28296d39fb91F7575e85A4493E5036B8A4c`
- `PhilLayerRegistry`: `0xdA7213b2EB8FE33993655865b8e089908d29A0eB`
- `PhilNFT`: `0xAeE433F6B58340925B22341a0673e4019427194E`

Canonical deployment metadata lives in `deployments/sepolia-addresses.json`.

## What is included

- raw SVG source artwork in `zkPhilLayers/`
- Solidity contracts for storage, layer registration, and ERC-721 minting
- Sepolia deployment and upload scripts
- tests for storage, registry, NFT rendering, and frontend connectivity
- the Vite frontend wired to the live Sepolia deployment
- `upload-manifest.json` and `DEPLOYMENT_LOG.md` from the current testnet run

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment template:

```bash
cp .env.example .env
```

3. Fill in the variables in `.env`:

- `RPC_URL_SEPOLIA`
- `PRIVATE_KEY`
- `VITE_PUBLIC_SEPOLIA_RPC_URL` if you want a custom frontend read RPC
- `VITE_WALLETCONNECT_PROJECT_ID` if you want WalletConnect
- `ETHERSCAN_API_KEY` if you plan to add verification support later

## Common commands

```bash
npm run compile
npm run catalog:build
npm run upload:sepolia
npm run deploy:sepolia
npm run export:abis
npm run frontend:dev
npm run frontend:build
npm test
```

Notes:

- `npm run upload:sepolia` can reuse an existing storage deployment when `SVG_STORAGE_ADDRESS` is set.
- `npm run deploy:sepolia` deploys fresh contracts, uploads the layer catalog, registers the 13-layer stack, and refreshes frontend contract config.
- `npm test` compiles contracts, launches a local Hardhat node, and also checks the committed frontend config against Sepolia when `RPC_URL_SEPOLIA` or `RPC_URL` is available.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Layers](docs/LAYERS.md)
- [Deployment log](DEPLOYMENT_LOG.md)

## Testnet note

This repository and the committed addresses are for Sepolia only. No mainnet contracts are published from this repo yet.
