import {
  startTransition,
  useEffect,
  useEffectEvent,
  useState
} from "react";

import {
  connectInjectedWallet,
  connectWalletConnect,
  createContracts,
  createReadOnlyProvider,
  decodeTokenUri,
  hasDeployment,
  loadContractsConfig,
  shortenAddress
} from "./contracts.js";

const EMPTY_WALLET = {
  connector: null,
  address: "",
  signer: null,
  provider: null,
  rawProvider: null
};

function TraitList({ traits }) {
  if (!traits.length) {
    return <p className="muted">Mint a Phil to see its selected layers.</p>;
  }

  return (
    <div className="trait-grid">
      {traits.map((trait) => (
        <article className="trait-card" key={trait.layer}>
          <p className="trait-label">{trait.layer}</p>
          <p className="trait-value">{trait.value}</p>
        </article>
      ))}
    </div>
  );
}

export default function App() {
  const [config, setConfig] = useState(null);
  const [configError, setConfigError] = useState("");
  const [wallet, setWallet] = useState(EMPTY_WALLET);
  const [status, setStatus] = useState("Load the Sepolia deployment to start.");
  const [tokenIdInput, setTokenIdInput] = useState("");
  const [activeToken, setActiveToken] = useState(null);
  const [totalSupply, setTotalSupply] = useState(0);
  const [loadingToken, setLoadingToken] = useState(false);
  const [minting, setMinting] = useState(false);

  const [readOnlyProvider] = useState(() => createReadOnlyProvider());
  const activeProvider = wallet.provider || readOnlyProvider;

  const deploymentReady = hasDeployment(config);

  const syncToken = useEffectEvent(async (requestedTokenId = null) => {
    if (!config || !deploymentReady || !activeProvider) {
      return;
    }

    setLoadingToken(true);

    try {
      const contracts = createContracts(config, activeProvider);
      const minted = Number(await contracts.philNft.totalSupply());
      setTotalSupply(minted);

      if (!minted) {
        startTransition(() => {
          setActiveToken(null);
          setTokenIdInput("");
          setStatus("No Phils have been minted on this deployment yet.");
        });
        return;
      }

      const tokenId = requestedTokenId || Number(tokenIdInput || minted);
      const tokenUri = await contracts.philNft.tokenURI(tokenId);
      const owner = await contracts.philNft.ownerOf(tokenId);
      const [variantSlots, selectionCounts] = await contracts.philNft.getTokenSelections(tokenId);

      const traits = [];
      for (let layerId = 0; layerId < selectionCounts.length; layerId++) {
        const layer = await contracts.layerRegistry.getLayer(layerId);
        const labels = [];
        const count = Number(selectionCounts[layerId]);

        for (let selectionIndex = 0; selectionIndex < count; selectionIndex++) {
          const variantId = Number(variantSlots[layerId * 3 + selectionIndex]);
          const variant = await contracts.layerRegistry.getVariant(variantId);
          labels.push(variant[1]);
        }

        traits.push({
          layer: layer[0],
          value: labels.length ? labels.join(" | ") : "None"
        });
      }

      const metadata = decodeTokenUri(tokenUri);
      startTransition(() => {
        setTokenIdInput(String(tokenId));
        setActiveToken({
          tokenId,
          owner,
          image: metadata.image,
          traits
        });
        setStatus(`Showing Phil #${tokenId} from Sepolia.`);
      });
    } catch (error) {
      startTransition(() => {
        setStatus(error.message || "Unable to load the selected Phil.");
      });
    } finally {
      setLoadingToken(false);
    }
  });

  useEffect(() => {
    loadContractsConfig()
      .then((loadedConfig) => {
        setConfig(loadedConfig);
        if (!hasDeployment(loadedConfig)) {
          setConfigError("No Sepolia deployment has been exported to the frontend yet.");
          return;
        }

        setStatus(
          readOnlyProvider
            ? "Sepolia deployment loaded. Connect a wallet to mint, or browse with the public RPC."
            : "Sepolia deployment loaded. Connect a wallet to inspect or mint."
        );
      })
      .catch((error) => {
        setConfigError(error.message || "Unable to read the frontend contract config.");
      });
  }, [readOnlyProvider]);

  useEffect(() => {
    if (deploymentReady && activeProvider) {
      void syncToken();
    }
  }, [deploymentReady, activeProvider, syncToken]);

  async function handleConnect(connectFn) {
    try {
      const session = await connectFn();
      setWallet(session);
      setStatus(`${session.connector} connected as ${shortenAddress(session.address)}.`);
      await syncToken();
    } catch (error) {
      setStatus(error.message || "Wallet connection failed.");
    }
  }

  async function handleMint() {
    if (!wallet.signer || !config) {
      setStatus("Connect a Sepolia wallet before minting.");
      return;
    }

    try {
      setMinting(true);
      const contracts = createContracts(config, wallet.signer);
      const tx = await contracts.philNft.mint();
      setStatus(`Minting in progress: ${tx.hash}`);
      await tx.wait();
      await syncToken();
    } catch (error) {
      setStatus(error.message || "Mint failed.");
    } finally {
      setMinting(false);
    }
  }

  async function handleLoadToken() {
    await syncToken(Number(tokenIdInput));
  }

  return (
    <main className="page-shell">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">Sepolia Test Run</p>
          <h1>Phil is back on-chain with raw SVG layers.</h1>
          <p className="hero-text">
            This frontend reads the latest Sepolia deployment, connects with MetaMask or
            WalletConnect, and renders each Phil from the on-chain tokenURI generated by the
            new layer registry and SVG storage contracts.
          </p>
        </div>

        <div className="hero-actions">
          <button className="primary-button" onClick={() => handleConnect(connectInjectedWallet)}>
            Connect MetaMask
          </button>
          <button className="secondary-button" onClick={() => handleConnect(connectWalletConnect)}>
            Connect WalletConnect
          </button>
          <button
            className="mint-button"
            disabled={!wallet.signer || minting || !deploymentReady}
            onClick={handleMint}
          >
            {minting ? "Minting..." : "Mint Phil"}
          </button>
        </div>

        <div className="status-bar">
          <div>
            <span className="status-label">Wallet</span>
            <strong>{shortenAddress(wallet.address)}</strong>
          </div>
          <div>
            <span className="status-label">Supply</span>
            <strong>{totalSupply}</strong>
          </div>
          <div>
            <span className="status-label">Status</span>
            <strong>{status}</strong>
          </div>
        </div>
      </section>

      <section className="content-grid">
        <article className="preview-panel">
          <div className="panel-header">
            <h2>Preview</h2>
            <div className="token-picker">
              <input
                aria-label="Token ID"
                value={tokenIdInput}
                onChange={(event) => setTokenIdInput(event.target.value)}
                placeholder="Token ID"
              />
              <button onClick={handleLoadToken} disabled={!deploymentReady || loadingToken}>
                {loadingToken ? "Loading..." : "Load"}
              </button>
            </div>
          </div>

          <div className="art-frame">
            {activeToken?.image ? (
              <img src={activeToken.image} alt={`Phil #${activeToken.tokenId}`} />
            ) : (
              <div className="art-placeholder">
                <p>Deploy and mint on Sepolia to generate the first Phil.</p>
              </div>
            )}
          </div>

          {activeToken ? (
            <div className="token-meta">
              <div>
                <span className="status-label">Token</span>
                <strong>#{activeToken.tokenId}</strong>
              </div>
              <div>
                <span className="status-label">Owner</span>
                <strong>{shortenAddress(activeToken.owner)}</strong>
              </div>
            </div>
          ) : null}
        </article>

        <article className="traits-panel">
          <div className="panel-header">
            <h2>Layer Picks</h2>
            <p>Every token keeps the full 13-layer stack order from the registry.</p>
          </div>
          <TraitList traits={activeToken?.traits || []} />
        </article>
      </section>

      <section className="contracts-panel">
        <div className="panel-header">
          <h2>Deployment</h2>
          <p>The app reads its runtime addresses from the exported Sepolia deployment file.</p>
        </div>

        {configError ? <p className="error-copy">{configError}</p> : null}

        <div className="address-grid">
          <article className="address-card">
            <span className="status-label">SVG Storage</span>
            <code>{config?.contracts?.svgStorage?.address || "Unavailable"}</code>
          </article>
          <article className="address-card">
            <span className="status-label">Layer Registry</span>
            <code>{config?.contracts?.layerRegistry?.address || "Unavailable"}</code>
          </article>
          <article className="address-card">
            <span className="status-label">Phil NFT</span>
            <code>{config?.contracts?.philNft?.address || "Unavailable"}</code>
          </article>
        </div>
      </section>
    </main>
  );
}
