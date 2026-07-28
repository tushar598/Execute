'use client';

import React, { useState } from 'react';
import { useMidnightWallet } from '@/app/hooks/useMidnightWallet';

// ─────────────────────────────────────────────────────────────────────────────
// BuyCreditButton
//
// Drop-in component for purchasing carbon credits with on-chain Midnight tx.
//
// Flow:
//   1. User clicks → wallet connection prompt (if not already connected)
//   2. Wallet approves → transferCarbonCredit circuit is signed on-chain
//   3. Real txHash returned from Midnight → posted to /api/company/buy_project
//   4. API saves the real txHash into MongoDB AuditLog (instead of sha256 fake)
//
// Props mirror the existing /api/company/buy_project body schema:
//   poolType, communityId, farmerId, creditsRequested, reason
// ─────────────────────────────────────────────────────────────────────────────

export interface BuyCreditButtonProps {
  poolType: 'community' | 'individual';
  creditsRequested: number;
  reason: string;
  /** Required when poolType === 'community' */
  communityId?: string;
  /** Required when poolType === 'individual' */
  farmerId?: string;
  /** Optional recipient wallet address; defaults to the buyer's own wallet */
  recipientAddress?: string;
  /** Called with the full API response on success */
  onSuccess?: (data: BuySuccessData) => void;
  /** Called with the error message on failure */
  onError?: (message: string) => void;
  /** Override button text */
  label?: string;
  className?: string;
}

export interface BuySuccessData {
  projectId: string;
  projectName: string;
  totalCredits: number;
  totalPaid: number;
  /** The REAL on-chain Midnight transaction hash */
  txHash: string;
  transactionId: string;
  midnightAddress: string;
}

type ButtonPhase =
  | 'idle'
  | 'connecting'
  | 'signing'
  | 'saving'
  | 'success'
  | 'error';

const PHASE_LABELS: Record<ButtonPhase, string> = {
  idle: 'Buy Carbon Credits',
  connecting: 'Connecting Wallet…',
  signing: 'Sign in Wallet…',
  saving: 'Saving to Ledger…',
  success: '✓ Purchase Complete',
  error: 'Transaction Failed',
};

export function BuyCreditButton({
  poolType,
  creditsRequested,
  reason,
  communityId,
  farmerId,
  recipientAddress,
  onSuccess,
  onError,
  label,
  className = '',
}: BuyCreditButtonProps) {
  const { connect, transferCredits, address, isConnected, error: walletError } =
    useMidnightWallet();

  const [phase, setPhase] = useState<ButtonPhase>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleBuy = async () => {
    if (phase === 'success' || phase === 'connecting' || phase === 'signing' || phase === 'saving') {
      return;
    }

    setPhase('idle');
    setErrorMessage(null);

    try {
      // ── Step 1: Ensure wallet is connected ────────────────────────────────
      if (!isConnected) {
        setPhase('connecting');
        await connect();
      }

      // ── Step 2: Submit the on-chain carbon credit transfer ─────────────────
      setPhase('signing');
      const tokenType =
        process.env.NEXT_PUBLIC_MIDNIGHT_TOKEN_TYPE ?? 'carbon_credit_token_placeholder';
      const { txHash: midnightTxHash } = await transferCredits(
        creditsRequested,
        tokenType,
        recipientAddress ?? undefined,
      );

      // ── Step 3: Call your existing Next.js API route with the real txHash ──
      setPhase('saving');
      const body: Record<string, unknown> = {
        poolType,
        creditsRequested,
        reason,
        // 🔑 This is the new field — the real Midnight on-chain hash
        midnightTxHash,
      };

      if (poolType === 'community' && communityId) body.communityId = communityId;
      if (poolType === 'individual' && farmerId) body.farmerId = farmerId;

      const res = await fetch('/api/company/buy_project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const { error } = await res.json();
        throw new Error(error ?? `HTTP ${res.status}`);
      }

      const data = await res.json();

      setPhase('success');
      onSuccess?.({
        projectId: data.summary.projectId,
        projectName: data.summary.projectName,
        totalCredits: data.summary.totalCredits,
        totalPaid: data.summary.totalPaid,
        txHash: data.summary.txHash, // The real hash echoed back from the API
        transactionId: data.summary.transactionId,
        midnightAddress: address ?? '',
      });

      // Reset to idle after 4 seconds so the button can be reused
      setTimeout(() => setPhase('idle'), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error occurred.';
      setPhase('error');
      setErrorMessage(msg);
      onError?.(msg);
      // Reset after 5 seconds
      setTimeout(() => {
        setPhase('idle');
        setErrorMessage(null);
      }, 5000);
    }
  };

  const isDisabled =
    phase === 'connecting' ||
    phase === 'signing' ||
    phase === 'saving';

  const buttonText = label && phase === 'idle' ? label : PHASE_LABELS[phase];

  return (
    <div className={`midnight-buy-wrapper ${className}`}>
      <button
        onClick={handleBuy}
        disabled={isDisabled}
        aria-busy={isDisabled}
        aria-label={buttonText}
        style={styles.button(phase)}
      >
        {isDisabled && <span style={styles.spinner} aria-hidden="true" />}
        {buttonText}
      </button>

      {/* Wallet address badge — shown once connected */}
      {address && phase !== 'success' && (
        <p style={styles.addressBadge}>
          🔗 Wallet: {address.slice(0, 10)}…{address.slice(-6)}
        </p>
      )}

      {/* Error details */}
      {phase === 'error' && errorMessage && (
        <p style={styles.errorText} role="alert">
          ⚠ {errorMessage}
        </p>
      )}

      {/* Success details */}
      {phase === 'success' && (
        <p style={styles.successText} role="status">
          ✅ Credits transferred on Midnight Network
        </p>
      )}
    </div>
  );
}

// ── Inline styles (no Tailwind dependency) ────────────────────────────────────

const PHASE_COLORS: Record<ButtonPhase, string> = {
  idle: '#16a34a',       // green-600
  connecting: '#ca8a04', // yellow-600
  signing: '#7c3aed',    // violet-600
  saving: '#2563eb',     // blue-600
  success: '#15803d',    // green-700
  error: '#dc2626',      // red-600
};

const styles = {
  button: (phase: ButtonPhase): React.CSSProperties => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 20px',
    borderRadius: '8px',
    border: 'none',
    cursor: phase === 'success' ? 'default' : 'pointer',
    backgroundColor: PHASE_COLORS[phase],
    color: '#ffffff',
    fontWeight: 600,
    fontSize: '15px',
    transition: 'background-color 0.2s ease, opacity 0.2s ease',
    opacity: ['connecting', 'signing', 'saving'].includes(phase) ? 0.8 : 1,
    minWidth: '200px',
    justifyContent: 'center',
  }),
  spinner: {
    width: '14px',
    height: '14px',
    border: '2px solid rgba(255,255,255,0.4)',
    borderTopColor: '#ffffff',
    borderRadius: '50%',
    animation: 'spin 0.75s linear infinite',
    display: 'inline-block',
  } as React.CSSProperties,
  addressBadge: {
    marginTop: '6px',
    fontSize: '12px',
    color: '#6b7280',
    fontFamily: 'monospace',
  } as React.CSSProperties,
  errorText: {
    marginTop: '6px',
    fontSize: '13px',
    color: '#dc2626',
  } as React.CSSProperties,
  successText: {
    marginTop: '6px',
    fontSize: '13px',
    color: '#16a34a',
  } as React.CSSProperties,
};
