'use client'

import Link from 'next/link'
import { formatEther } from 'viem'
import { TradeStatus, getStatusLabel, getStatusClass } from '@/lib/contracts'
import { EthosScore } from './EthosScore'

export interface Trade {
  id: bigint
  seller: `0x${string}`
  buyer: `0x${string}`
  price: bigint
  title: string
  description: string
  status: number
  createdAt: bigint
  fundedAt: bigint
  disputeDeadline: bigint
}

interface TradeCardProps {
  trade: Trade
}

export function TradeCard({ trade }: TradeCardProps) {
  const priceEth = formatEther(trade.price)
  const createdDate = new Date(Number(trade.createdAt) * 1000)
  const status = trade.status as TradeStatus

  return (
    <Link href={`/trade/${trade.id.toString()}`}>
      <div className="card glass hover:border-base-500/50 hover-lift cursor-pointer group overflow-hidden relative">
        {/* Shine effect on hover */}
        <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
        
        {/* Header */}
        <div className="flex items-start justify-between mb-4 relative">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white group-hover:text-base-400 transition-colors line-clamp-1">
              {trade.title}
            </h3>
            <p className="text-sm text-gray-400 mt-1 line-clamp-2">
              {trade.description}
            </p>
          </div>
          <span className={`ml-3 px-3 py-1 rounded-full text-xs font-medium border ${getStatusClass(status)}`}>
            {getStatusLabel(status)}
          </span>
        </div>

        {/* Seller Info */}
        <div className="flex items-center gap-3 mb-4 pb-4 border-b border-dark-100/50">
          <div className="text-sm text-gray-400">Seller:</div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-300 font-mono">
              {trade.seller.slice(0, 6)}...{trade.seller.slice(-4)}
            </span>
            <EthosScore address={trade.seller} />
          </div>
        </div>

        {/* Price and Date */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold text-white group-hover:scale-105 transition-transform origin-left">
              {parseFloat(priceEth).toFixed(4)} <span className="text-base-400">ETH</span>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {createdDate.toLocaleDateString()}
            </div>
          </div>
          
          {status === TradeStatus.Open && (
            <div className="flex items-center gap-2 text-base-400 bg-base-500/10 px-3 py-2 rounded-lg group-hover:bg-base-500/20 transition-colors">
              <span className="text-sm font-medium">View</span>
              <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}

// Loading skeleton
export function TradeCardSkeleton() {
  return (
    <div className="card animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="h-6 bg-dark-100 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-dark-100 rounded w-full"></div>
        </div>
        <div className="h-6 w-16 bg-dark-100 rounded-full ml-3"></div>
      </div>
      <div className="flex items-center gap-3 mb-4 pb-4 border-b border-dark-100">
        <div className="h-4 w-24 bg-dark-100 rounded"></div>
        <div className="h-6 w-16 bg-dark-100 rounded-full"></div>
      </div>
      <div className="flex items-center justify-between">
        <div>
          <div className="h-8 w-32 bg-dark-100 rounded mb-2"></div>
          <div className="h-3 w-20 bg-dark-100 rounded"></div>
        </div>
      </div>
    </div>
  )
}
