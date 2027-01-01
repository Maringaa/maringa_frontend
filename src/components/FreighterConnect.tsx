'use client';

import React, { useState } from 'react';
import {
  isConnected,
  requestAccess,
  getNetwork,
} from '@stellar/freighter-api';

export function FreighterConnect() {
  const [address, setAddress] = useState<string | null>(null);
  const [network, setNetwork] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  const handleConnect = async () => {
    setConnecting(true);
    setError(null);
    try {
      const conn = await isConnected();
      if (!conn.isConnected) {
        setError('Freighter extension not detected');
        return;
      }
      const access = await requestAccess();
      if (access.error) {
        setError(access.error);
        return;
      }
      setAddress(access.address);
      const net = await getNetwork();
      if (!net.error) {
        setNetwork(net.network);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect Freighter');
    } finally {
      setConnecting(false);
    }
  };

  if (address) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs">
        <span className="w-2 h-2 rounded-full bg-emerald-400" />
        <span className="font-mono text-emerald-300">
          {address.slice(0, 4)}...{address.slice(-4)}
        </span>
        {network && (
          <span className="text-[10px] text-[#9CA3AF] uppercase">({network})</span>
        )}
        <button
          type="button"
          onClick={() => {
            setAddress(null);
            setNetwork(null);
          }}
          className="ml-1 text-[#9CA3AF] hover:text-white"
          title="Disconnect Freighter"
        >
          ✕
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => void handleConnect()}
        disabled={connecting}
        className="px-3 py-1.5 rounded-lg bg-[#6366F1]/20 hover:bg-[#6366F1]/30 border border-[#6366F1]/40 text-xs font-semibold text-[#A5B4FC] transition-all disabled:opacity-50"
      >
        {connecting ? 'Connecting...' : 'Connect Freighter'}
      </button>
      {error && <span className="text-[10px] text-amber-400">{error}</span>}
    </div>
  );
}
