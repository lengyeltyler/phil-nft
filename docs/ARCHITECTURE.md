# Architecture

## Overview

Phil is a Sepolia-only on-chain SVG NFT stack built from the `zkPhilLayers` directory. The pipeline is:

1. Scan `zkPhilLayers` and build a deterministic layer catalog.
2. Upload every raw SVG to `PhilSVGStorage`.
3. Register ordered layers, assets, and selectable variants in `PhilLayerRegistry`.
4. Mint ERC-721 tokens from `PhilNFT`.
5. Compose the final SVG inside `tokenURI` using the registered on-chain storage references.

This repo does not implement rarity weighting or domain-specific trait rules. Token selections are deterministic test selections only.

## Contracts

### PhilSVGStorage

Responsibilities:

- store raw SVG bytes without compression or transformation
- support single-call uploads for files up to `24,576` bytes
- support resumable chunked uploads for larger SVGs
- deduplicate identical SVG content by content hash
- return stored SVG bytes for downstream rendering

Implementation notes:

- chunked uploads are initialized once, appended across one or more calls, and finalized after all bytes are stored
- internal storage uses `SSTORE2`, so large SVGs may span multiple bytecode blobs even when written from one higher-level action

### PhilLayerRegistry

Responsibilities:

- preserve the 13-layer stack order
- store layer metadata such as `minSelections` and `maxSelections`
- register every uploaded asset with its storage reference
- register higher-level variants that point at one or more asset records

Important cases:

- `Eyes2` and `Eyes3` variants are two-asset composites made of frame plus lens
- `BgOverlay` allows `1` to `3` selections
- `Special` is an empty placeholder with `0` selectable assets

### PhilNFT

Responsibilities:

- mint ERC-721 tokens
- pick valid layer variants for each token
- render composite SVG output on-chain
- return metadata and image payload from `tokenURI`

Rendering model:

- registry order is stored as top to bottom
- `PhilNFT` renders in reverse so the visual stack is bottom to top
- each stored SVG is embedded as an `<image>` data URI layer to avoid ID, gradient, and defs collisions across independent source files

## Asset pipeline

`scripts/build-layer-catalog.mjs` and `src/layer-catalog.mjs` generate the canonical catalog from `zkPhilLayers`.

The catalog records:

- fixed layer order
- supported colors
- per-file byte size
- asset grouping by style and subfolder
- selectable variants for single-asset and multi-asset layers

Current catalog totals:

- `13` layers
- `481` uploaded SVG files
- `455` selectable variants
- `58` chunked uploads

## Upload pipeline

`scripts/upload-svgs.mjs` uses `src/sepolia-pipeline.mjs` to upload the catalog into `PhilSVGStorage`.

Behavior:

- walks `zkPhilLayers` in the canonical layer order
- uploads files up to `24,576` bytes in one transaction
- chunk-uploads files above that size
- writes resumable progress to `deployments/upload-state.sepolia.json`
- writes the final manifest to `upload-manifest.json`

The upload manifest includes:

- file name and relative path
- byte size
- content hash
- on-chain SVG storage ID
- whether the file was chunked
- chunk count

## Deployment outputs

`scripts/deploy-sepolia.mjs` performs the full Sepolia pipeline and writes:

- `deployments/sepolia-addresses.json`
- `generated/layer-catalog.json`
- `upload-manifest.json`
- `generated/registry-manifest.json`
- `generated/abis/PhilSVGStorage.json`
- `generated/abis/PhilLayerRegistry.json`
- `generated/abis/PhilNFT.json`
- `frontend-local/public/contracts.json`

## Frontend integration

The frontend is a Vite app in `frontend-local`.

It loads:

- deployed contract addresses
- chain metadata
- contract ABIs

from `frontend-local/public/contracts.json`, which is generated from the Sepolia deployment record.

Frontend capabilities:

- read token data from Sepolia
- connect MetaMask
- connect WalletConnect
- prompt a wallet switch to Sepolia
- mint new Phil tokens
- display rendered SVG output and selected layer info

## Testing

The test suite covers:

- SVG storage single and chunked uploads
- layer registry registration and lookups
- NFT minting and composite ordering
- frontend contract connectivity against deployment metadata

`npm test` starts a local Hardhat JSON-RPC node and runs the Node test suite against it.
