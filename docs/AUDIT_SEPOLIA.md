# AUDIT_SEPOLIA

## Summary

This repo is now aligned with the intended Sepolia direction:

- the old proof-gated mint stack is preserved
- the marketplace is preserved
- the backend signer flow is preserved
- the account-abstraction code is preserved
- the art backend has been swapped to `zkPhilLayers`

The active live Sepolia deployment in this pass covers:

- `PhilSVGStorage`
- `PhilLayerRegistry`
- `PhilNFT`
- `PhilRenderer`
- `ProofGateTest13`
- `PhilTestMint`
- `PhilWeb3`
- `PhilMarketplace`

The 4337 live Sepolia deployment is still pending because `STARKNET_CORE` and `L2_UNLOCK_VERIFIER` were not configured locally during this run.

## What changed

1. Restored the legacy stack contracts, scripts, frontend surfaces, backend code, and tests from the richer historical branch state.
2. Replaced the active renderer implementation so `PhilRenderer` now reads from `PhilLayerRegistry` and `PhilSVGStorage` instead of the removed fragment/palette art path.
3. Updated `scripts/deploy_stark.mjs` and `scripts/local/deployPhilSystem.mjs` so the legacy deployment path reuses `deployments/sepolia-addresses.json` on Sepolia.
4. Removed stale hardcoded Sepolia preview addresses from the frontend-local preview and switched it to manifest-driven build-time config.
5. Reworked the active test matrix so the main suite validates the hybrid renderer path rather than the retired fragment-equivalence pipeline.
6. Deployed the hybrid legacy stack on Sepolia and wrote fresh manifests to:
   - `deployments/stark_11155111.json`
   - `deployments/marketplace_11155111.json`

## Current live Sepolia addresses

### Art backend

- `PhilSVGStorage`: `0x77C1A28296d39fb91F7575e85A4493E5036B8A4c`
- `PhilLayerRegistry`: `0xdA7213b2EB8FE33993655865b8e089908d29A0eB`
- `PhilNFT`: `0xAeE433F6B58340925B22341a0673e4019427194E`

### Legacy stack

- `PhilRenderer`: `0x390c00BBc252263CB0a1e5E60bca8bdFfA9f2784`
- `ProofGateTest13`: `0x76D505EC2b0Ee932A47AF7e9666A22CD1c6EBD75`
- `PhilTestMint`: `0xbd5C1EE0e4Fa290f8A18293Ff92427DaCe5cFFD5`
- `PhilWeb3`: `0xe70ff7eE79d4c46B16B09a2F782E6458915C88d7`
- `PhilMarketplace`: `0x8dF18310C9F55ed9B65329900F3aAe4fbA94e821`

## Remaining deployment blocker

The repo still expects these for the live 4337 Sepolia rollout:

- `STARKNET_CORE`
- `L2_UNLOCK_VERIFIER`

Without them, `scripts/deploy_4337.mjs` intentionally refuses a live Sepolia deployment.

## Validation run

The following completed successfully on March 14, 2026:

1. `npm run compile`
2. `npm run test:art-backend`
3. `npm run test:node`
4. `npm run test:hardhat`
5. `npm run test:server`
6. `npm test`
7. `npm run frontend:build`
8. `node scripts/deploy_stark.mjs`
9. `node scripts/deploy_marketplace.mjs`

## Notes

- The new `PhilRenderer` preserves the old external API so legacy minting, previewing, and ERC-4804 reads continue to work.
- The removed fragment/palette art path is still present in historical and utility files, but it is no longer the active render/deploy route.
- Automated Etherscan verification is still not wired in this repo.
