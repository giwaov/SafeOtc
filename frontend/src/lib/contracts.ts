export const ESCROW_ABI = [
  {
    type: 'function',
    name: 'createTrade',
    inputs: [
      { name: 'title', type: 'string' },
      { name: 'description', type: 'string' },
      { name: 'price', type: 'uint256' },
    ],
    outputs: [{ name: 'tradeId', type: 'uint256' }],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'fundTrade',
    inputs: [{ name: 'tradeId', type: 'uint256' }],
    outputs: [],
    stateMutability: 'payable',
  },
  {
    type: 'function',
    name: 'confirmDelivery',
    inputs: [{ name: 'tradeId', type: 'uint256' }],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'dispute',
    inputs: [{ name: 'tradeId', type: 'uint256' }],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'claimRefund',
    inputs: [{ name: 'tradeId', type: 'uint256' }],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'cancelTrade',
    inputs: [{ name: 'tradeId', type: 'uint256' }],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'getTrade',
    inputs: [{ name: 'tradeId', type: 'uint256' }],
    outputs: [
      {
        name: 'trade',
        type: 'tuple',
        components: [
          { name: 'id', type: 'uint256' },
          { name: 'seller', type: 'address' },
          { name: 'buyer', type: 'address' },
          { name: 'price', type: 'uint256' },
          { name: 'title', type: 'string' },
          { name: 'description', type: 'string' },
          { name: 'status', type: 'uint8' },
          { name: 'createdAt', type: 'uint256' },
          { name: 'fundedAt', type: 'uint256' },
          { name: 'disputeDeadline', type: 'uint256' },
        ],
      },
    ],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'getTradeCount',
    inputs: [],
    outputs: [{ name: 'count', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'getOpenTrades',
    inputs: [
      { name: 'offset', type: 'uint256' },
      { name: 'limit', type: 'uint256' },
    ],
    outputs: [
      {
        name: '',
        type: 'tuple[]',
        components: [
          { name: 'id', type: 'uint256' },
          { name: 'seller', type: 'address' },
          { name: 'buyer', type: 'address' },
          { name: 'price', type: 'uint256' },
          { name: 'title', type: 'string' },
          { name: 'description', type: 'string' },
          { name: 'status', type: 'uint8' },
          { name: 'createdAt', type: 'uint256' },
          { name: 'fundedAt', type: 'uint256' },
          { name: 'disputeDeadline', type: 'uint256' },
        ],
      },
    ],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'getSellerTrades',
    inputs: [{ name: 'seller', type: 'address' }],
    outputs: [{ name: 'tradeIds', type: 'uint256[]' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'getBuyerTrades',
    inputs: [{ name: 'buyer', type: 'address' }],
    outputs: [{ name: 'tradeIds', type: 'uint256[]' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'getTrades',
    inputs: [{ name: 'tradeIds', type: 'uint256[]' }],
    outputs: [
      {
        name: '',
        type: 'tuple[]',
        components: [
          { name: 'id', type: 'uint256' },
          { name: 'seller', type: 'address' },
          { name: 'buyer', type: 'address' },
          { name: 'price', type: 'uint256' },
          { name: 'title', type: 'string' },
          { name: 'description', type: 'string' },
          { name: 'status', type: 'uint8' },
          { name: 'createdAt', type: 'uint256' },
          { name: 'fundedAt', type: 'uint256' },
          { name: 'disputeDeadline', type: 'uint256' },
        ],
      },
    ],
    stateMutability: 'view',
  },
  {
    type: 'event',
    name: 'TradeCreated',
    inputs: [
      { name: 'tradeId', type: 'uint256', indexed: true },
      { name: 'seller', type: 'address', indexed: true },
      { name: 'price', type: 'uint256', indexed: false },
      { name: 'title', type: 'string', indexed: false },
    ],
  },
  {
    type: 'event',
    name: 'TradeFunded',
    inputs: [
      { name: 'tradeId', type: 'uint256', indexed: true },
      { name: 'buyer', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
    ],
  },
  {
    type: 'event',
    name: 'TradeCompleted',
    inputs: [
      { name: 'tradeId', type: 'uint256', indexed: true },
      { name: 'seller', type: 'address', indexed: true },
      { name: 'buyer', type: 'address', indexed: true },
    ],
  },
  {
    type: 'event',
    name: 'TradeDisputed',
    inputs: [
      { name: 'tradeId', type: 'uint256', indexed: true },
      { name: 'buyer', type: 'address', indexed: true },
      { name: 'disputeDeadline', type: 'uint256', indexed: false },
    ],
  },
  {
    type: 'event',
    name: 'TradeCancelled',
    inputs: [{ name: 'tradeId', type: 'uint256', indexed: true }],
  },
  {
    type: 'event',
    name: 'TradeRefunded',
    inputs: [
      { name: 'tradeId', type: 'uint256', indexed: true },
      { name: 'buyer', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
    ],
  },
] as const

// Deployed contract address on Base Mainnet
export const ESCROW_ADDRESS = '0x954FB9D4d3D0010a3b986b141c93453A8c6542cd' as `0x${string}`

// Trade status enum matching the contract
export enum TradeStatus {
  Open = 0,
  Funded = 1,
  Completed = 2,
  Disputed = 3,
  Cancelled = 4,
  Refunded = 5,
}

export function getStatusLabel(status: TradeStatus): string {
  switch (status) {
    case TradeStatus.Open:
      return 'Open'
    case TradeStatus.Funded:
      return 'Funded'
    case TradeStatus.Completed:
      return 'Completed'
    case TradeStatus.Disputed:
      return 'Disputed'
    case TradeStatus.Cancelled:
      return 'Cancelled'
    case TradeStatus.Refunded:
      return 'Refunded'
    default:
      return 'Unknown'
  }
}

export function getStatusClass(status: TradeStatus): string {
  switch (status) {
    case TradeStatus.Open:
      return 'status-open'
    case TradeStatus.Funded:
      return 'status-funded'
    case TradeStatus.Completed:
      return 'status-completed'
    case TradeStatus.Disputed:
      return 'status-disputed'
    case TradeStatus.Cancelled:
      return 'status-cancelled'
    case TradeStatus.Refunded:
      return 'status-refunded'
    default:
      return ''
  }
}
