# Architecture

## Overview

zkPhil is a hybrid architecture:

1. The new art backend lives in `zkPhilLayers` and is stored on-chain through `PhilSVGStorage` and `PhilLayerRegistry`.
2. The legacy Phil product surface stays in place through `PhilRenderer`, `ProofGateTest13`, `PhilTestMint`, `PhilWeb3`, the backend signer service, and `PhilMarketplace`.
3. The optional 4337 layer remains in the repo through `PhilAccount`, `PhilAccountFactory`, `PhilUnlockInbox`, and `PhilPaymaster`.

The main change from the older stack is that `PhilRenderer` no longer assembles the removed fragment/palette route. It now keeps the old renderer interface but reads variants from `PhilLayerRegistry` and SVG bytes from `PhilSVGStorage`.

## Live Sepolia state

### Art backend

- `PhilSVGStorage`: `0x77C1A28296d39fb91F7575e85A4493E5036B8A4c`
- `PhilLayerRegistry`: `0xdA7213b2EB8FE33993655865b8e089908d29A0eB`
- `PhilNFT`: `0xAeE433F6B58340925B22341a0673e4019427194E`

### Legacy stack deployed on top of that backend

- `PhilRenderer`: `0x390c00BBc252263CB0a1e5E60bca8bdFfA9f2784`
- `ProofGateTest13`: `0x76D505EC2b0Ee932A47AF7e9666A22CD1c6EBD75`
- `PhilTestMint`: `0xbd5C1EE0e4Fa290f8A18293Ff92427DaCe5cFFD5`
- `PhilWeb3`: `0xe70ff7eE79d4c46B16B09a2F782E6458915C88d7`
- `PhilMarketplace`: `0x8dF18310C9F55ed9B65329900F3aAe4fbA94e821`

### Pending Sepolia layer

The live 4337 rollout was not broadcast in this pass because `STARKNET_CORE` and `L2_UNLOCK_VERIFIER` were not configured locally. The code path is present and tested, but the live Sepolia deployment still needs those two values.

## Contract roles

### Art backend

- `PhilSVGStorage`
  - Stores raw SVG bytes with optional chunked upload.
  - Deduplicates identical content by hash.
- `PhilLayerRegistry`
  - Stores the ordered 13-layer stack, asset records, and variant records.
  - Preserves the `zkPhilLayers` folder-derived layer metadata.
- `PhilNFT`
  - Mints directly against the art backend.
  - Remains in the repo and on Sepolia as the pure art-backend ERC-721.

### Legacy presentation + mint layer

- `PhilRenderer`
  - Preserves `renderSvg(uint8,uint8,uint8,uint32)` and `tokenURI(...)`.
  - Selects variants deterministically from the new layer registry.
  - Builds a composite SVG by embedding raw stored SVGs as `<image>` layers.
- `ProofGateTest13`
  - Verifies backend-signed mint proofs.
- `PhilTestMint`
  - Uses the old mint parameter surface: `philId`, `paletteVariant`, `mixMode`, `mixSeed`.
  - Defers final SVG composition to `PhilRenderer`.
- `PhilWeb3`
  - Exposes the renderer as a standalone ERC-4804 endpoint.
- `PhilMarketplace`
  - Secondary sale marketplace for `PhilTestMint`.

### Optional 4337 layer

- `PhilAccount`
- `PhilAccountFactory`
- `PhilUnlockInbox`
- `PhilPaymaster`

These remain part of the supported repo architecture and pass local tests. Live Sepolia deployment is gated on Starknet binding configuration.

## Render flow

1. A caller supplies `philId`, `paletteVariant`, `mixMode`, and `mixSeed`.
2. `PhilRenderer` derives deterministic variant selections layer by layer from those values.
3. For each selected variant, it resolves asset IDs from `PhilLayerRegistry`.
4. It loads the raw SVG bytes for each asset from `PhilSVGStorage`.
5. It composites the final token image from bottom to top:
   - `BgColor` first
   - optional `BodyBase` before `Body` when `zkPhilLayers/BodyBase/` is populated
   - `Top` last

This preserves the old renderer-facing API without restoring the removed fragment slot system.

## BodyBase compatibility

The layer stack keeps a 13th-slot-compatible placeholder directly under `Body`. By default that slot remains `Special` and is skipped. If a `zkPhilLayers/BodyBase/` tree is present, the catalog replaces that placeholder with `BodyBase`, uploads its SVGs, and registers matching variants keyed to the same `Body1` through `Body4` style names and colors.

`PhilRenderer` and `PhilNFT` both treat `BodyBase` as a dependent layer rather than an independent random roll. During render or mint, they resolve the chosen `Body` variant first and then select the `BodyBase` variant with the same style and color so the base always sits behind the body artwork.

## Deployment flows

### Art backend

The art backend is driven by:

- `scripts/build-layer-catalog.mjs`
- `scripts/upload-svgs.mjs`
- `scripts/deploy-sepolia.mjs`

Outputs:

- `deployments/sepolia-addresses.json`
- `upload-manifest.json`
- `generated/layer-catalog.json`
- `generated/registry-manifest.json`

### Legacy stack on top of the art backend

`scripts/deploy_stark.mjs` now:

1. Reads the existing Sepolia art backend from `deployments/sepolia-addresses.json` unless explicit override env vars are set.
2. Deploys `PhilRenderer` against `PhilLayerRegistry` + `PhilSVGStorage`.
3. Deploys `ProofGateTest13`, `PhilTestMint`, and `PhilWeb3`.
4. Writes `deployments/stark_11155111.json`.

`scripts/deploy_marketplace.mjs` deploys `PhilMarketplace` against the active `PhilTestMint` address and writes `deployments/marketplace_11155111.json`.

`scripts/deploy_4337.mjs` still deploys the account-abstraction layer, but only after `STARKNET_CORE` and `L2_UNLOCK_VERIFIER` are configured.

## Frontend

The Vite preview app in `frontend-local/` now reads the current deployment manifests at build time:

- `deployments/stark_11155111.json`
- `deployments/sepolia-addresses.json`

That removes stale hardcoded preview addresses and keeps the Sepolia renderer view aligned with the latest hybrid deployment.

## Testing

`npm test` covers:

- the art backend contracts (`PhilSVGStorage`, `PhilLayerRegistry`, `PhilNFT`)
- the hybrid renderer path
- proof-gated minting
- paymaster payload validation
- unlock-ticket account behavior
- marketplace behavior
- backend routes and signer checks

The older fragment/palette asset pipeline is no longer the active render path and is not part of the main test matrix.
