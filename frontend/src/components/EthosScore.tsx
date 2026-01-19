'use client'

import { useEffect, useState } from 'react'
import { getUserReputation, getTierColors, getScoreColor, getEthosProfileUrl, type UserReputation } from '@/lib/ethos'

interface EthosScoreProps {
  address: string
  showDetails?: boolean
}

export function EthosScore({ address, showDetails = false }: EthosScoreProps) {
  const [reputation, setReputation] = useState<UserReputation | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchReputation() {
      setLoading(true)
      try {
        const rep = await getUserReputation(address)
        setReputation(rep)
      } catch (error) {
        console.error('Error fetching reputation:', error)
      }
      setLoading(false)
    }

    if (address) {
      fetchReputation()
    }
  }, [address])

  if (loading) {
    return (
      <div className="animate-pulse flex items-center gap-2">
        <div className="w-16 h-6 bg-dark-100 rounded-full"></div>
      </div>
    )
  }

  if (!reputation) {
    return (
      <span className="badge-unknown">
        No Score
      </span>
    )
  }

  const tierColors = getTierColors(reputation.tier)
  const scoreColor = getScoreColor(reputation.score)

  if (!showDetails) {
    return (
      <a
        href={getEthosProfileUrl(address)}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${tierColors.bg} ${tierColors.text} border ${tierColors.border} hover:opacity-80 transition-opacity`}
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
        </svg>
        <span className={scoreColor}>{reputation.score}</span>
      </a>
    )
  }

  return (
    <a
      href={getEthosProfileUrl(address)}
      target="_blank"
      rel="noopener noreferrer"
      className="card hover:border-base-500/50 transition-colors"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {reputation.avatarUrl ? (
            <img
              src={reputation.avatarUrl}
              alt=""
              className="w-12 h-12 rounded-full"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-base-gradient flex items-center justify-center">
              <span className="text-xl">👤</span>
            </div>
          )}
          <div>
            <h3 className="font-semibold text-white">
              {reputation.displayName || `${address.slice(0, 6)}...${address.slice(-4)}`}
            </h3>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${tierColors.bg} ${tierColors.text} border ${tierColors.border}`}>
              {tierColors.label}
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className={`text-3xl font-bold ${scoreColor}`}>
            {reputation.score}
          </div>
          <div className="text-xs text-gray-400">Ethos Score</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-dark-100">
        <div className="text-center">
          <div className="text-lg font-semibold text-green-400">
            +{reputation.positiveReviews}
          </div>
          <div className="text-xs text-gray-400">Positive</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold text-red-400">
            -{reputation.negativeReviews}
          </div>
          <div className="text-xs text-gray-400">Negative</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold text-blue-400">
            {reputation.vouchesReceived}
          </div>
          <div className="text-xs text-gray-400">Vouches</div>
        </div>
      </div>

      {reputation.vouchAmountEth > 0 && (
        <div className="mt-3 pt-3 border-t border-dark-100 text-center">
          <span className="text-sm text-gray-400">
            {reputation.vouchAmountEth.toFixed(4)} ETH vouched
          </span>
        </div>
      )}
    </a>
  )
}
