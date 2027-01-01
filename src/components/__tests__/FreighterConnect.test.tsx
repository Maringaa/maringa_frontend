import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FreighterConnect } from '../FreighterConnect';

const mockIsConnected = vi.fn();
const mockRequestAccess = vi.fn();
const mockGetNetwork = vi.fn();

vi.mock('@stellar/freighter-api', () => ({
  isConnected: () => mockIsConnected(),
  requestAccess: () => mockRequestAccess(),
  getNetwork: () => mockGetNetwork(),
}));

describe('FreighterConnect', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('connects and displays truncated Stellar address and network', async () => {
    mockIsConnected.mockResolvedValue({ isConnected: true });
    mockRequestAccess.mockResolvedValue({
      address: 'GA6UFPS7BARWOBTLWIG45HE5JK2J5RIIEO47AYRXNXJRV2N5DMIZWUAU',
    });
    mockGetNetwork.mockResolvedValue({ network: 'TESTNET' });

    render(<FreighterConnect />);
    fireEvent.click(screen.getByRole('button', { name: 'Connect Freighter' }));

    await waitFor(() => {
      expect(screen.getByText('GA6U...WUAU')).toBeInTheDocument();
      expect(screen.getByText('(TESTNET)')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTitle('Disconnect Freighter'));
    expect(
      screen.getByRole('button', { name: 'Connect Freighter' }),
    ).toBeInTheDocument();
  });

  it('shows warning when Freighter extension is not detected', async () => {
    mockIsConnected.mockResolvedValue({ isConnected: false });

    render(<FreighterConnect />);
    fireEvent.click(screen.getByRole('button', { name: 'Connect Freighter' }));

    await waitFor(() => {
      expect(
        screen.getByText('Freighter extension not detected'),
      ).toBeInTheDocument();
    });
  });

  it('shows error message when requestAccess returns an error', async () => {
    mockIsConnected.mockResolvedValue({ isConnected: true });
    mockRequestAccess.mockResolvedValue({ error: 'User declined access' });

    render(<FreighterConnect />);
    fireEvent.click(screen.getByRole('button', { name: 'Connect Freighter' }));

    await waitFor(() => {
      expect(screen.getByText('User declined access')).toBeInTheDocument();
    });
  });
});
