'use client'

import { useAccount, useReadContract } from 'wagmi'
import Link from 'next/link'
import { ESCROW_ABI, ESCROW_ADDRESS } from '@/lib/contracts'
import { TradeCard, TradeCardSkeleton, type Trade } from '@/components/TradeCard'

export default function MyTradesPage() {
  const { address, isConnected } = useAccount()

  const { data: sellerTradeIds, isLoading: loadingSeller } = useReadContract({
    address: ESCROW_ADDRESS,
    abi: ESCROW_ABI,
    functionName: 'getSellerTrades',
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  })

  const { data: buyerTradeIds, isLoading: loadingBuyer } = useReadContract({
    address: ESCROW_ADDRESS,
    abi: ESCROW_ABI,
    functionName: 'getBuyerTrades',
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  })

  const { data: sellerTrades, isLoading: loadingSellerTrades } = useReadContract({
    address: ESCROW_ADDRESS,
    abi: ESCROW_ABI,
    functionName: 'getTrades',
    args: sellerTradeIds ? [sellerTradeIds as bigint[]] : undefined,
    query: { enabled: !!sellerTradeIds && (sellerTradeIds as bigint[]).length > 0 },
  })

  const { data: buyerTrades, isLoading: loadingBuyerTrades } = useReadContract({
    address: ESCROW_ADDRESS,
    abi: ESCROW_ABI,
    functionName: 'getTrades',
    args: buyerTradeIds ? [buyerTradeIds as bigint[]] : undefined,
    query: { enabled: !!buyerTradeIds && (buyerTradeIds as bigint[]).length > 0 },
  })

  const isLoading = loadingSeller || loadingBuyer || loadingSellerTrades || loadingBuyerTrades

  if (!isConnected) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-base-500/20 flex items-center justify-center">
            <svg className="w-8 h-8 text-base-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Connect Your Wallet</h2>
          <p className="text-gray-400">Connect your wallet to view your trades.</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">My Trades</h1>
        <p className="text-gray-400">View and manage your trade listings and purchases.</p>
      </div>

      {/* Selling */}
      <div className="mb-12">
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center text-green-400">
            📤
          </span>
          Selling
        </h2>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <TradeCardSkeleton key={i} />
            ))}
          </div>
        ) : sellerTrades && (sellerTrades as Trade[]).length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(sellerTrades as Trade[]).map((trade) => (
              <TradeCard key={trade.id.toString()} trade={trade} />
            ))}
          </div>
        ) : (
          <div className="card text-center py-8">
            <p className="text-gray-400 mb-4">You haven&apos;t created any trades yet</p>
            <Link href="/create" className="btn-primary">
              Create Trade
            </Link>
          </div>
        )}
      </div>

      {/* Buying */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
            📥
          </span>
          Buying
        </h2>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <TradeCardSkeleton key={i} />
            ))}
          </div>
        ) : buyerTrades && (buyerTrades as Trade[]).length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(buyerTrades as Trade[]).map((trade) => (
              <TradeCard key={trade.id.toString()} trade={trade} />
            ))}
          </div>
        ) : (
          <div className="card text-center py-8">
            <p className="text-gray-400 mb-4">You haven&apos;t funded any trades yet</p>
            <Link href="/" className="btn-secondary">
              Browse Trades
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
