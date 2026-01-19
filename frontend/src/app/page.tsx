'use client'

import Link from 'next/link'
import { useState, useMemo } from 'react'
import { useReadContract } from 'wagmi'
import { formatEther } from 'viem'
import { ESCROW_ABI, ESCROW_ADDRESS } from '@/lib/contracts'
import { TradeCard, TradeCardSkeleton, type Trade } from '@/components/TradeCard'
import { SearchFilter, type FilterOptions } from '@/components/SearchFilter'

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState<FilterOptions>({
    minPrice: '',
    maxPrice: '',
    sortBy: 'newest',
  })

  const { data: trades, isLoading, error } = useReadContract({
    address: ESCROW_ADDRESS,
    abi: ESCROW_ABI,
    functionName: 'getOpenTrades',
    args: [BigInt(0), BigInt(50)],
  })

  // Filter and sort trades
  const filteredTrades = useMemo(() => {
    if (!trades) return []
    
    let result = [...(trades as Trade[])]

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.description.toLowerCase().includes(query)
      )
    }

    // Price filters
    if (filters.minPrice) {
      const minWei = BigInt(Math.floor(parseFloat(filters.minPrice) * 1e18))
      result = result.filter((t) => t.price >= minWei)
    }
    if (filters.maxPrice) {
      const maxWei = BigInt(Math.floor(parseFloat(filters.maxPrice) * 1e18))
      result = result.filter((t) => t.price <= maxWei)
    }

    // Sort
    switch (filters.sortBy) {
      case 'oldest':
        result.sort((a, b) => Number(a.createdAt - b.createdAt))
        break
      case 'price_low':
        result.sort((a, b) => Number(a.price - b.price))
        break
      case 'price_high':
        result.sort((a, b) => Number(b.price - a.price))
        break
      case 'newest':
      default:
        result.sort((a, b) => Number(b.createdAt - a.createdAt))
    }

    return result
  }, [trades, searchQuery, filters])

  return (
    <div>
      {/* Hero Section */}
      <div className="relative text-center mb-16 py-8">
        {/* Background glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-base-500/10 rounded-full blur-3xl" />
        </div>
        
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-base-500/10 border border-base-500/30 text-base-400 text-sm mb-6 animate-fade-in">
            <span className="animate-pulse">🔵</span>
            Built on Base • Powered by Ethos
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 animate-fade-in">
            P2P Trading with{' '}
            <span className="gradient-text">Trust</span>
          </h1>
          
          <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto animate-fade-in">
            Trade crypto OTC safely. See seller reputation before you buy.
            Secure escrow. Dispute protection. Zero trust required.
          </p>
          
          <div className="flex items-center justify-center gap-4 animate-fade-in">
            <Link href="/create" className="btn-primary hover-lift flex items-center gap-2">
              <span>+</span> Create Trade
            </Link>
            <a
              href="https://app.ethos.network"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary hover-lift"
            >
              Build Reputation →
            </a>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <div className="card text-center hover-lift group cursor-default">
          <div className="text-3xl mb-2 group-hover:animate-float">🔒</div>
          <div className="text-lg font-semibold text-white">Secure Escrow</div>
          <div className="text-xs text-gray-500 mt-1">Funds held safely</div>
        </div>
        <div className="card text-center hover-lift group cursor-default">
          <div className="text-3xl mb-2 group-hover:animate-float">⭐</div>
          <div className="text-lg font-semibold text-white">Ethos Reputation</div>
          <div className="text-xs text-gray-500 mt-1">On-chain credibility</div>
        </div>
        <div className="card text-center hover-lift group cursor-default">
          <div className="text-3xl mb-2 group-hover:animate-float">⚡</div>
          <div className="text-lg font-semibold text-white">Base Network</div>
          <div className="text-xs text-gray-500 mt-1">Fast & cheap txns</div>
        </div>
        <div className="card text-center hover-lift group cursor-default">
          <div className="text-3xl mb-2 group-hover:animate-float">🛡️</div>
          <div className="text-lg font-semibold text-white">Dispute Protection</div>
          <div className="text-xs text-gray-500 mt-1">7-day safety net</div>
        </div>
      </div>

      {/* Open Trades */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Open Trades</h2>
          <div className="text-sm text-gray-400">
            {filteredTrades.length} available
          </div>
        </div>

        {/* Search & Filter */}
        <SearchFilter onSearch={setSearchQuery} onFilterChange={setFilters} />

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <TradeCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="card glass text-center py-12 animate-fade-in">
            <div className="text-red-400 mb-2">⚠️ Error loading trades</div>
            <p className="text-gray-500 text-sm">
              Make sure you&apos;re connected to Base network
            </p>
          </div>
        ) : filteredTrades.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrades.map((trade, index) => (
              <div key={trade.id.toString()} className="animate-scale-in" style={{ animationDelay: `${index * 50}ms` }}>
                <TradeCard trade={trade} />
              </div>
            ))}
          </div>
        ) : trades && (trades as Trade[]).length > 0 ? (
          <div className="card glass text-center py-12 animate-fade-in">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-base-500/20 flex items-center justify-center">
              <span className="text-3xl">🔍</span>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No Matching Trades</h3>
            <p className="text-gray-400 mb-4">Try adjusting your search or filters</p>
            <button 
              onClick={() => { setSearchQuery(''); setFilters({ minPrice: '', maxPrice: '', sortBy: 'newest' }); }}
              className="text-base-400 hover:text-base-300 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="card glass text-center py-12 animate-fade-in">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-dark-100 flex items-center justify-center animate-float">
              <span className="text-3xl">📭</span>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No Open Trades</h3>
            <p className="text-gray-400 mb-6">Be the first to create a trade listing!</p>
            <Link href="/create" className="btn-primary hover-lift">
              Create Trade
            </Link>
          </div>
        )}
      </div>

      {/* How it Works */}
      <div className="mt-16 animate-fade-in" style={{ animationDelay: '400ms' }}>
        <h2 className="text-2xl font-bold text-white text-center mb-2">How It Works</h2>
        <p className="text-gray-400 text-center mb-8">Safe, reputation-backed trading in 4 simple steps</p>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card glass text-center hover-lift group">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-gradient-to-r from-base-600 to-base-400 flex items-center justify-center text-white font-bold group-hover:scale-110 transition-transform">
              1
            </div>
            <h3 className="font-semibold text-white mb-2">Create Trade</h3>
            <p className="text-sm text-gray-400">
              Seller lists what they&apos;re selling and sets the price
            </p>
          </div>
          <div className="card glass text-center hover-lift group">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-gradient-to-r from-base-600 to-base-400 flex items-center justify-center text-white font-bold group-hover:scale-110 transition-transform">
              2
            </div>
            <h3 className="font-semibold text-white mb-2">Check Reputation</h3>
            <p className="text-sm text-gray-400">
              Buyer views seller&apos;s Ethos score before proceeding
            </p>
          </div>
          <div className="card glass text-center hover-lift group">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-gradient-to-r from-base-600 to-base-400 flex items-center justify-center text-white font-bold group-hover:scale-110 transition-transform">
              3
            </div>
            <h3 className="font-semibold text-white mb-2">Fund Escrow</h3>
            <p className="text-sm text-gray-400">
              Buyer deposits ETH which is held securely in escrow
            </p>
          </div>
          <div className="card glass text-center hover-lift group">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-gradient-to-r from-base-600 to-base-400 flex items-center justify-center text-white font-bold group-hover:scale-110 transition-transform">
              4
            </div>
            <h3 className="font-semibold text-white mb-2">Confirm & Release</h3>
            <p className="text-sm text-gray-400">
              Buyer confirms delivery, seller receives payment
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
