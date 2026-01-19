'use client'

import { useEffect, useState } from 'react'
import { getUserReputation, type UserReputation } from '@/lib/ethos'

interface ReputationChartProps {
  address: string
}

// Simple radar/spider chart for reputation breakdown
export function ReputationChart({ address }: ReputationChartProps) {
  const [reputation, setReputation] = useState<UserReputation | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetch() {
      setLoading(true)
      try {
        const rep = await getUserReputation(address)
        setReputation(rep)
      } catch (error) {
        console.error('Error:', error)
      }
      setLoading(false)
    }
    if (address) fetch()
  }, [address])

  if (loading) {
    return (
      <div className="card animate-pulse">
        <div className="h-64 bg-dark-100 rounded-xl"></div>
      </div>
    )
  }

  if (!reputation) {
    return (
      <div className="card text-center py-8">
        <p className="text-gray-400">No reputation data available</p>
      </div>
    )
  }

  // Normalize values for chart (0-100 scale)
  const maxScore = 2000
  const scorePercent = Math.min((reputation.score / maxScore) * 100, 100)
  const reviewPercent = Math.min(reputation.positiveReviews * 5, 100)
  const vouchPercent = Math.min(reputation.vouchesReceived * 10, 100)
  const trustPercent = reputation.negativeReviews > 0 
    ? Math.max(100 - reputation.negativeReviews * 20, 0)
    : 100

  const stats = [
    { label: 'Score', value: scorePercent, color: 'text-base-400', displayValue: reputation.score },
    { label: 'Reviews', value: reviewPercent, color: 'text-green-400', displayValue: `+${reputation.positiveReviews}` },
    { label: 'Vouches', value: vouchPercent, color: 'text-purple-400', displayValue: reputation.vouchesReceived },
    { label: 'Trust', value: trustPercent, color: 'text-yellow-400', displayValue: `${trustPercent.toFixed(0)}%` },
  ]

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-white mb-6">Reputation Breakdown</h3>
      
      {/* Stats Bars */}
      <div className="space-y-4">
        {stats.map((stat) => (
          <div key={stat.label}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">{stat.label}</span>
              <span className={`text-sm font-medium ${stat.color}`}>{stat.displayValue}</span>
            </div>
            <div className="h-2 bg-dark-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ease-out ${
                  stat.label === 'Score' ? 'bg-base-500' :
                  stat.label === 'Reviews' ? 'bg-green-500' :
                  stat.label === 'Vouches' ? 'bg-purple-500' :
                  'bg-yellow-500'
                }`}
                style={{ width: `${stat.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Vouch Amount */}
      {reputation.vouchAmountEth > 0 && (
        <div className="mt-6 pt-4 border-t border-dark-100">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">ETH Vouched</span>
            <span className="text-lg font-bold text-base-400">
              {reputation.vouchAmountEth.toFixed(4)} ETH
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
