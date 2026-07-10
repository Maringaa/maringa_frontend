# Maringa: Business Operations Dashboard (Next.js Frontend)

This is the interactive frontend dashboard for Maringa. It provides finance managers, accountants, and operators with a unified workspace to manage multi-currency wallets, monitor real-time ledger audits, coordinate sequential milestone escrows, and view incoming payments and split distributions.

---

## 🏗️ System Topology & Integration Diagram

The frontend interacts with the NestJS BFF (Backend-For-Frontend) via REST APIs and listens to real-time broadcasts over WebSockets.

```mermaid
graph TD
    subgraph Client Layer
        NextJS[Next.js Dashboard]
        Freighter[Freighter Wallet / Stellar Keys]
    end

    subgraph API Gateway & Core
        NestJS[NestJS App Server]
        WSS[WebSocket Gateway]
    end

    subgraph Storage & Caching
        Postgres[(PostgreSQL Ledger DB)]
        Redis[(Redis Idempotency / Cache)]
    end

    subgraph Messaging
        RabbitMQ[RabbitMQ Event Bus]
    end

    subgraph Stellar Settlement Layer
        Stellar[Stellar RPC / Horizon]
        Soroban[Soroban WASM Contracts]
    end

    NextJS -->|REST API Requests| NestJS
    NextJS -->|WebSockets Logs Feed| WSS
    NextJS -->|Client-Side Signs| Freighter
    NestJS -->|TypeORM| Postgres
    NestJS -->|Idempotency Locks| Redis
    NestJS -->|Publish / Subscribe| RabbitMQ
    NestJS -->|RPC Node Transactions| Stellar
    Stellar -.->|Executes On-chain| Soroban
    RabbitMQ -->|Event Feed Broadcast| WSS
```

---

## 🎨 Design System & Layouts

*   **Responsive Geometric Layout:** Grid-based glassmorphism panels featuring electric-indigo glows and slate color palettes.
*   **Ledger Inspector:** Expandable tree rendering debit and credit lines for every posted transaction to verify balanced states.
*   **Milestone Escrow Manager:** Sequencer controls that deploy, fund, and release milestone funds interactively.
*   **Live Broadcast Logs Feed:** Real-time event consumer listening to WebSocket events, falling back gracefully to mock simulations when offline.

---

## 🚀 Running Locally

### 1. Configure Environment
Create a local env file:
```bash
cp .env.example .env
```

### 2. Start Development Server
```bash
npm install
npm run dev
```
Open `http://localhost:3000` to view the dashboard.

---

## 🧪 CI/CD Workflow

The project's GitHub Actions workflow is located at [.github/workflows/ci.yml](file:///home/samuel/works/waves/maringa/frontend/.github/workflows/ci.yml). On every push or pull request to the `main` branch, it runs:
1.  **Code Checkout**
2.  **Node.js Environment Setup**
3.  **Dependencies Installation** (`npm ci`)
4.  **Lint checks**
5.  **Next.js Production Build** (`npm run build` using Turbopack compiler)
