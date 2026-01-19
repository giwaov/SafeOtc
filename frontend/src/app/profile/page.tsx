'use client'

import { useAccount } from 'wagmi'
import { useEffect, useState } from 'react'
import { getUserReputation, UserReputation, getTierColors } from '@/lib/ethos'
import { ReputationChart } from '@/components/ReputationChart'
import Link from 'next/link'

export default function ProfilePage() {
  const { address, isConnected } = useAccount()
  const [reputation, setReputation] = useState<UserReputation | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (address) {
      setLoading(true)
      getUserReputation(address)
        .then(setReputation)
        .catch(console.error)
        .finally(() => setLoading(false))
    }
  }, [address])

  if (!isConnected) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card glass text-center py-16 animate-fade-in">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-base-500/20 flex items-center justify-center">
            <svg className="w-12 h-12 text-base-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Your Profile</h1>
          <p className="text-gray-400 mb-6">Connect your wallet to view your reputation</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="card glass animate-pulse">
          <div className="flex items-center gap-6 mb-8">
            <div className="w-24 h-24 rounded-full bg-dark-100"></div>
            <div className="flex-1">
              <div className="h-8 w-48 bg-dark-100 rounded mb-2"></div>
              <div className="h-4 w-32 bg-dark-100 rounded"></div>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-dark-100 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const tierColors = reputation ? getTierColors(reputation.tier) : { bg: 'bg-gray-500/20', text: 'text-gray-400', border: 'border-gray-500/30' }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Profile Header */}
      <div className="card glass animate-fade-in">
        <div className="flex flex-col md:flex-row items-center gap-6">
          {/* Avatar with score ring */}
          <div className="relative">
            <div className={`w-28 h-28 rounded-full ${tierColors.bg} flex items-center justify-center border-4 ${tierColors.border}`}>
              <span className="text-4xl font-bold gradient-text">{reputation?.score ?? '?'}</span>
            </div>
            <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full ${tierColors.bg} border ${tierColors.border}`}>
              <span className={`text-xs font-medium ${tierColors.text} uppercase tracking-wide`}>
                {reputation?.tier ?? 'Unknown'}
              </span>
            </div>
          </div>

          {/* User Info */}
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-2xl font-bold text-white mb-1">Your Reputation</h1>
            <p className="text-gray-400 font-mono text-sm mb-4">
              {address?.slice(0, 8)}...{address?.slice(-6)}
            </p>
            <p className="text-gray-300">
              {reputation && reputation.score >= 1500 
                ? '🌟 You have excellent reputation! Buyers will trust your trades.'
                : reputation && reputation.score >= 1000
                ? '✨ Good standing! Keep building your reputation.'
                : reputation && reputation.score >= 500
                ? '📈 Building reputation. Complete more vouches to improve.'
                : '🆕 New to Ethos? Start building your on-chain reputation!'}
            </p>
          </div>

          {/* Action Button */}
          <div>
            <a 
              href="https://ethos.network" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn-primary hover-lift inline-flex items-center gap-2"
            >
              <span>View on Ethos</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card glass text-center hover-lift">
          <div className="text-3xl font-bold text-white mb-1">{reputation?.positiveReviews ?? 0}</div>
          <div className="text-sm text-gray-400">Positive Reviews</div>
          <div className="text-2xl mt-2">👍</div>
        </div>
        <div className="card glass text-center hover-lift">
          <div className="text-3xl font-bold text-white mb-1">{reputation?.negativeReviews ?? 0}</div>
          <div className="text-sm text-gray-400">Negative Reviews</div>
          <div className="text-2xl mt-2">👎</div>
        </div>
        <div className="card glass text-center hover-lift">
          <div className="text-3xl font-bold text-white mb-1">{reputation?.vouchesReceived ?? 0}</div>
          <div className="text-sm text-gray-400">Vouches Received</div>
          <div className="text-2xl mt-2">🤝</div>
        </div>
        <div className="card glass text-center hover-lift">
          <div className="text-3xl font-bold text-white mb-1">{reputation?.vouchesGiven ?? 0}</div>
          <div className="text-sm text-gray-400">Vouches Given</div>
          <div className="text-2xl mt-2">💪</div>
        </div>
      </div>

      {/* Reputation Breakdown */}
      {reputation && address && (
        <div className="card glass animate-fade-in" style={{ animationDelay: '200ms' }}>
          <h2 className="text-xl font-bold text-white mb-6">Reputation Breakdown</h2>
          <ReputationChart address={address} />
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link href="/create" className="card glass hover-lift group cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-base-600 to-base-400 flex items-center justify-center text-white">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white group-hover:text-base-400 transition-colors">Create Trade</h3>
              <p className="text-sm text-gray-400">List something for sale</p>
            </div>
            <svg className="w-5 h-5 text-gray-500 group-hover:text-base-400 group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </Link>
        <Link href="/my-trades" className="card glass hover-lift group cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 flex items-center justify-center text-white">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white group-hover:text-purple-400 transition-colors">My Trades</h3>
              <p className="text-sm text-gray-400">View your active trades</p>
            </div>
            <svg className="w-5 h-5 text-gray-500 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </Link>
      </div>

      {/* Tips Card */}
      <div className="card glass border-base-500/30 animate-fade-in" style={{ animationDelay: '300ms' }}>
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span>💡</span> Improve Your Reputation
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-dark-100/50">
            <h4 className="font-medium text-white mb-2">Get Vouched</h4>
            <p className="text-sm text-gray-400">Ask trusted friends and business partners to vouch for you on Ethos Network.</p>
          </div>
          <div className="p-4 rounded-xl bg-dark-100/50">
            <h4 className="font-medium text-white mb-2">Complete Trades</h4>
            <p className="text-sm text-gray-400">Successfully complete trades and earn positive reviews from buyers.</p>
          </div>
          <div className="p-4 rounded-xl bg-dark-100/50">
            <h4 className="font-medium text-white mb-2">Be Responsive</h4>
            <p className="text-sm text-gray-400">Quick responses and professional communication build trust.</p>
          </div>
          <div className="p-4 rounded-xl bg-dark-100/50">
            <h4 className="font-medium text-white mb-2">Vouch for Others</h4>
            <p className="text-sm text-gray-400">Build your network by vouching for trustworthy users.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
