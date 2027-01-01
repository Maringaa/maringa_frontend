'use client';

import React, { useState } from 'react';
import { Escrow } from '@/types';

interface EscrowManagerProps {
  escrows: Escrow[];
  escrowAmount: string;
  escrowAsset: string;
  escrowMilestonesCount: number;
  onEscrowAmountChange: (value: string) => void;
  onEscrowAssetChange: (value: string) => void;
  onEscrowMilestonesCountChange: (value: number) => void;
  onCreateEscrow: (e: React.FormEvent) => void;
  onFundEscrow: (escrowId: string) => void;
  onReleaseMilestone: (escrowId: string, milestoneId: number) => void;
}

export function EscrowManager({
  escrows,
  escrowAmount,
  escrowAsset,
  escrowMilestonesCount,
  onEscrowAmountChange,
  onEscrowAssetChange,
  onEscrowMilestonesCountChange,
  onCreateEscrow,
  onFundEscrow,
  onReleaseMilestone,
}: EscrowManagerProps) {
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(escrowAmount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError('Escrow amount must be greater than 0.');
      return;
    }
    if (escrowMilestonesCount < 1 || escrowMilestonesCount > 10) {
      setFormError('Milestones count must be between 1 and 10.');
      return;
    }
    setFormError(null);
    onCreateEscrow(e);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-extrabold text-white">
            Stellar Milestone Escrow
          </h2>
          <p className="text-xs text-[#9CA3AF]">
            Milestone contracts locked in Soroban WASM smart contracts on-chain.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {escrows.map((esc) => (
            <div
              key={esc.id}
              className="p-6 rounded-xl bg-[#12141C] border border-[#262936] space-y-4"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-amber-500/10 text-amber-400">
                    Soroban Escrow
                  </span>
                  <h3 className="font-bold text-white mt-1.5">Contract #{esc.id}</h3>
                </div>
                <span className="text-[10px] text-emerald-400 font-bold">
                  {esc.status.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs text-[#9CA3AF]">
                <div>
                  <span>Total Locked:</span>
                  <p className="font-bold text-white text-sm">
                    {esc.totalAmount.toLocaleString()} {esc.token}
                  </p>
                </div>
                <div>
                  <span>Deposited Balance:</span>
                  <p className="font-bold text-amber-500 text-sm">
                    {esc.amountDeposited.toLocaleString()} {esc.token}
                  </p>
                </div>
              </div>

              <div className="space-y-2 border-t border-[#262936] pt-4">
                <h4 className="text-xs font-bold text-white">MILESTONES TRACKER</h4>
                <div className="space-y-2">
                  {esc.milestones.map((m) => (
                    <div
                      key={m.id}
                      className="flex justify-between items-center bg-[#1A1D28] p-3 rounded-lg border border-[#262936]"
                    >
                      <div>
                        <p className="text-xs font-semibold text-white">
                          {m.description}
                        </p>
                        <p className="text-[10px] text-[#9CA3AF]">
                          Share: {m.percentage}%
                        </p>
                      </div>
                      <div>
                        {esc.milestonesReleased >= m.id ? (
                          <span className="text-xs text-emerald-400 font-bold">
                            Released
                          </span>
                        ) : esc.status === 'funded' ? (
                          <button
                            type="button"
                            onClick={() => onReleaseMilestone(esc.id, m.id)}
                            className="px-3 py-1.5 bg-[#6366F1] hover:bg-[#4F46E5] text-white text-[10px] font-semibold rounded"
                          >
                            Approve & Release
                          </button>
                        ) : (
                          <span className="text-xs text-[#6B7280]">Locked</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {esc.status === 'created' && (
                <button
                  type="button"
                  onClick={() => onFundEscrow(esc.id)}
                  className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-[#0A0B0D] font-bold text-xs rounded-lg transition-all"
                >
                  Fund On-Chain Escrow
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="glass-panel p-6 rounded-xl h-fit space-y-4">
          <h3 className="text-md font-bold text-white uppercase tracking-wider">
            Initialize Escrow
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-[#9CA3AF] block mb-1">
                Contractor Wallet
              </label>
              <select className="w-full bg-[#1A1D28] border border-[#262936] rounded-lg p-2.5 text-sm text-white">
                <option>Aliko Cement Supplier (w_supplier_882)</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-[#9CA3AF] block mb-1">
                  Escrow Amount
                </label>
                <input
                  type="number"
                  value={escrowAmount}
                  onChange={(e) => onEscrowAmountChange(e.target.value)}
                  className="w-full bg-[#1A1D28] border border-[#262936] rounded-lg p-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-[#9CA3AF] block mb-1">
                  Token Asset
                </label>
                <select
                  value={escrowAsset}
                  onChange={(e) => onEscrowAssetChange(e.target.value)}
                  className="w-full bg-[#1A1D28] border border-[#262936] rounded-lg p-2.5 text-sm text-white"
                >
                  <option value="USDC">USDC (Stellar)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs text-[#9CA3AF] block mb-1">
                Milestones count
              </label>
              <input
                type="number"
                value={escrowMilestonesCount}
                onChange={(e) =>
                  onEscrowMilestonesCountChange(parseInt(e.target.value, 10) || 0)
                }
                className="w-full bg-[#1A1D28] border border-[#262936] rounded-lg p-2.5 text-sm text-white"
              />
            </div>
            {formError && (
              <p role="alert" className="text-xs text-red-400">
                {formError}
              </p>
            )}
            <button
              type="submit"
              className="w-full py-2.5 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-bold text-sm rounded-lg transition-all"
            >
              Deploy Soroban Escrow
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
