import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { LedgerInspector } from '../LedgerInspector';
import { JournalEntry } from '@/types';

const sampleEntries: JournalEntry[] = [
  {
    id: 'je_001',
    description: 'Invoice Settlement #442',
    correlationId: 'corr_abc',
    postedAt: '2026-07-10T10:00:00Z',
    lines: [
      { accountId: '1000-TREASURY-NGN', type: 'DEBIT', amount: 150000 },
      { accountId: '4000-REVENUE-NGN', type: 'CREDIT', amount: 150000 },
    ],
  },
];

describe('LedgerInspector', () => {
  it('renders journal entries and expands debit/credit lines', () => {
    const onToggle = vi.fn();
    const { rerender } = render(
      <LedgerInspector
        journalEntries={sampleEntries}
        expandedJournalId={null}
        onToggleExpand={onToggle}
      />,
    );

    expect(screen.getByText('je_001')).toBeInTheDocument();
    expect(screen.getByText('Invoice Settlement #442')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Inspect Path' }));
    expect(onToggle).toHaveBeenCalledWith('je_001');

    rerender(
      <LedgerInspector
        journalEntries={sampleEntries}
        expandedJournalId="je_001"
        onToggleExpand={onToggle}
      />,
    );

    expect(screen.getByText('1000-TREASURY-NGN')).toBeInTheDocument();
    expect(screen.getByText('-₦150,000')).toBeInTheDocument();
    expect(screen.getByText('+₦150,000')).toBeInTheDocument();
  });

  it('displays $ currency symbol for USDC accounts', () => {
    const usdcEntry: JournalEntry[] = [
      {
        id: 'je_usdc',
        description: 'Stellar USDC Split',
        correlationId: 'corr_usdc',
        postedAt: '2026-07-10T10:00:00Z',
        lines: [
          { accountId: '1000-TREASURY-USDC', type: 'DEBIT', amount: 500 },
          { accountId: '1000-SUPPLIER-USDC', type: 'CREDIT', amount: 500 },
        ],
      },
    ];

    render(
      <LedgerInspector
        journalEntries={usdcEntry}
        expandedJournalId="je_usdc"
        onToggleExpand={vi.fn()}
      />,
    );

    expect(screen.getByText('-$500')).toBeInTheDocument();
    expect(screen.getByText('+$500')).toBeInTheDocument();
  });
});
