# SafeOTC Contracts

Smart contracts for SafeOTC - a trustless P2P OTC trading platform with escrow protection.

**Network**: Base Mainnet  
**Contract**: [0x954FB9D4d3D0010a3b986b141c93453A8c6542cd](https://basescan.org/address/0x954FB9D4d3D0010a3b986b141c93453A8c6542cd)

## Overview

The Escrow contract provides:
- **Trustless Trades**: Funds locked until buyer confirms delivery
- **Dispute Resolution**: 7-day automatic refund window for disputes
- **No Admin Keys**: Fully decentralized, non-upgradeable

## Quick Start

### Prerequisites

```bash
# Install Foundry
curl -L https://foundry.paradigm.xyz | bash
foundryup
```

### Build & Test

```bash
# Install dependencies
forge install

# Build
forge build

# Run tests
forge test

# Run tests with gas report
forge test --gas-report
```

### Deploy

```bash
# Deploy to Base Mainnet
forge script script/DeploySafeOTC.s.sol:DeploySafeOTC \
  --rpc-url https://mainnet.base.org \
  --private-key $PRIVATE_KEY \
  --broadcast

# Deploy to Base Sepolia (testnet)
forge script script/DeploySafeOTC.s.sol:DeploySafeOTC \
  --rpc-url https://sepolia.base.org \
  --private-key $PRIVATE_KEY \
  --broadcast
```

## Contract Functions

| Function | Description |
|----------|-------------|
| `createTrade(title, description, price)` | Create a new trade listing |
| `fundTrade(tradeId)` | Fund a trade as buyer (payable) |
| `confirmDelivery(tradeId)` | Buyer confirms, releases funds to seller |
| `dispute(tradeId)` | Open a dispute (starts 7-day timer) |
| `claimRefund(tradeId)` | Claim refund after dispute period |
| `cancelTrade(tradeId)` | Seller cancels unfunded trade |

## Trade Flow

```
SELLER creates trade → BUYER funds escrow → SELLER delivers → BUYER confirms → SELLER paid
                                                    │
                                                    ▼
                                          DISPUTE (7 days) → AUTO-REFUND
```

## Project Structure

```
contracts/
├── src/
│   ├── Escrow.sol              # Main escrow contract
│   └── interfaces/
│       └── IEscrow.sol         # Interface
├── test/
│   └── Escrow.t.sol            # Tests
├── script/
│   └── DeploySafeOTC.s.sol     # Deploy script
└── foundry.toml
```

## Interacting with Contract

```bash
# Create a trade (via cast)
cast send $ESCROW "createTrade(string,string,uint256)" \
  "100 USDC" "Selling 100 USDC for ETH" 1000000000000000000 \
  --rpc-url https://mainnet.base.org \
  --private-key $PRIVATE_KEY

# Fund a trade
cast send $ESCROW "fundTrade(uint256)" 1 \
  --value 1000000000000000000 \
  --rpc-url https://mainnet.base.org \
  --private-key $PRIVATE_KEY

# Get trade details
cast call $ESCROW "getTrade(uint256)(tuple)" 1 \
  --rpc-url https://mainnet.base.org
```

## License

MIT
