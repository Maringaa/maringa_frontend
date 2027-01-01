'use client';

import React from 'react';
import { JournalEntry } from '@/types';

interface LedgerInspectorProps {
  journalEntries: JournalEntry[];
  expandedJournalId: string | null;
  onToggleExpand: (id: string) => void;
}

export function LedgerInspector({
  journalEntries,
  expandedJournalId,
  onToggleExpand,
}: LedgerInspectorProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-white">Double-Entry Ledger</h2>
        <p className="text-xs text-[#9CA3AF]">
          Immutable accounting trail where total debits must equal total credits.
        </p>
      </div>

      <div className="glass-panel rounded-xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#1A1D28] border-b border-[#262936] text-xs font-bold text-[#9CA3AF] uppercase">
              <th className="p-4">Journal ID</th>
              <th className="p-4">Description</th>
              <th className="p-4">Correlation Key</th>
              <th className="p-4">Posted Date</th>
              <th className="p-4 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#262936] text-sm">
            {journalEntries.map((je) => (
              <React.Fragment key={je.id}>
                <tr className="hover:bg-[#12141C] transition-colors">
                  <td className="p-4 font-mono text-white text-xs">{je.id}</td>
                  <td className="p-4 font-medium">{je.description}</td>
                  <td className="p-4 text-xs font-mono text-[#9CA3AF]">
                    {je.correlationId}
                  </td>
                  <td className="p-4 text-xs text-[#9CA3AF]">
                    {new Date(je.postedAt).toLocaleString()}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => onToggleExpand(je.id)}
                      className="text-[#6366F1] hover:underline text-xs font-semibold"
                    >
                      {expandedJournalId === je.id ? 'Collapse' : 'Inspect Path'}
                    </button>
                  </td>
                </tr>
                {expandedJournalId === je.id && (
                  <tr className="bg-[#1A1D28]/30">
                    <td colSpan={5} className="p-4">
                      <div className="border border-[#262936] rounded-lg overflow-hidden bg-[#12141C]">
                        <div className="grid grid-cols-3 p-3 bg-[#1A1D28] text-xs font-bold text-[#9CA3AF] border-b border-[#262936]">
                          <span>Account Code</span>
                          <span className="text-right">Debit</span>
                          <span className="text-right">Credit</span>
                        </div>
                        {je.lines.map((l, index) => {
                          const symbol = l.accountId.toUpperCase().includes('USDC')
                            ? '$'
                            : '₦';
                          return (
                            <div
                              key={index}
                              className="grid grid-cols-3 p-3 text-xs border-b border-[#262936]/40 last:border-0"
                            >
                              <span className="font-mono text-white">{l.accountId}</span>
                              <span className="text-right text-[#EF4444] font-semibold">
                                {l.type === 'DEBIT'
                                  ? `-${symbol}${l.amount.toLocaleString()}`
                                  : ''}
                              </span>
                              <span className="text-right text-[#10B981] font-semibold">
                                {l.type === 'CREDIT'
                                  ? `+${symbol}${l.amount.toLocaleString()}`
                                  : ''}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
