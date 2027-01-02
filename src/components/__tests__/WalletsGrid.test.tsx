import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { WalletsGrid } from '../WalletsGrid';
import { Wallet } from '@/types';

const sampleWallets: Wallet[] = [
  {
    id: 'w_treasury_main',
    organizationId: 'org_chidi',
    type: 'TREASURY',
    name: 'Business Cash Wallet',
    stellarAddress: 'GA6UFPS7BARWOBTLWIG45HE5JK2J5RIIEO47AYRXNXJRV2N5DMIZWUAU',
    availableBalance: { NGN: 2500000, USDC: 1200 },
    reservedBalance: { USDC: 500 },
  },
  {
    id: 'w_tax_reserve',
    organizationId: 'org_chidi',
    type: 'TAX',
    name: 'Withholding Tax Reserve',
    stellarAddress: 'GB2...TAX',
    availableBalance: { NGN: 125000 },
    reservedBalance: {},
  },
];

describe('WalletsGrid', () => {
  it('renders NGN/USDC available and locked escrow balances', () => {
    render(<WalletsGrid wallets={sampleWallets} />);

    expect(screen.getByText('Business Cash Wallet')).toBeInTheDocument();
    expect(screen.getByText('Withholding Tax Reserve')).toBeInTheDocument();
    expect(screen.getByText('₦2,500,000')).toBeInTheDocument();
    expect(screen.getByText('$1,200')).toBeInTheDocument();
    expect(screen.getByText('$500')).toBeInTheDocument();
    expect(
      screen.getByText(
        'GA6UFPS7BARWOBTLWIG45HE5JK2J5RIIEO47AYRXNXJRV2N5DMIZWUAU',
      ),
    ).toBeInTheDocument();
  });
});
