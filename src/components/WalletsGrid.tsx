'use client';

import React from 'react';
import { Wallet } from '@/types';

interface WalletsGridProps {
  wallets: Wallet[];
}

export function WalletsGrid({ wallets }: WalletsGridProps) {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-extrabold text-white">Multi-Wallet Architecture</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {wallets.map((w) => (
          <div
            key={w.id}
            className="p-6 rounded-xl bg-[#12141C] border border-[#262936] space-y-4"
          >
            <div className="flex justify-between items-start">
              <div>
                <span
                  className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                    w.type === 'TREASURY'
                      ? 'bg-[#6366F1]/10 text-[#6366F1]'
                      : w.type === 'TAX'
                        ? 'bg-red-500/10 text-red-400'
                        : 'bg-amber-500/10 text-amber-400'
                  }`}
                >
                  {w.type}
                </span>
                <h3 className="font-bold text-white mt-1.5">{w.name}</h3>
              </div>
              <span className="text-[10px] text-[#6B7280] font-mono">{w.id}</span>
            </div>

            <div className="space-y-1">
              {Object.entries(w.availableBalance).map(([cur, val]) => (
                <div key={cur} className="flex justify-between">
                  <span className="text-sm text-[#9CA3AF]">{cur} Available</span>
                  <span className="text-sm font-bold text-white">
                    {cur === 'NGN' ? '₦' : '$'}
                    {val.toLocaleString()}
                  </span>
                </div>
              ))}
              {Object.entries(w.reservedBalance).map(([cur, val]) => (
                <div key={cur} className="flex justify-between">
                  <span className="text-sm text-[#6B7280]">{cur} Locked (Escrow)</span>
                  <span className="text-sm font-bold text-amber-500">
                    {cur === 'NGN' ? '₦' : '$'}
                    {val.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#262936] flex justify-between items-center text-xs text-[#6B7280]">
              <span>Stellar Key:</span>
              <span className="font-mono text-white select-all">{w.stellarAddress}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
