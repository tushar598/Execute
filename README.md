<p align="center">
  <img src="https://img.shields.io/badge/Hackathon-Midnight%20Rise--In-blueviolet?style=for-the-badge&logo=cardano&logoColor=white" alt="Midnight Rise-In Hackathon Badge" />
  <img src="https://img.shields.io/badge/Blockchain-Midnight%20Network-000000?style=for-the-badge&logo=midnight&logoColor=white" alt="Midnight Network" />
  <img src="https://img.shields.io/badge/Status-Completed-brightgreen?style=for-the-badge" alt="Status" />
</p>

<h1 align="center">🌿 EcoMidnight — ZK Privacy-Preserving Renewable Energy & Carbon Credit Exchange</h1>

<p align="center">
  <b>India's first privacy-preserving dual-marketplace platform built on Midnight Network — connecting renewable energy producers, sustainable farmers, consumers, and corporations with Zero-Knowledge verified carbon credits and peer-to-peer green energy.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Midnight-Compact%20v0.16-purple?logo=cardano" alt="Midnight Compact" />
  <img src="https://img.shields.io/badge/Lace%20Wallet-DApp%20Connector%20v4-blue" alt="Lace Wallet" />
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Gemini%20AI-Integrated-4285F4?logo=google" alt="Gemini AI" />
</p>

---

## 👥 Team Details

| | Name | Role |
|---|---|---|
| 🏆 | **Tushar Singh Chouhan** | Team Lead |
| 👩‍💻 | **Sheetal Pandey** | Team Member |
| 👨‍💻 | **Karan Verma** | Team Member |

**Team Name:** `Hustlers`  
**Hackathon:** `Midnight Rise-In Hackathon`  
**Problem Statement:** Decentralized & Privacy-Preserving Renewable Energy Marketplace & Verified Carbon Credit Exchange  

---

## 📖 Table of Contents

