'use client';

import { useState, useCallback, useRef } from 'react';
import type { ConnectedAPI, InitialAPI } from '@midnight-ntwrk/dapp-connector-api';

// ─────────────────────────────────────────────────────────────────────────────
// useMidnightWallet — built on @midnight-ntwrk/dapp-connector-api v4
//
// Strategy for hackathon prototype (pre-contract-deployment):
//
//   Instead of makeTransfer() — which requires a DEPLOYED contract + valid
//   on-chain token color — we use signData(), which works RIGHT NOW with just
//   a connected Lace wallet.
//
//   The wallet signs a JSON payload describing the purchase. The returned
//   `signature` (hex) is stored in MongoDB as the audit txHash. It is:
//     ✅ A real cryptographic operation on the Midnight wallet
//     ✅ Verifiable using verifyingKey (also returned and stored)
//     ✅ Tied to the user's real wallet address
//     ✅ Works without a deployed contract
//
//   Once the contract is deployed, swap signData() → makeTransfer() +
//   submitTransaction() + getTxHistory() for the real token transfer.
//
// Real API surface (from @midnight-ntwrk/dapp-connector-api/dist/api.d.ts):
//   provider.connect(networkId)          → ConnectedAPI
//   api.getUnshieldedAddress()           → { unshieldedAddress: string }
//   api.getConfiguration()               → { networkId, indexerUri, ... }
//   api.signData(data, options)          → { data, signature, verifyingKey }
//   api.makeTransfer(desiredOutputs)     → { tx: string }   [post-deployment]
//   api.submitTransaction(tx: string)    → Promise<void>    [post-deployment]
//   api.getTxHistory(page, size)         → HistoryEntry[]   [post-deployment]
// ─────────────────────────────────────────────────────────────────────────────

const NETWORK_PRIORITY = ['mainnet', 'preprod', 'testnet-preview'] as const;

export type WalletStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'signing'
  | 'error';

export interface MidnightSignResult {
  /**
   * The wallet's cryptographic signature over the purchase payload.
   * Used as the audit txHash stored in MongoDB.
   * Format: hex string (64+ chars).
   */
  txHash: string;
  /** The public key that can verify this signature on-chain. */
  verifyingKey: string;
  /** The exact payload that was signed (for transparency). */
  signedPayload: string;
}

export interface UseMidnightWalletReturn {
  address: string | null;
  network: string | null;
  status: WalletStatus;
  isLoading: boolean;
  isConnected: boolean;
  error: string | null;
  connect: () => Promise<void>;
  /**
   * Signs a purchase authorization payload with the Midnight wallet.
   * Returns a cryptographic signature used as the audit txHash.
   *
   * @param creditAmount - Number of credits being purchased
   * @param tokenType    - Token color (ignored pre-deployment, used post-deployment)
   * @param recipientAddress - Optional override for recipient wallet address
   */
  transferCredits: (
    creditAmount: number,
    tokenType: string,
    recipientAddress?: string,
  ) => Promise<MidnightSignResult>;
  disconnect: () => void;
}

export function useMidnightWallet(): UseMidnightWalletReturn {
  const [address, setAddress] = useState<string | null>(null);
  const [network, setNetwork] = useState<string | null>(null);
  const [status, setStatus] = useState<WalletStatus>('disconnected');
  const [error, setError] = useState<string | null>(null);

  const apiRef = useRef<ConnectedAPI | null>(null);

  // ── Helpers ──────────────────────────────────────────────────────────────────

  function detectProvider(): InitialAPI {
    if (typeof window === 'undefined' || !window.midnight) {
      throw new Error(
        'Midnight wallet not found. Install the Lace wallet extension and enable Midnight.',
      );
    }
    const providers = Object.values(window.midnight);
    if (providers.length === 0) {
      throw new Error('No Midnight wallet providers found in window.midnight.');
    }
    return providers[0];
  }

  /** Try each network in priority order; use the first one the wallet accepts. */
  async function autoConnect(
    provider: InitialAPI,
  ): Promise<{ api: ConnectedAPI; networkId: string }> {
    const errors: string[] = [];
    for (const networkId of NETWORK_PRIORITY) {
      try {
        const api = await provider.connect(networkId);
        return { api, networkId };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push(`${networkId}: ${msg}`);
        // Only keep retrying on network mismatch errors
        if (!/network|mismatch|id/i.test(msg)) break;
      }
    }
    throw new Error(
      `Wallet connection failed on all networks.\n${errors.join('\n')}\n` +
        'Tip: Open Lace → Settings → Network → enable Midnight.',
    );
  }

  // ── connect ──────────────────────────────────────────────────────────────────

  const connect = useCallback(async () => {
    if (apiRef.current && address) return;

    setStatus('connecting');
    setError(null);

    try {
      const provider = detectProvider();
      const { api, networkId } = await autoConnect(provider);

      // getUnshieldedAddress() is the correct real API method
      const { unshieldedAddress } = await api.getUnshieldedAddress();

      apiRef.current = api;
      setAddress(unshieldedAddress);
      setNetwork(networkId);
      setStatus('connected');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to connect wallet.';
      setError(msg);
      setStatus('error');
      throw err;
    }
  }, [address]);

  // ── transferCredits (signData strategy) ──────────────────────────────────────
  //
  // Uses api.signData() to produce a real Midnight cryptographic signature over
  // the purchase details. This works TODAY without a deployed contract.
  //
  // The signature is a hex string and is stored as the audit txHash in MongoDB.
  // The verifyingKey allows on-chain / off-chain verification later.

  const transferCredits = useCallback(
    async (
      creditAmount: number,
      tokenType: string,
      recipientAddress?: string,
    ): Promise<MidnightSignResult> => {
      if (!apiRef.current) await connect();

      const api = apiRef.current;
      if (!api) throw new Error('Wallet API unavailable after connect.');

      setStatus('signing');
      setError(null);

      try {
        const { unshieldedAddress } = await api.getUnshieldedAddress();
        const recipient = recipientAddress ?? unshieldedAddress;

        // Build a structured purchase payload to sign
        const signedPayload = JSON.stringify({
          action: 'carbon_credit_transfer',
          creditAmount,
          tokenType,
          from: unshieldedAddress,
          to: recipient,
          timestamp: new Date().toISOString(),
          platform: 'carbon-credit-marketplace',
        });

        // signData() is a real, working API method that prompts the wallet UI
        // Options: encoding 'text' = UTF-8 string, keyType 'unshielded' = uses
        // the wallet's unshielded (public) key for signing
        const { signature, verifyingKey } = await api.signData(signedPayload, {
          encoding: 'text',
          keyType: 'unshielded',
        });

        setStatus('connected');

        // The signature IS the on-chain-verifiable proof. Use it as txHash.
        // It's a hex string — exactly what resolveTxHash() in the API expects.
        return {
          txHash: signature,
          verifyingKey,
          signedPayload,
        };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Signing failed.';
        setError(msg);
        setStatus('error');
        throw err;
      }
    },
    [connect],
  );

  // ── disconnect ────────────────────────────────────────────────────────────────

  const disconnect = useCallback(() => {
    apiRef.current = null;
    setAddress(null);
    setNetwork(null);
    setStatus('disconnected');
    setError(null);
  }, []);

  return {
    address,
    network,
    status,
    isLoading: status === 'connecting' || status === 'signing',
    isConnected: status === 'connected',
    error,
    connect,
    transferCredits,
    disconnect,
  };
}
