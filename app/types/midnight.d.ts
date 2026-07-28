// ─────────────────────────────────────────────────────────────────────────────
// Ambient type declarations for the Midnight Network browser wallet API.
//
// The Lace wallet extension injects a `window.midnight` object at runtime.
// These types mirror the public surface of @midnight-ntwrk/dapp-connector-api
// so TypeScript is satisfied without a runtime import.
//
// Source reference:
//   https://docs.midnight.network/develop/tutorial/building-dapps/
// ─────────────────────────────────────────────────────────────────────────────

export {};

declare global {
  interface Window {
    midnight?: Record<string, MidnightWalletProvider>;
  }
}

/** A single wallet provider injected by the browser extension (e.g. Lace). */
export interface MidnightWalletProvider {
  /** Human-readable wallet name, e.g. "mnLace" */
  name: string;
  /** Base64-encoded wallet icon (data URI) */
  icon: string;
  /** API version string */
  apiVersion: string;
  /**
   * Connect to the given network and return a ConnectedAPI.
   * @param networkId - "preprod" | "mainnet"
   */
  connect(networkId: MidnightNetworkId): Promise<MidnightConnectedAPI>;
  /** Whether the wallet is already authorized for this DApp origin. */
  isEnabled(): Promise<boolean>;
}

export type MidnightNetworkId = 'preprod' | 'mainnet' | 'testnet-preview';

/** The API surface available once the user has approved the connection. */
export interface MidnightConnectedAPI {
  /** Returns the current wallet state including balances and address. */
  state(): Promise<MidnightWalletState>;

  /**
   * Balances an unsealed (contract/unshielded) transaction and prompts the
   * user to approve it in the wallet UI.
   */
  balanceUnsealedTransaction(tx: MidnightUnsealedTransaction): Promise<{
    tx: MidnightBalancedTransaction;
  }>;

  /**
   * Submits a balanced & proven transaction to the Midnight node.
   * Returns an object containing the on-chain transaction hash.
   */
  submitTransaction(tx: MidnightBalancedTransaction): Promise<MidnightSubmitResult>;
}

export interface MidnightWalletState {
  /** The user's Midnight wallet address (bech32 encoded). */
  address: string;
  /** Unshielded token balances keyed by token color (hex). */
  unshieldedBalances?: Record<string, bigint>;
}

/** An unsigned, unbalanced transaction payload constructed by your DApp. */
export interface MidnightUnsealedTransaction {
  /** Serialized contract call data (circuit name + arguments). */
  circuitCall: {
    contractAddress: string;
    circuit: string;
    args: unknown[];
  };
}

/** A balanced transaction ready for submission. */
export interface MidnightBalancedTransaction {
  // Opaque to the DApp — passed directly to submitTransaction()
  [key: string]: unknown;
}

/** The result returned after a successful on-chain submission. */
export interface MidnightSubmitResult {
  /**
   * The canonical on-chain transaction hash (hex string, 64 chars).
   * Store this in your MongoDB audit log as the `txHash`.
   */
  txHash: string;
  /** Block number the tx was included in (available after finality). */
  blockHeight?: number;
}
