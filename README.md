# SafeOTC 🔒

**Trustless P2P OTC Trading with Reputation** - Built for [Ethos Vibeathon](https://vibeathon.ethos.network)

SafeOTC is a peer-to-peer OTC trading platform that leverages [Ethos Network](https://ethos.network) reputation scores to enable trustless, safe trades on Base.

## 🌐 Live Demo

- **App**: [safeotc.vercel.app](https://safeotc.vercel.app)
- **Contract**: [0x954FB9D4d3D0010a3b986b141c93453A8c6542cd](https://basescan.org/address/0x954FB9D4d3D0010a3b986b141c93453A8c6542cd)

## ✨ Features

- **Reputation-Based Trading**: View seller's Ethos score before committing to a trade
- **Secure Escrow**: Funds are locked in smart contract until buyer confirms delivery
- **Dispute Protection**: 7-day window to dispute trades with automatic refund
- **Seamless UX**: Beautiful UI with Base blue theme and smooth animations

## 🏗️ Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Frontend   │────▶│   Escrow     │────▶│  Ethos API   │
│   (Next.js)  │     │  (Solidity)  │     │  (Reputation)│
└──────────────┘     └──────────────┘     └──────────────┘
```

## 📁 Project Structure

```
SafeOTC/
├── contracts/           # Solidity smart contracts (Foundry)
│   ├── src/
│   │   ├── Escrow.sol          # Main escrow contract
│   │   └── interfaces/
│   │       └── IEscrow.sol     # Interface
│   ├── test/
│   │   └── Escrow.t.sol        # Tests
│   └── script/
│       └── DeploySafeOTC.s.sol # Deploy script
│
└── frontend/            # Next.js frontend
    ├── src/
    │   ├── app/                # Pages
    │   ├── components/         # React components
    │   └── lib/
    │       ├── contracts.ts    # ABI & address
    │       └── ethos.ts        # Ethos API client
    └── package.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- [Foundry](https://getfoundry.sh/) for contracts
- Base Mainnet ETH for transactions

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Contract Development

```bash
cd contracts
forge install
forge build
forge test
```

### Deploy Contract

```bash
forge script script/DeploySafeOTC.s.sol:DeploySafeOTC \
  --rpc-url https://mainnet.base.org \
  --private-key $PRIVATE_KEY \
  --broadcast
```

## 🔧 How It Works

1. **Create Trade**: Seller lists what they're selling with a price
2. **Check Reputation**: Buyer views seller's Ethos score
3. **Fund Escrow**: Buyer deposits ETH into the escrow contract
4. **Confirm Delivery**: Buyer confirms receipt, seller gets paid
5. **Dispute (if needed)**: Either party can dispute, 7-day refund window

## 🛡️ Smart Contract

The Escrow contract supports:
- `createTrade()` - Create a new trade listing
- `fundTrade()` - Buyer funds the trade
- `confirmDelivery()` - Buyer confirms and releases funds
- `dispute()` - Either party disputes
- `claimRefund()` - Claim refund after dispute period
- `cancelTrade()` - Seller cancels unfunded trade

## 🔗 Links

- [Ethos Network](https://ethos.network)
- [Base](https://base.org)
- [Vibeathon](https://vibeathon.ethos.network)

## 📄 License

MIT

---

Built with 💙 by [@0xGiwax](https://x.com/0xGiwax) for Ethos Vibeathon 2026
