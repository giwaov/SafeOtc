# SafeOTC - Trustless P2P Trading with Ethos Reputation

![Base](https://img.shields.io/badge/Base-0052FF?style=for-the-badge&logo=base&logoColor=white)
![Ethos](https://img.shields.io/badge/Ethos-Reputation-green?style=for-the-badge)

**SafeOTC** is a trustless P2P OTC trading platform on Base that integrates Ethos reputation scores, allowing buyers to verify seller credibility before trading.

## 🎯 Features

- **Escrow Protection**: ETH is held securely in a smart contract until delivery is confirmed
- **Ethos Integration**: See seller's credibility score, reviews, and vouches before buying
- **Dispute Resolution**: 7-day automatic refund if disputes aren't resolved
- **Base Network**: Fast, cheap transactions on Coinbase's L2

## 🏗 Project Structure

```
safeotc-frontend/          # Next.js frontend
├── src/
│   ├── app/               # App router pages
│   ├── components/        # React components
│   └── lib/               # Utilities (Ethos client, contracts)
├── package.json
└── tailwind.config.ts

arc-project/               # Smart contracts (Foundry)
├── src/
│   ├── Escrow.sol         # Main escrow contract
│   └── interfaces/
│       └── IEscrow.sol    # Interface
├── script/
│   └── DeploySafeOTC.s.sol
└── test/
    └── Escrow.t.sol
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Foundry (for contract deployment)
- A wallet with Base Sepolia ETH (for testing)

### Frontend Setup

```bash
cd safeotc-frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Contract Deployment

1. Set up environment:
```bash
cd arc-project
cp .env.example .env
# Add your PRIVATE_KEY to .env
```

2. Deploy to Base Sepolia:
```bash
forge script script/DeploySafeOTC.s.sol:DeploySafeOTC \
  --rpc-url https://sepolia.base.org \
  --private-key $PRIVATE_KEY \
  --broadcast
```

3. Update contract address in frontend:
   - Edit `src/lib/contracts.ts`
   - Update `ESCROW_ADDRESS` with deployed address

### Deploy to Base Mainnet

```bash
forge script script/DeploySafeOTC.s.sol:DeploySafeOTC \
  --rpc-url https://mainnet.base.org \
  --private-key $PRIVATE_KEY \
  --broadcast \
  --verify
```

## 📋 How It Works

### Trade Flow

```
1. SELLER creates trade listing
   ├── Sets title, description, price
   └── Trade is now "Open"

2. BUYER views trade
   ├── Sees seller's Ethos score
   ├── Reviews seller's reputation
   └── Decides to proceed

3. BUYER funds trade
   ├── Sends ETH to escrow contract
   └── Trade is now "Funded"

4. SELLER delivers item (off-chain)
   └── Tokens, NFTs, accounts, services, etc.

5. BUYER confirms delivery
   ├── Clicks "Confirm Delivery"
   ├── Funds released to seller
   └── Trade is "Completed"

DISPUTE PATH:
   ├── Buyer opens dispute
   ├── 7-day countdown starts
   ├── Seller can still deliver
   └── If unresolved, buyer claims refund
```

## 🔗 Ethos Integration

SafeOTC uses the [Ethos API](https://developers.ethos.network/) to display:

- **Credibility Score**: 0-2000+ score indicating trustworthiness
- **Reviews**: Positive, neutral, and negative reviews received
- **Vouches**: ETH staked in support of the user
- **Tier Badges**: Diamond, Gold, Silver, Bronze based on score

```typescript
// Example: Fetching user reputation
import { getUserReputation } from '@/lib/ethos'

const rep = await getUserReputation('0x...')
console.log(rep.score)      // 1650
console.log(rep.tier)       // 'gold'
console.log(rep.positiveReviews)  // 42
```

## 🎨 Design

- **Color**: Base Blue (#0052FF)
- **Theme**: Dark mode with blue accents
- **Font**: Inter

## 📄 Smart Contract

The `Escrow.sol` contract provides:

| Function | Description |
|----------|-------------|
| `createTrade()` | Create new trade listing |
| `fundTrade()` | Fund a trade as buyer |
| `confirmDelivery()` | Release funds to seller |
| `dispute()` | Start 7-day dispute period |
| `claimRefund()` | Claim refund after dispute expires |
| `cancelTrade()` | Cancel unfunded trade (seller only) |

## 🔒 Security

- Non-custodial: funds held in smart contract
- Time-locked disputes: 7-day protection
- No admin keys or upgradability
- Open source and verifiable

## 📚 Resources

- [Ethos Network](https://ethos.network)
- [Ethos API Docs](https://developers.ethos.network)
- [Base Network](https://base.org)
- [Base Faucet](https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet)

## 🏆 Built for Vibeathon 2026

This project was built for the [Ethos Vibeathon](https://vibeathon.ethos.network) hackathon.

---

Made with 💙 on Base
