import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { EscrowManager } from '../EscrowManager';
import { Escrow } from '@/types';

const sampleEscrows: Escrow[] = [
  {
    id: 'esc_101',
    clientAddress: 'w_treasury_main',
    contractorAddress: 'w_supplier_882',
    arbiterAddress: 'w_agent_comm',
    token: 'USDC',
    totalAmount: 1000,
    amountDeposited: 1000,
    milestonesReleased: 1,
    status: 'funded',
    milestones: [
      { id: 1, description: 'Initial Delivery', percentage: 50 },
      { id: 2, description: 'Final Sign-off', percentage: 50 },
    ],
  },
];

describe('EscrowManager', () => {
  it('renders milestones and triggers release callback for pending milestone', () => {
    const onRelease = vi.fn();
    render(
      <EscrowManager
        escrows={sampleEscrows}
        escrowAmount="1000"
        escrowAsset="USDC"
        escrowMilestonesCount={2}
        onEscrowAmountChange={vi.fn()}
        onEscrowAssetChange={vi.fn()}
        onEscrowMilestonesCountChange={vi.fn()}
        onCreateEscrow={vi.fn()}
        onFundEscrow={vi.fn()}
        onReleaseMilestone={onRelease}
      />,
    );

    expect(screen.getByText('Contract #esc_101')).toBeInTheDocument();
    expect(screen.getByText('Released')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Approve & Release' }));
    expect(onRelease).toHaveBeenCalledWith('esc_101', 2);
  });

  it('blocks submission and shows alert when escrow amount is non-positive', () => {
    const onCreate = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(
      <EscrowManager
        escrows={sampleEscrows}
        escrowAmount="0"
        escrowAsset="USDC"
        escrowMilestonesCount={2}
        onEscrowAmountChange={vi.fn()}
        onEscrowAssetChange={vi.fn()}
        onEscrowMilestonesCountChange={vi.fn()}
        onCreateEscrow={onCreate}
        onFundEscrow={vi.fn()}
        onReleaseMilestone={vi.fn()}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Deploy Soroban Escrow' }),
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Escrow amount must be greater than 0.',
    );
    expect(onCreate).not.toHaveBeenCalled();
  });
});