- [Problem Statement](#-problem-statement)
- [Our Solution — EcoMidnight](#-our-solution--ecomidnight)
- [🌙 Midnight Network Integration & ZK Architecture](#-midnight-network-integration--zk-architecture)
- [🔄 Midnight Zero-Knowledge Execution Flow](#-midnight-zero-knowledge-execution-flow)
- [✨ Key Features](#-key-features)
- [🏗 Architecture Overview](#-architecture-overview)
- [🛠 Tech Stack](#-tech-stack)
- [📁 Project Structure](#-project-structure)
- [📊 Database Schema (21 Models)](#-database-schema-21-models)
- [🔌 API Routes (47 Endpoints)](#-api-routes-47-endpoints)
- [👥 User Roles & Flows](#-user-roles--flows)
- [🤖 AI Integration (Gemini)](#-ai-integration-gemini)
- [🔒 Security & Audit](#-security--audit)
- [🖥 Pages & UI](#-pages--ui)
- [🔧 Environment Variables](#-environment-variables)
- [🚀 Getting Started](#-getting-started)
- [📋 Use Cases](#-use-cases)
- [🔮 Future Scope](#-future-scope)

---

## 🎯 Problem Statement

> **Design a privacy-preserving web platform that connects renewable energy producers (solar rooftop owners, biogas plants, wind farms) and sustainable farmers with consumers or corporate buyers while safeguarding sensitive operational and land data.**

### Objectives

| Objective | How EcoMidnight Solves It |
|---|---|
| Promote decentralized energy exchange | Sun Token marketplace enables P2P solar energy trading with geo-located listings |
| Guarantee data privacy & verification | **Midnight Network Compact smart contracts** & ZK proofs verify carbon offset transactions without exposing seller bank or private KYC details |
| Encourage community-based sustainability | Community system lets farmer groups collectively pool, AI-verify, and trade carbon credits with cryptographic audit trails |

---

## 💡 Our Solution — EcoMidnight

**EcoMidnight** is a production-grade web application built specifically for the **Midnight Rise-In Hackathon**. It operates **two interconnected marketplaces** with on-chain privacy safeguards provided by the **Midnight Network**:

### 1. ☀️ Sun Token Marketplace (P2P Energy Trading)
Solar rooftop owners register their installations, track energy production vs. consumption, and tokenize surplus energy into **Sun Tokens** (1 kWh = 1 Token). These tokens are listed on an interactive geo-located map for direct peer-to-peer purchasing.

### 2. 🌱 Carbon Credit Marketplace (ZK-Verified Carbon Offsetting)
Smallholder farmers and farming communities register land details and sustainable practices. **Google Gemini AI** estimates CO₂ sequestration in tonnes, minting verified carbon credits. Transactions are secured by **Midnight Compact Smart Contracts** and cryptographically signed via **Lace Midnight Wallet**.

---

## 🌙 Midnight Network Integration & ZK Architecture

EcoMidnight natively integrates the **Midnight Blockchain Ecosystem** to deliver verifiable, tamper-proof, and privacy-focused carbon credit trading:

### 1. Compact Smart Contract (`contracts/carbon_credit.compact`)
Written in Midnight's native **Compact** language, the carbon credit smart contract manages on-chain credit balances and transfers:
- **`mint_credits(amount: Uint)`**: Mints verified carbon credit tokens on the Midnight ledger.
- **`transfer_credits(recipient: Bytes, amount: Uint)`**: Executes state updates for carbon offset transfers.
- **`burn_credits(amount: Uint)`**: Retires carbon credits permanently when offset by corporate buyers.
- **`verify_credits(tx_hash: Bytes)`**: Exposes query circuits for public indexer verification.

### 2. Midnight Wallet Hook (`app/hooks/useMidnightWallet.ts`)
Uses `@midnight-ntwrk/dapp-connector-api` (v4) to interface directly with the **Lace Wallet** browser extension:
- **Auto Network Discovery**: Prioritizes `preprod`, `testnet-preview`, and `mainnet`.
- **Address Resolution**: Retrieves `unshieldedAddress` for transparent ledger record keeping.
- **Cryptographic Signature Engine**: Executes `api.signData()` over structured JSON purchase payloads containing credit amount, timestamp, buyer, and recipient addresses.

### 3. Verification & Audit Ledger Integration (`BuyCreditButton.tsx`)
- When a buyer purchases carbon credits or Sun Tokens, Lace Wallet generates a 64+ byte hex signature (`txHash`) and verifying key (`verifyingKey`).
- The signature is stored in MongoDB as an immutable `AuditLog` entry in a SHA-256 hash chain, providing verifiable proof tied to the buyer's Midnight wallet.

### 4. Midnight Contract Deployer (`scripts/deploy-contract.mjs`)
Automates contract compilation and deployment to the Midnight Preprod Network using:
- **`@midnight-ntwrk/midnight-js-contracts`** & **`@midnight-ntwrk/midnight-js-network-id`**
- **Midnight Node RPC**: `https://rpc.midnight.iohk.io`
- **Midnight Indexer GraphQL**: `https://indexer.midnight.iohk.io/api/v1/graphql`
- **Proof Server**: `ghcr.io/midnight-ntwrk/proof-server:latest`

---

## 🔄 Midnight Zero-Knowledge Execution Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      1. User Action / Credit Purchase                       │
│     Corporate Buyer / Individual selects Carbon Credits on Marketplace      │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    2. Midnight Wallet Hook (useMidnightWallet)              │
│    Connects via @midnight-ntwrk/dapp-connector-api to Lace Wallet Ext.     │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                   3. ZK Proof & Signature Generation (signData)             │
│   Wallet prompts user to sign structured JSON payload:                     │
│   { action: "carbon_credit_transfer", creditAmount, from, to, timestamp }   │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│               4. Midnight Network Ledger / Compact Contract                 │
│   State transition updated on Midnight Preprod RPC (https://rpc.midnight.iohk.io)│
│   Public data indexed via Midnight GraphQL Indexer                          │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                  5. Immutable Audit Chain & Payout Cascade                  │
│   Hex signature (txHash) + verifyingKey recorded in MongoDB AuditLog chain │
│   Automatic payout cascade triggered to farming community members           │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## ✨ Key Features

### Midnight ZK Privacy & Verification
- 🌙 **Lace Wallet Integration** — Connect Midnight wallet with automated network fallback
- 📜 **Compact Smart Contract** — On-chain credit minting, transfer, and retirement logic
- 🔑 **Cryptographic Data Signing** — On-chain verifiable signatures via `api.signData()`
- 🔗 **Dual Audit Layer** — SHA-256 hash chaining paired with Midnight blockchain txHashes

### Carbon Credit Marketplace
- 🧑‍🌾 **Farmer Onboarding** — Detailed land profiling (soil type, crops, practices, GIS coordinates)
- 🤖 **AI-Powered Estimation** — Google Gemini calculates carbon sequestration in tonnes CO₂e
- 👥 **Community Pooling** — Farmers pool credits into community bundles for corporate deals
- 🏢 **Aggregator System** — Aggregators aggregate community credits into corporate project proposals
- 🏭 **Corporate ESG Dashboard** — Corporations purchase project bundles and track carbon neutral targets

### Energy Trading (Sun Tokens)
- 🔋 **Solar Installation Registration** — Onboard rooftop panels with digital meter details & coordinates
- ⚡ **Tokenization Engine** — Converts leftover solar kWh into tradeable Sun Tokens (1 kWh = 1 Token)
- 🗺️ **Geo-Located Map** — Leaflet.js interactive map displaying nearby clean energy listings
- 🛒 **Multi-Step Processing** — Government processing pipeline (`processing → govt_review → delivered → completed`)

---

## 🏗 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        EcoMidnight Platform                             │
├──────────────────────────────┬──────────────────────────────────────────┤
│     ☀️ Sun Token Marketplace  │    🌱 Carbon Credit Marketplace          │
│                              │                                          │
│  Solar Seller ──→ Tokenize   │  Farmer ──→ AI Verify ──→ Mint Credits   │
│       ↓                      │       ↓                                  │
│  List on Market (Geo-Map)    │  Individual List OR Community Pool        │
│       ↓                      │       ↓                    ↓              │
│  Buyer Purchase (P2P)        │  Direct P2P Sale    Aggregator Bundle     │
│       ↓                      │       ↓                    ↓              │
│  Govt Review Pipeline        │  Audit Log Chain    Company Purchase      │
│       ↓                      │       ↓                    ↓              │
│  Seller Payout               │  Farmer Payout      Member Payouts       │
├──────────────────────────────┴──────────────────────────────────────────┤
│                     Midnight Blockchain Layer                           │
│  ┌──────────────────┐ ┌──────────────────┐ ┌─────────────────────────┐  │
│  │ Compact Contract │ │ Lace Wallet      │ │ Midnight Preprod Node   │  │
│  │ (carbon_credit)  │ │ (DApp Connector) │ │ & GraphQL Indexer       │  │
│  └──────────────────┘ └──────────────────┘ └─────────────────────────┘  │
├─────────────────────────────────────────────────────────────────────────┤
│                     MongoDB (Mongoose ODM)                              │
│          21 Collections  •  Indexed Queries  •  Cached Connection       │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🛠 Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Blockchain Protocol** | Midnight Network | Zero-knowledge privacy blockchain by IOHK |
| **Smart Contract Language** | Compact v0.16 | Native Midnight smart contract logic |
| **Wallet Connector** | `@midnight-ntwrk/dapp-connector-api` v4 | Lace wallet integration |
| **Midnight SDKs** | `@midnight-ntwrk/midnight-js-contracts`, `midnight-js-network-id` | Preprod network interaction |
| **Framework** | Next.js 16 (App Router) | Full-stack React framework |
| **Language** | TypeScript 5 | Type-safe development |
| **Frontend** | React 19 | Component-based UI |
| **Styling** | Tailwind CSS 4 | Utility-first responsive styling |
| **Animations** | GSAP 3.14 + `@gsap/react` | Scroll-triggered animations |
| **Maps** | Leaflet.js + React-Leaflet 5 | Geo-located energy listings |
| **Database** | MongoDB + Mongoose 9 | Document store with ODM |
| **Auth** | JWT + bcryptjs | Secure token authentication |
| **AI** | Google Gemini AI (`@google/genai`) | Sequestration modeling & smart suggestions |

---

## 📁 Project Structure

```
execute/
├── contracts/
│   └── carbon_credit.compact           # Midnight Compact smart contract definition
│
├── app/
│   ├── page.tsx                        # Landing page
│   ├── layout.tsx                      # Root layout with EcoMidnight metadata
│   ├── globals.css                     # Global Tailwind styles
│   │
│   ├── login/page.tsx                  # EcoMidnight Login page
│   ├── signup/page.tsx                 # EcoMidnight Registration page
│   │
│   ├── hooks/
│   │   └── useMidnightWallet.ts        # Midnight Lace wallet hook (DApp connector v4)
│   │
│   ├── components/
│   │   ├── BuyCreditButton.tsx         # Midnight ZK credit purchase component
│   │   ├── LeafletMap.tsx              # Interactive map component
│   │   └── homecomponents/
│   │       ├── Navbar.tsx              # Responsive navbar with EcoMidnight branding
│   │       ├── herosection.tsx         # Hero with video background
│   │       ├── aboutsection.tsx        # How-it-works section
│   │       ├── statesection.tsx        # Impact statistics
│   │       ├── solutionsection.tsx     # Feature showcase
│   │       └── Footer.tsx              # Site footer
│   │
│   ├── user/                           # Individual Farmer Dashboard
│   ├── community/                      # Community Admin Dashboard
│   ├── aggregator/                     # Aggregator Dashboard
│   ├── company/                        # Corporate Buyer Dashboard (EcoMidnight ESG)
│   ├── solar/                          # Sun Token Energy Module
│   └── api/                            # Backend API Routes (47 endpoints)
│
├── scripts/
│   └── deploy-contract.mjs             # Midnight Preprod smart contract deployer
│
├── package.json
├── tsconfig.json
└── next.config.ts
```

---

## 📊 Database Schema (21 Models)

### Core Identity & Verification Models

| Model | Key Fields | Purpose |
|---|---|---|
| `User` | `userId`, `username`, `email`, `phone`, `password`, `role` | Base authentication (`individual`, `communityadmin`) |
| `Company` | `companyName`, `companyEmail`, `companyId`, `companyPhone`, `password` | Corporate buyer entity |
| `UserProfile` | `userId`, `communityId`, `practices[]`, `soil_type`, `landarea`, `landlocation`, `aadhar_card_no`, `bank_account_no` | Extended farmer profile & KYC |
| `SolarProfile` | `userId`, `userType`, `address`, `coordinates`, `digitalMeterNumber`, `bankAccountNo` | Solar installation registration |

### Carbon Credit & Midnight Ledger Models

| Model | Key Fields | Purpose |
|---|---|---|
| `Credit` | `userId`, `credit`, `balance` | Individual credit balance |
| `CommunityCarbonCredits` | `community_id`, `community_carbon_credits`, `total_credits_generated` | Pooled community credit balance |
| `AggregatorProject` | `aggregatorId`, `projectName`, `sourceCommunityIds[]`, `totalCredits`, `pricePerCredit` | Bundled credit projects for corporate market |
| `CompanyDeals` | `companyId`, `projectId`, `creditAmount`, `pricePerCredit`, `totalValue`, `transactionHash` | Company purchase records with Midnight txHash |
| `AuditLog` | `action`, `entityType`, `entityId`, `userId`, `metadata`, `txHash`, `previousHash` | Dual SHA-256 & Midnight ZK proof audit chain |

---

## 🔌 API Routes (47 Endpoints)

### 🔐 Authentication (`/api/auth/`)
- `POST /api/auth/register` — Register user / company
- `POST /api/auth/login` — Login & issue JWT HTTP-only cookie
- `POST /api/auth/logout` — Clear session
- `GET /api/auth/me` — Return active user session

### 🤖 AI Endpoints (`/api/ai/`)
- `POST /api/ai/individual_credits` — Gemini AI calculates carbon credit yield for farmer
- `POST /api/ai/divide_community_crdits` — Gemini AI distributes credits across community members
- `POST /api/ai/suggestion` — Personalized sustainable farming & trading suggestions
- `POST /api/ai/getclimatehistory` — Generate 5-year climate report PDF

### 🏢 Corporate & Midnight Trading (`/api/company/`, `/api/solar/`)
- `GET /api/company/marketplace` — Browse aggregated carbon offset projects
- `POST /api/company/buy_project` — Purchase carbon project with Midnight txHash verification
- `GET /api/solar/buyer/marketplace` — Browse Sun Token listings on interactive map
- `POST /api/solar/buyer/buy-token` — Initiate energy transfer pipeline

---

## 👥 User Roles & Flows

### Individual Farmer Flow
`Register → Onboarding (Land + KYC) → AI Carbon Estimation → Mint Credits → List on Marketplace OR Join Community Pool → Receive Direct Bank Payout`

### Corporate Buyer Flow (EcoMidnight ESG)
`Register (Company) → Open Dashboard → Browse Aggregated Carbon Projects → Connect Lace Midnight Wallet → Sign ZK Purchase Payload → Verify Midnight txHash → Offset Registered`

---

## 🤖 AI Integration (Gemini)

EcoMidnight uses **Google Gemini AI** (`gemini-1.5-pro`) for four core capabilities:
1. **Individual Credit Estimation**: Sequestration calculation based on land area, soil type, and crop rotation.
2. **Community Credit Distribution**: Proportional credit allocation across farming community members.
3. **Smart Suggestions Engine**: Personalized soil, crop, and market timing recommendations (with 70+ fallback suggestions).
4. **Climate History PDF Generator**: 5-year monthly climate model report.

---

## 🔒 Security & Audit

- **Midnight Network Cryptographic Signatures**: Validated via `api.signData()` with `verifyingKey` proof.
- **SHA-256 Hash Chaining**: Every action creates an immutable `AuditLog` entry referencing the prior entry's hash.
- **JWT & bcryptjs Authentication**: HTTP-only cookies with salt rounds.
- **Zod Request Validation**: Schema validation across API endpoints.

---

## 🔧 Environment Variables

Create a `.env.local` file in the project root:

```env
# Database
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>

# Authentication
JWT_SECRET=your_secure_jwt_secret_key
JWT_EXPIRES_IN=7d

# AI Integration
GEMINI_API_KEY=your_google_gemini_api_key

# Midnight Network Configuration
NEXT_PUBLIC_MIDNIGHT_CONTRACT_ADDRESS=your_deployed_compact_contract_address
NEXT_PUBLIC_MIDNIGHT_TOKEN_TYPE=your_token_color_hash
MIDNIGHT_DEPLOYER_SEED="word1 word2 ... word24"
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** ≥ 18.x
- **npm** ≥ 9.x
- **MongoDB Atlas** account
- **Google Gemini API Key**
- **Lace Wallet Chrome Extension** (with Midnight preprod enabled)

### Installation

```bash
# 1. Clone repository
git clone https://github.com/tushar598/execute.git
cd execute

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env.local

# 4. Start development server
npm run dev

# 5. Open browser
# Navigate to http://localhost:3000
```

### Deploy Compact Contract to Midnight Preprod

```bash
# Set deployer seed phrase
export MIDNIGHT_DEPLOYER_SEED="your 24 word mnemonic phrase here"

# Run proof server (in docker)
docker run --rm -p 6300:6300 ghcr.io/midnight-ntwrk/proof-server:latest

# Deploy contract
node scripts/deploy-contract.mjs
```

---

## 📋 Use Cases

### Corporate Buyer (EcoMidnight ESG)
> **GreenCorp Ltd.** connects their Lace Midnight Wallet on EcoMidnight. They select a 500-credit carbon project from a Rajasthan farming community. Clicking "Purchase" prompts Lace Wallet to execute a ZK data signature. The signature is recorded as the `txHash` on the Midnight network ledger and stored in EcoMidnight's audit trail, providing verifiable ESG compliance.

### Smallholder Farmer (Carbon Earnings)
> **Ramu**, a farmer with 5 acres in Madhya Pradesh, completes AI onboarding. Gemini AI estimates **7.5 tonnes CO₂/year**, minting 7.5 carbon credits. Ramu's community admin bundles these credits into an aggregator project purchased by a corporation — Ramu receives **₹2,625 directly** into his registered bank account.

---

## 🔮 Future Scope

- 🌐 **Full Shielded Token Transfers**: Expand from unshielded `signData` signatures to full Compact ZK shielded token transactions.
- 📡 **IoT Smart Meter Feeds**: Direct API streaming from DISCOM solar meters to Sun Token minting.
- 🛰️ **Satellite Land Verification**: Satellite imagery analysis for automated crop verification.

---

<p align="center">
  <b>Built with 💚 by Team Hustlers for the Midnight Rise-In Hackathon</b><br/>
  <i>Tushar Singh Chouhan • Sheetal Pandey • Karan Verma</i>
</p>