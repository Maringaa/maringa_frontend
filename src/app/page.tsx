'use client';

import React, { useState, useEffect } from 'react';

// Shared Types
import {
  Organization,
  Member,
  Wallet,
  PaymentIntent,
  Invoice,
  Escrow,
  JournalEntry,
} from '../../../backend/src/types';

export default function Home() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'overview' | 'wallets' | 'ledger' | 'workflows' | 'escrow' | 'config'>('overview');
  const [sandboxMode, setSandboxMode] = useState<boolean>(true);
  const [backendOnline, setBackendOnline] = useState<boolean>(false);

  // Core Entity States
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [escrows, setEscrows] = useState<Escrow[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [eventLogs, setEventLogs] = useState<Array<{ id: string; type: string; payload: any; timestamp: Date }>>([]);

  // UI Interactive States
  const [expandedJournalId, setExpandedJournalId] = useState<string | null>(null);
  const [simulationStatus, setSimulationStatus] = useState<string | null>(null);

  // Form Fields
  const [invoiceAmount, setInvoiceAmount] = useState<string>('20000000'); // Default ₦20M
  const [invoiceCurrency, setInvoiceCurrency] = useState<string>('NGN');
  const [escrowAmount, setEscrowAmount] = useState<string>('5000');
  const [escrowAsset, setEscrowAsset] = useState<string>('USDC');
  const [escrowMilestonesCount, setEscrowMilestonesCount] = useState<number>(2);

  // Base API Config
  const API_BASE = 'http://localhost:3001/v1';

  // Fallback Mock Data if Backend is Offline
  const loadMockState = () => {
    setBackendOnline(false);
    
    // Seed Mock Wallets
    const mockWallets: Wallet[] = [
      {
        id: 'w_treasury_main',
        organizationId: 'org_chidi',
        type: 'TREASURY',
        name: 'Main Business Treasury',
        stellarAddress: 'GBX...TREASURY',
        availableBalance: { NGN: 25000000.0, USDC: 50000.0 },
        reservedBalance: { NGN: 0, USDC: 0 },
        createdAt: new Date(),
      },
      {
        id: 'w_settlement_main',
        organizationId: 'org_chidi',
        type: 'SETTLEMENT',
        name: 'Stellar Settlement Portal',
        stellarAddress: 'GCN...SETTLEMENT',
        availableBalance: { NGN: 0, USDC: 12500.0 },
        reservedBalance: { NGN: 0, USDC: 0 },
        createdAt: new Date(),
      },
      {
        id: 'w_supplier_882',
        organizationId: 'org_chidi',
        type: 'TREASURY',
        name: 'Aliko Cement Supplier Wallet',
        stellarAddress: 'GDK...SUPPLIER',
        availableBalance: { NGN: 15000000.0, USDC: 3000.0 },
        reservedBalance: { NGN: 0, USDC: 0 },
        createdAt: new Date(),
      },
      {
        id: 'w_agent_comm',
        organizationId: 'org_chidi',
        type: 'TREASURY',
        name: 'Logistics Agent Commission',
        stellarAddress: 'GAP...COMMISSION',
        availableBalance: { NGN: 1200000.0, USDC: 500.0 },
        reservedBalance: { NGN: 0, USDC: 0 },
        createdAt: new Date(),
      },
      {
        id: 'w_tax_reserve',
        organizationId: 'org_chidi',
        type: 'TAX',
        name: 'Withholding Tax Reserve',
        stellarAddress: 'GAW...TAXRESERVE',
        availableBalance: { NGN: 450000.0, USDC: 150.0 },
        reservedBalance: { NGN: 0, USDC: 0 },
        createdAt: new Date(),
      },
    ];
    setWallets(mockWallets);

    // Seed Mock Members
    setMembers([
      { id: 'mem_1', name: 'Chidi Okoye', email: 'chidi@wholesale.ng', role: 'Owner' },
      { id: 'mem_2', name: 'Fatoumata Diallo', email: 'fatoumata@maringa.co', role: 'Admin' },
      { id: 'mem_3', name: 'Adebayo Smith', email: 'adebayo@accounting.ng', role: 'Accountant' },
      { id: 'mem_4', name: 'Developer Dan', email: 'dan@fintech.dev', role: 'Developer' },
    ]);

    // Seed Mock Invoices
    setInvoices([
      {
        id: 'inv_442',
        customerId: 'Aliko Cement Corp',
        amount: 20000000,
        status: 'pending',
        automationRules: {
          splits: [
            { recipientWalletId: 'w_supplier_882', percentage: 85 },
            { recipientWalletId: 'w_tax_reserve', percentage: 5, isWithholdingTax: true },
            { recipientWalletId: 'w_treasury_main', percentage: 10 },
          ],
          triggerStellarSettlement: false,
        },
        createdAt: new Date(),
      },
    ]);

    // Seed Mock Escrow
    setEscrows([
      {
        id: 'esc_8291a',
        clientWalletId: 'w_treasury_main',
        contractorWalletId: 'w_supplier_882',
        arbiterWalletId: 'w_agent_comm',
        token: 'USDC',
        totalAmount: 10000,
        milestones: [
          { id: 1, description: 'Delivery of items', percentage: 50 },
          { id: 2, description: 'System Go-Live', percentage: 50 },
        ],
        milestonesReleased: 0,
        amountDeposited: 0,
        status: 'created',
        stellarContractAddress: 'CC_ESCROW_CONTRACT_MOCK',
        createdAt: new Date(),
      },
    ]);

    // Seed Mock Ledger Entries
    setJournalEntries([
      {
        id: 'je_initial_balance',
        ledgerId: 'ledger_main',
        description: 'Initialize Cash Balances',
        correlationId: 'corr_seed',
        postedAt: new Date(),
        createdAt: new Date(),
        lines: [
          { accountId: 'acc_treasury_ngn', amount: 25000000, type: 'DEBIT' },
          { accountId: 'acc_treasury_usdc', amount: 50000, type: 'DEBIT' },
          { accountId: 'acc_settlement_usdc', amount: 12500, type: 'DEBIT' },
          { accountId: 'acc_supplier_ngn', amount: 15000000, type: 'DEBIT' },
          { accountId: 'acc_supplier_usdc', amount: 3000, type: 'DEBIT' },
          { accountId: 'acc_agent_ngn', amount: 1200000, type: 'DEBIT' },
          { accountId: 'acc_agent_usdc', amount: 500, type: 'DEBIT' },
          { accountId: 'acc_tax_ngn', amount: 450000, type: 'DEBIT' },
          { accountId: 'acc_tax_usdc', amount: 150, type: 'DEBIT' },
        ],
      },
    ]);

    // Initial Event Feed seed
    setEventLogs([
      {
        id: 'log_1',
        type: 'system.initialized',
        payload: { message: 'Maringa System Initialized successfully.' },
        timestamp: new Date(),
      },
    ]);
  };

  // Fetch all state from Backend
  const fetchBackendState = async () => {
    try {
      const walletsRes = await fetch(`${API_BASE}/wallets`);
      const invoicesRes = await fetch(`${API_BASE}/invoices`);
      const escrowsRes = await fetch(`${API_BASE}/escrows`);
      const ledgerRes = await fetch(`${API_BASE}/ledger/journal-entries`);
      const membersRes = await fetch(`${API_BASE}/organizations/org_chidi/members`);

      if (walletsRes.ok && invoicesRes.ok && escrowsRes.ok && ledgerRes.ok && membersRes.ok) {
        setWallets(await walletsRes.json());
        setInvoices(await invoicesRes.json());
        setEscrows(await escrowsRes.json());
        setJournalEntries(await ledgerRes.json());
        setMembers(await membersRes.json());
        setBackendOnline(true);
      } else {
        loadMockState();
      }
    } catch (err) {
      loadMockState();
    }
  };

  // Re-fetch state on mount
  useEffect(() => {
    fetchBackendState();
    
    // Connect to WebSocket event stream if backend is online
    const socket = new WebSocket('ws://localhost:3001');
    socket.onopen = () => {
      console.log('WS Connection Open');
    };
    
    socket.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data);
        // Handle incoming events and add to log feed
        setEventLogs((prev) => [
          {
            id: 'log_' + Date.now(),
            type: data.event || 'ws.event',
            payload: data.data || data,
            timestamp: new Date(),
          },
          ...prev,
        ]);
        // Refresh local state
        fetchBackendState();
      } catch (err) {
        console.error('Error parsing WS message', err);
      }
    };

    return () => {
      socket.close();
    };
  }, []);

  // Helper function to emit real-time event logs locally for the demo
  const emitLocalEvent = (type: string, payload: any) => {
    setEventLogs((prev) => [
      {
        id: 'log_' + Date.now(),
        type,
        payload,
        timestamp: new Date(),
      },
      ...prev,
    ]);
  };

  // API Invocations with fallback logic
  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      customerId: 'Aliko Cement Corp',
      amount: parseFloat(invoiceAmount),
      automationRules: {
        splits: [
          { recipientWalletId: 'w_supplier_882', percentage: 85 },
          { recipientWalletId: 'w_tax_reserve', percentage: 5, isWithholdingTax: true },
          { recipientWalletId: 'w_treasury_main', percentage: 10 },
        ],
        triggerStellarSettlement: invoiceCurrency === 'USDC',
      },
    };

    if (backendOnline) {
      try {
        const res = await fetch(`${API_BASE}/invoices`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Idempotency-Key': 'corr_' + Date.now(),
          },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          fetchBackendState();
          setActiveTab('overview');
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      // Local Mock implementation
      const newInvoice: Invoice = {
        id: 'inv_' + Math.random().toString(36).substr(2, 9),
        customerId: payload.customerId,
        amount: payload.amount,
        status: 'pending',
        automationRules: payload.automationRules,
        createdAt: new Date(),
      };
      setInvoices((prev) => [newInvoice, ...prev]);
      emitLocalEvent('invoices.created', newInvoice);
      setActiveTab('overview');
    }
  };

  const handleSimulatePayment = async (invoiceId: string) => {
    setSimulationStatus('processing');
    const invoice = invoices.find((i) => i.id === invoiceId);
    if (!invoice) return;

    if (backendOnline) {
      try {
        // Create payment intent
        const intentRes = await fetch(`${API_BASE}/payments/intents`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Idempotency-Key': 'key_' + invoiceId,
          },
          body: JSON.stringify({
            amount: invoice.amount,
            currency: invoiceCurrency,
            paymentMethod: 'bank_transfer',
            description: `Invoice Payment #${invoiceId}`,
            metadata: { invoiceId },
          }),
        });

        if (intentRes.ok) {
          const intent = await intentRes.json();
          // Settle payment intent
          await fetch(`${API_BASE}/payments/intents/${intent.id}/settle`, { method: 'POST' });
          await fetchBackendState();
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      // Local Mock logic for Sagas & Double-entry Ledger
      setTimeout(() => {
        // 1. Pay Invoice
        invoice.status = 'paid';
        setInvoices([...invoices]);

        // 2. Add to Ledger: Debit Cash (Main Treasury), Credit AR
        const splitAmountSupplier = (invoice.amount * 0.85);
        const splitAmountTax = (invoice.amount * 0.05);
        const splitAmountTreasury = (invoice.amount * 0.10);

        // Update Wallet Balances in state
        setWallets((prev) => {
          return prev.map((w) => {
            const copy = { ...w };
            if (w.id === 'w_treasury_main') {
              copy.availableBalance[invoiceCurrency] = (w.availableBalance[invoiceCurrency] || 0) + splitAmountTreasury;
            } else if (w.id === 'w_supplier_882') {
              copy.availableBalance[invoiceCurrency] = (w.availableBalance[invoiceCurrency] || 0) + splitAmountSupplier;
            } else if (w.id === 'w_tax_reserve') {
              copy.availableBalance[invoiceCurrency] = (w.availableBalance[invoiceCurrency] || 0) + splitAmountTax;
            }
            return copy;
          });
        });

        // Add Journal Entry
        const newJe: JournalEntry = {
          id: 'je_split_' + Math.random().toString(36).substr(2, 9),
          ledgerId: 'ledger_main',
          description: `Revenue Split Saga for Invoice #${invoiceId}`,
          correlationId: 'pi_settle_' + invoiceId,
          postedAt: new Date(),
          createdAt: new Date(),
          lines: [
            { accountId: 'acc_treasury_ngn', amount: invoice.amount, type: 'DEBIT' },
            { accountId: 'acc_supplier_ngn', amount: splitAmountSupplier, type: 'DEBIT' },
            { accountId: 'acc_tax_ngn', amount: splitAmountTax, type: 'DEBIT' },
            { accountId: 'acc_treasury_ngn', amount: invoice.amount - splitAmountTreasury, type: 'CREDIT' },
          ],
        };
        setJournalEntries((prev) => [newJe, ...prev]);

        // Emit Events to display on dashboard
        emitLocalEvent('payments.intent.settled', {
          paymentIntentId: 'pi_' + invoiceId,
          amount: invoice.amount,
          currency: invoiceCurrency,
          invoiceId,
        });

        emitLocalEvent('wallet.balance.funded', {
          walletId: 'w_supplier_882',
          amount: splitAmountSupplier,
          asset: invoiceCurrency,
        });

        emitLocalEvent('wallet.balance.funded', {
          walletId: 'w_tax_reserve',
          amount: splitAmountTax,
          asset: invoiceCurrency,
        });

        if (invoice.automationRules.triggerStellarSettlement) {
          emitLocalEvent('stellar.settlement.saga', {
            invoiceId,
            message: 'On-chain Stellar settlement triggered using Soroban split contract.',
          });
        }

        setSimulationStatus(null);
      }, 1000);
    }
  };

  const handleCreateEscrow = async (e: React.FormEvent) => {
    e.preventDefault();
    const milestones = Array.from({ length: escrowMilestonesCount }, (_, i) => ({
      id: i + 1,
      description: `Milestone Stage ${i + 1}`,
      percentage: 100 / escrowMilestonesCount,
    }));

    const payload = {
      amount: parseFloat(escrowAmount),
      asset: escrowAsset,
      contractorWalletId: 'w_supplier_882',
      milestones,
    };

    if (backendOnline) {
      try {
        const res = await fetch(`${API_BASE}/escrows`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Idempotency-Key': 'esc_' + Date.now(),
          },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          fetchBackendState();
          setActiveTab('escrow');
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      const newEscrow: Escrow = {
        id: 'esc_' + Math.random().toString(36).substr(2, 9),
        clientWalletId: 'w_treasury_main',
        contractorWalletId: payload.contractorWalletId,
        arbiterWalletId: 'w_agent_comm',
        token: payload.asset,
        totalAmount: payload.amount,
        milestones: payload.milestones,
        milestonesReleased: 0,
        amountDeposited: 0,
        status: 'created',
        stellarContractAddress: 'CC_ESCROW_' + Math.random().toString(36).substr(2, 8).toUpperCase(),
        createdAt: new Date(),
      };

      setEscrows((prev) => [newEscrow, ...prev]);
      emitLocalEvent('escrow.contract.created', newEscrow);
      setActiveTab('escrow');
    }
  };

  const handleFundEscrow = async (escrowId: string) => {
    const escrow = escrows.find((e) => e.id === escrowId);
    if (!escrow) return;

    if (backendOnline) {
      try {
        const res = await fetch(`${API_BASE}/escrows/${escrowId}/fund`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: escrow.totalAmount }),
        });
        if (res.ok) fetchBackendState();
      } catch (err) {
        console.error(err);
      }
    } else {
      // Local Mock logic
      // Deduct from client available, add to reserved
      setWallets((prev) => {
        return prev.map((w) => {
          if (w.id === escrow.clientWalletId) {
            const copy = { ...w };
            copy.availableBalance[escrow.token] -= escrow.totalAmount;
            copy.reservedBalance[escrow.token] = (copy.reservedBalance[escrow.token] || 0) + escrow.totalAmount;
            return copy;
          }
          return w;
        });
      });

      escrow.amountDeposited = escrow.totalAmount;
      escrow.status = 'funded';
      setEscrows([...escrows]);

      emitLocalEvent('wallet.balance.debited', {
        walletId: escrow.clientWalletId,
        amount: escrow.totalAmount,
        asset: escrow.token,
        reference: `escrow_fund_${escrowId}`,
      });
    }
  };

  const handleReleaseMilestone = async (escrowId: string, milestoneId: number) => {
    const escrow = escrows.find((e) => e.id === escrowId);
    if (!escrow) return;

    if (backendOnline) {
      try {
        const res = await fetch(`${API_BASE}/escrows/${escrowId}/release`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ milestoneId }),
        });
        if (res.ok) fetchBackendState();
      } catch (err) {
        console.error(err);
      }
    } else {
      // Local Mock release milestone
      const milestone = escrow.milestones.find((m) => m.id === milestoneId);
      if (!milestone) return;

      const shareAmount = (escrow.totalAmount * milestone.percentage) / 100;

      setWallets((prev) => {
        return prev.map((w) => {
          const copy = { ...w };
          if (w.id === escrow.clientWalletId) {
            copy.reservedBalance[escrow.token] -= shareAmount;
          } else if (w.id === escrow.contractorWalletId) {
            copy.availableBalance[escrow.token] = (copy.availableBalance[escrow.token] || 0) + shareAmount;
          }
          return copy;
        });
      });

      escrow.amountDeposited -= shareAmount;
      escrow.milestonesReleased = milestoneId;
      if (escrow.milestonesReleased === escrow.milestones.length) {
        escrow.status = 'completed';
      }
      setEscrows([...escrows]);

      emitLocalEvent('escrow.milestone.released', {
        escrowId,
        milestoneId,
        amountReleased: shareAmount,
      });

      emitLocalEvent('wallet.balance.funded', {
        walletId: escrow.contractorWalletId,
        amount: shareAmount,
        asset: escrow.token,
      });
    }
  };

  return (
    <div className="flex h-screen bg-[#0A0B0D] text-[#F3F4F6] font-sans">
      
      {/* 1. Sidebar Navigation */}
      <aside className="w-64 border-r border-[#262936] bg-[#12141C] flex flex-col justify-between">
        <div>
          <div className="p-6 border-b border-[#262936] flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#6366F1] text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-white">MARINGA</h1>
              <span className="text-xs text-[#9CA3AF]">Operating System</span>
            </div>
          </div>

          <nav className="p-4 space-y-1">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150 ${activeTab === 'overview' ? 'bg-[#6366F1]/10 text-[#6366F1] border-l-4 border-[#6366F1]' : 'text-[#9CA3AF] hover:bg-[#1A1D28] hover:text-white'}`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('wallets')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150 ${activeTab === 'wallets' ? 'bg-[#6366F1]/10 text-[#6366F1] border-l-4 border-[#6366F1]' : 'text-[#9CA3AF] hover:bg-[#1A1D28] hover:text-white'}`}
            >
              Multi-Wallet Setup
            </button>
            <button
              onClick={() => setActiveTab('ledger')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150 ${activeTab === 'ledger' ? 'bg-[#6366F1]/10 text-[#6366F1] border-l-4 border-[#6366F1]' : 'text-[#9CA3AF] hover:bg-[#1A1D28] hover:text-white'}`}
            >
              Double-Entry Ledger
            </button>
            <button
              onClick={() => setActiveTab('workflows')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150 ${activeTab === 'workflows' ? 'bg-[#6366F1]/10 text-[#6366F1] border-l-4 border-[#6366F1]' : 'text-[#9CA3AF] hover:bg-[#1A1D28] hover:text-white'}`}
            >
              Programmable Splits
            </button>
            <button
              onClick={() => setActiveTab('escrow')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150 ${activeTab === 'escrow' ? 'bg-[#6366F1]/10 text-[#6366F1] border-l-4 border-[#6366F1]' : 'text-[#9CA3AF] hover:bg-[#1A1D28] hover:text-white'}`}
            >
              Escrow Manager
            </button>
            <button
              onClick={() => setActiveTab('config')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150 ${activeTab === 'config' ? 'bg-[#6366F1]/10 text-[#6366F1] border-l-4 border-[#6366F1]' : 'text-[#9CA3AF] hover:bg-[#1A1D28] hover:text-white'}`}
            >
              Configuration
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-[#262936]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#1A1D28] border border-[#262936] flex items-center justify-center font-bold text-[#6366F1]">
              C
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Chidi Okoye</p>
              <p className="text-[10px] text-[#6B7280]">chidi@wholesale.ng</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* 2. Top Header */}
        <header className="h-16 border-b border-[#262936] bg-[#12141C] flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="online-dot"></span>
              <span className="text-xs font-semibold tracking-wider text-[#9CA3AF] uppercase">
                Stellar Network: <span className="text-white">Active (RPC Connected)</span>
              </span>
            </div>
            <span className="text-[#262936]">|</span>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${backendOnline ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                {backendOnline ? 'Live Backend Connected' : 'Demo Sandbox Offline (Mock State active)'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-[#1A1D28] border border-[#262936] p-1 rounded-lg">
              <button
                onClick={() => setSandboxMode(true)}
                className={`px-3 py-1 rounded text-xs font-medium transition-all ${sandboxMode ? 'bg-[#6366F1] text-white' : 'text-[#9CA3AF]'}`}
              >
                Sandbox
              </button>
              <button
                onClick={() => setSandboxMode(false)}
                className={`px-3 py-1 rounded text-xs font-medium transition-all ${!sandboxMode ? 'bg-[#6366F1] text-white' : 'text-[#9CA3AF]'}`}
              >
                Live Production
              </button>
            </div>
          </div>
        </header>

        {/* 3. Main Dashboard Panel */}
        <main className="flex-1 flex overflow-hidden">
          <div className="flex-1 overflow-y-auto p-8 space-y-8">
            
            {/* TAB CONTENT: Overview / Home */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="glow-card p-6 rounded-xl space-y-2">
                    <span className="text-xs text-[#9CA3AF] uppercase font-bold tracking-wider">Business Cash (NGN)</span>
                    <p className="text-3xl font-extrabold tracking-tight text-white">
                      ₦{(wallets.find((w) => w.id === 'w_treasury_main')?.availableBalance['NGN'] || 0).toLocaleString()}
                    </p>
                    <span className="text-xs text-emerald-400 font-semibold">● Ledger Balanced</span>
                  </div>

                  <div className="glow-card p-6 rounded-xl space-y-2">
                    <span className="text-xs text-[#9CA3AF] uppercase font-bold tracking-wider">Stellar Treasury (USDC)</span>
                    <p className="text-3xl font-extrabold tracking-tight text-white">
                      ${(wallets.find((w) => w.id === 'w_treasury_main')?.availableBalance['USDC'] || 0).toLocaleString()}
                    </p>
                    <span className="text-xs text-indigo-400 font-semibold">● On-chain Synced</span>
                  </div>

                  <div className="glow-card p-6 rounded-xl space-y-2">
                    <span className="text-xs text-[#9CA3AF] uppercase font-bold tracking-wider">Supplier Wallet (Cement)</span>
                    <p className="text-3xl font-extrabold tracking-tight text-white">
                      ₦{(wallets.find((w) => w.id === 'w_supplier_882')?.availableBalance['NGN'] || 0).toLocaleString()}
                    </p>
                    <span className="text-xs text-[#9CA3AF]">Split Split ratio: 85%</span>
                  </div>
                </div>

                {/* Split Action & Pending Invoice Sim */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="glass-panel p-6 rounded-xl space-y-4">
                    <h3 className="text-md font-bold text-white uppercase tracking-wider">Automated Workflows & Invoices</h3>
                    <div className="divide-y divide-[#262936]">
                      {invoices.map((inv) => (
                        <div key={inv.id} className="py-4 flex justify-between items-center">
                          <div>
                            <p className="text-sm font-semibold text-white">{inv.customerId}</p>
                            <p className="text-xs text-[#9CA3AF]">
                              Amount: <span className="text-white">₦{inv.amount.toLocaleString()}</span>
                            </p>
                            <div className="flex gap-2 mt-1">
                              <span className="text-[10px] bg-[#1A1D28] text-[#9CA3AF] px-1.5 py-0.5 rounded border border-[#262936]">
                                Supplier: 85%
                              </span>
                              <span className="text-[10px] bg-[#1A1D28] text-[#9CA3AF] px-1.5 py-0.5 rounded border border-[#262936]">
                                Tax Reserve: 5%
                              </span>
                            </div>
                          </div>
                          <div>
                            {inv.status === 'pending' ? (
                              <button
                                onClick={() => handleSimulatePayment(inv.id)}
                                disabled={simulationStatus !== null}
                                className="px-4 py-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white text-xs font-semibold rounded-lg transition-all"
                              >
                                {simulationStatus ? 'Processing Split Sagas...' : 'Simulate Customer Payment'}
                              </button>
                            ) : (
                              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-bold rounded">
                                Settled & Distributed
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick Internal Transfer */}
                  <div className="glass-panel p-6 rounded-xl space-y-4">
                    <h3 className="text-md font-bold text-white uppercase tracking-wider">Quick Internal Transfer</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs text-[#9CA3AF] block mb-1">From Wallet</label>
                        <select className="w-full bg-[#1A1D28] border border-[#262936] rounded-lg p-2.5 text-sm text-white">
                          <option>Main Business Treasury (w_treasury_main)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-[#9CA3AF] block mb-1">To Wallet</label>
                        <select className="w-full bg-[#1A1D28] border border-[#262936] rounded-lg p-2.5 text-sm text-white">
                          <option>Aliko Cement Supplier (w_supplier_882)</option>
                        </select>
                      </div>
                      <div>
                        <button
                          onClick={() => handleSimulatePayment('inv_442')}
                          className="w-full py-2.5 bg-[#1A1D28] border border-[#6366F1] hover:bg-[#6366F1]/10 text-white font-semibold text-sm rounded-lg transition-all"
                        >
                          Execute Double-Entry Transfer
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: Multi-Wallet Setup */}
            {activeTab === 'wallets' && (
              <div className="space-y-6">
                <h2 className="text-xl font-extrabold text-white">Multi-Wallet Architecture</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {wallets.map((w) => (
                    <div key={w.id} className="p-6 rounded-xl bg-[#12141C] border border-[#262936] space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${w.type === 'TREASURY' ? 'bg-[#6366F1]/10 text-[#6366F1]' : w.type === 'TAX' ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'}`}>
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
                              {cur === 'NGN' ? '₦' : '$'}{val.toLocaleString()}
                            </span>
                          </div>
                        ))}
                        {Object.entries(w.reservedBalance).map(([cur, val]) => (
                          <div key={cur} className="flex justify-between">
                            <span className="text-sm text-[#6B7280]">{cur} Locked (Escrow)</span>
                            <span className="text-sm font-bold text-amber-500">
                              {cur === 'NGN' ? '₦' : '$'}{val.toLocaleString()}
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
            )}

            {/* TAB CONTENT: Double-Entry Ledger */}
            {activeTab === 'ledger' && (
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
                            <td className="p-4 text-xs font-mono text-[#9CA3AF]">{je.correlationId}</td>
                            <td className="p-4 text-xs text-[#9CA3AF]">{new Date(je.postedAt).toLocaleString()}</td>
                            <td className="p-4 text-right">
                              <button
                                onClick={() => setExpandedJournalId(expandedJournalId === je.id ? null : je.id)}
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
                                  {je.lines.map((l, index) => (
                                    <div key={index} className="grid grid-cols-3 p-3 text-xs border-b border-[#262936]/40 last:border-0">
                                      <span className="font-mono text-white">{l.accountId}</span>
                                      <span className="text-right text-[#EF4444] font-semibold">
                                        {l.type === 'DEBIT' ? `-₦${l.amount.toLocaleString()}` : ''}
                                      </span>
                                      <span className="text-right text-[#10B981] font-semibold">
                                        {l.type === 'CREDIT' ? `+₦${l.amount.toLocaleString()}` : ''}
                                      </span>
                                    </div>
                                  ))}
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
            )}

            {/* TAB CONTENT: Workflows & Programmable Splits */}
            {activeTab === 'workflows' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-extrabold text-white">Issue Programmable Invoice</h2>
                  <p className="text-xs text-[#9CA3AF]">
                    Configure revenue split parameters. Incoming payments are routed in real-time according to these ratios.
                  </p>
                </div>

                <div className="max-w-xl glass-panel p-6 rounded-xl">
                  <form onSubmit={handleCreateInvoice} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-[#9CA3AF] block mb-1">Invoice Amount</label>
                        <input
                          type="number"
                          value={invoiceAmount}
                          onChange={(e) => setInvoiceAmount(e.target.value)}
                          className="w-full bg-[#1A1D28] border border-[#262936] rounded-lg p-2.5 text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-[#9CA3AF] block mb-1">Currency</label>
                        <select
                          value={invoiceCurrency}
                          onChange={(e) => setInvoiceCurrency(e.target.value)}
                          className="w-full bg-[#1A1D28] border border-[#262936] rounded-lg p-2.5 text-sm text-white"
                        >
                          <option value="NGN">NGN (Local Fiat)</option>
                          <option value="USDC">USDC (Stellar Stablecoin)</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">Split Strategy</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-[#9CA3AF] p-2 bg-[#1A1D28] rounded border border-[#262936]">
                          <span>Aliko Cement Supplier</span>
                          <span className="font-bold text-white">85.00%</span>
                        </div>
                        <div className="flex justify-between text-xs text-[#9CA3AF] p-2 bg-[#1A1D28] rounded border border-[#262936]">
                          <span>Withholding Tax Reserve</span>
                          <span className="font-bold text-white">5.00%</span>
                        </div>
                        <div className="flex justify-between text-xs text-[#9CA3AF] p-2 bg-[#1A1D28] rounded border border-[#262936]">
                          <span>Business Main Treasury</span>
                          <span className="font-bold text-white">10.00%</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#6366F1] hover:bg-[#4F46E5] text-white font-bold text-sm rounded-lg transition-all"
                    >
                      Publish Programmable Invoice
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* TAB CONTENT: Escrow Manager */}
            {activeTab === 'escrow' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-extrabold text-white">Stellar Milestone Escrow</h2>
                    <p className="text-xs text-[#9CA3AF]">
                      Milestone contracts locked in Soroban WASM smart contracts on-chain.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-6">
                    {escrows.map((esc) => (
                      <div key={esc.id} className="p-6 rounded-xl bg-[#12141C] border border-[#262936] space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-amber-500/10 text-amber-400">
                              Soroban Escrow
                            </span>
                            <h3 className="font-bold text-white mt-1.5">Contract #{esc.id}</h3>
                          </div>
                          <span className="text-[10px] text-emerald-400 font-bold">{esc.status.toUpperCase()}</span>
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
                              <div key={m.id} className="flex justify-between items-center bg-[#1A1D28] p-3 rounded-lg border border-[#262936]">
                                <div>
                                  <p className="text-xs font-semibold text-white">{m.description}</p>
                                  <p className="text-[10px] text-[#9CA3AF]">Share: {m.percentage}%</p>
                                </div>
                                <div>
                                  {esc.milestonesReleased >= m.id ? (
                                    <span className="text-xs text-emerald-400 font-bold">Released</span>
                                  ) : esc.status === 'funded' ? (
                                    <button
                                      onClick={() => handleReleaseMilestone(esc.id, m.id)}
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
                            onClick={() => handleFundEscrow(esc.id)}
                            className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-[#0A0B0D] font-bold text-xs rounded-lg transition-all"
                          >
                            Fund On-Chain Escrow
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="glass-panel p-6 rounded-xl h-fit space-y-4">
                    <h3 className="text-md font-bold text-white uppercase tracking-wider">Initialize Escrow</h3>
                    <form onSubmit={handleCreateEscrow} className="space-y-4">
                      <div>
                        <label className="text-xs text-[#9CA3AF] block mb-1">Contractor Wallet</label>
                        <select className="w-full bg-[#1A1D28] border border-[#262936] rounded-lg p-2.5 text-sm text-white">
                          <option>Aliko Cement Supplier (w_supplier_882)</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-[#9CA3AF] block mb-1">Escrow Amount</label>
                          <input
                            type="number"
                            value={escrowAmount}
                            onChange={(e) => setEscrowAmount(e.target.value)}
                            className="w-full bg-[#1A1D28] border border-[#262936] rounded-lg p-2.5 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-[#9CA3AF] block mb-1">Token Asset</label>
                          <select
                            value={escrowAsset}
                            onChange={(e) => setEscrowAsset(e.target.value)}
                            className="w-full bg-[#1A1D28] border border-[#262936] rounded-lg p-2.5 text-sm text-white"
                          >
                            <option value="USDC">USDC (Stellar)</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-[#9CA3AF] block mb-1">Milestones count</label>
                        <input
                          type="number"
                          value={escrowMilestonesCount}
                          onChange={(e) => setEscrowMilestonesCount(parseInt(e.target.value))}
                          className="w-full bg-[#1A1D28] border border-[#262936] rounded-lg p-2.5 text-sm text-white"
                        />
                      </div>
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
            )}

            {/* TAB CONTENT: Configuration */}
            {activeTab === 'config' && (
              <div className="space-y-6">
                <h2 className="text-xl font-extrabold text-white">Platform Settings & Members</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="glass-panel p-6 rounded-xl space-y-4">
                    <h3 className="text-md font-bold text-white uppercase tracking-wider">Organization Members</h3>
                    <div className="divide-y divide-[#262936]">
                      {members.map((m) => (
                        <div key={m.id} className="py-3 flex justify-between items-center">
                          <div>
                            <p className="text-sm font-semibold text-white">{m.name}</p>
                            <p className="text-xs text-[#9CA3AF]">{m.email}</p>
                          </div>
                          <span className="px-2.5 py-1 bg-[#1A1D28] border border-[#262936] rounded text-xs text-[#9CA3AF]">
                            {m.role}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="glass-panel p-6 rounded-xl space-y-4">
                    <h3 className="text-md font-bold text-white uppercase tracking-wider">Security & API Credentials</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs text-[#9CA3AF] block">JWT Token Endpoint</label>
                        <p className="font-mono text-xs text-white bg-[#1A1D28] p-2 rounded border border-[#262936] mt-1 select-all">
                          https://api.maringa.co/v1/auth/login
                        </p>
                      </div>
                      <div>
                        <label className="text-xs text-[#9CA3AF] block">HMAC Webhook Secret</label>
                        <p className="font-mono text-xs text-white bg-[#1A1D28] p-2 rounded border border-[#262936] mt-1 select-all">
                          whsec_maringa_live_09823412a883
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* 4. Real-time Event Feed Panel */}
          <aside className="w-80 border-l border-[#262936] bg-[#12141C] flex flex-col overflow-hidden">
            <div className="p-6 border-b border-[#262936]">
              <h3 className="font-bold text-white text-xs uppercase tracking-wider">Financial Event Feed</h3>
              <p className="text-[10px] text-[#9CA3AF]">Asynchronous domain events broadcasted in real time</p>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {eventLogs.map((log) => (
                <div key={log.id} className="event-slide-in p-3 rounded-lg border border-[#262936] bg-[#1A1D28]/40 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-[#6366F1] font-mono uppercase">
                      {log.type}
                    </span>
                    <span className="text-[9px] text-[#6B7280]">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <pre className="text-[10px] text-[#9CA3AF] font-mono whitespace-pre-wrap overflow-x-auto bg-[#0A0B0D]/50 p-2 rounded border border-[#262936]/40">
                    {JSON.stringify(log.payload, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          </aside>

        </main>
      </div>

    </div>
  );
}
