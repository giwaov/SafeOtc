// Ethos API Client for SafeOTC
// API Docs: https://developers.ethos.network/

const ETHOS_BASE_URL = 'https://api.ethos.network/api/v2'
const CLIENT_ID = 'safeotc@1.0.0'

interface EthosScore {
  score: number
  reviews: {
    received: {
      positive: number
      neutral: number
      negative: number
    }
  }
  vouches: {
    received: {
      count: number
      amountWeiTotal: string
    }
  }
}

interface EthosProfile {
  id: number
  profileId: number
  displayName: string
  username: string
  avatarUrl: string | null
  description: string | null
  score: number
  status: string
  userkeys: string[]
  xpTotal: number
  stats: {
    review: {
      received: {
        positive: number
        neutral: number
        negative: number
      }
    }
    vouch: {
      given: {
        amountWeiTotal: string
        count: number
      }
      received: {
        amountWeiTotal: string
        count: number
      }
    }
  }
}

export interface UserReputation {
  address: string
  score: number
  tier: 'diamond' | 'gold' | 'silver' | 'bronze' | 'unknown'
  positiveReviews: number
  negativeReviews: number
  vouchesReceived: number
  vouchesGiven: number
  vouchAmountEth: number
  displayName: string | null
  avatarUrl: string | null
}

function getScoreTier(score: number): UserReputation['tier'] {
  if (score >= 1900) return 'diamond'
  if (score >= 1700) return 'gold'
  if (score >= 1400) return 'silver'
  if (score >= 1000) return 'bronze'
  return 'unknown'
}

function weiToEth(wei: string): number {
  try {
    return Number(BigInt(wei)) / 1e18
  } catch {
    return 0
  }
}

export async function getEthosScore(address: string): Promise<number | null> {
  try {
    const response = await fetch(
      `${ETHOS_BASE_URL}/score/address?address=${address}`,
      {
        headers: {
          'X-Ethos-Client': CLIENT_ID,
        },
        cache: 'no-store',
      }
    )

    if (!response.ok) {
      console.warn('Failed to fetch Ethos score:', response.status)
      return null
    }

    const data = await response.json()
    return data.score || null
  } catch (error) {
    console.error('Error fetching Ethos score:', error)
    return null
  }
}

export async function getEthosProfile(address: string): Promise<EthosProfile | null> {
  try {
    const response = await fetch(
      `${ETHOS_BASE_URL}/users/by/address/${address}`,
      {
        headers: {
          'X-Ethos-Client': CLIENT_ID,
        },
        cache: 'no-store',
      }
    )

    if (!response.ok) {
      return null
    }

    return await response.json()
  } catch (error) {
    console.error('Error fetching Ethos profile:', error)
    return null
  }
}

export async function getUserReputation(address: string): Promise<UserReputation> {
  const [score, profile] = await Promise.all([
    getEthosScore(address),
    getEthosProfile(address),
  ])

  const actualScore = score ?? 0

  return {
    address,
    score: actualScore,
    tier: getScoreTier(actualScore),
    positiveReviews: profile?.stats?.review?.received?.positive ?? 0,
    negativeReviews: profile?.stats?.review?.received?.negative ?? 0,
    vouchesReceived: profile?.stats?.vouch?.received?.count ?? 0,
    vouchesGiven: profile?.stats?.vouch?.given?.count ?? 0,
    vouchAmountEth: weiToEth(profile?.stats?.vouch?.received?.amountWeiTotal ?? '0'),
    displayName: profile?.displayName ?? null,
    avatarUrl: profile?.avatarUrl ?? null,
  }
}

// Get tier colors for UI
export function getTierColors(tier: UserReputation['tier']) {
  switch (tier) {
    case 'diamond':
      return {
        bg: 'bg-purple-500/20',
        text: 'text-purple-400',
        border: 'border-purple-500/30',
        label: 'Diamond',
      }
    case 'gold':
      return {
        bg: 'bg-yellow-500/20',
        text: 'text-yellow-400',
        border: 'border-yellow-500/30',
        label: 'Gold',
      }
    case 'silver':
      return {
        bg: 'bg-gray-300/20',
        text: 'text-gray-300',
        border: 'border-gray-300/30',
        label: 'Silver',
      }
    case 'bronze':
      return {
        bg: 'bg-orange-500/20',
        text: 'text-orange-400',
        border: 'border-orange-500/30',
        label: 'Bronze',
      }
    default:
      return {
        bg: 'bg-gray-500/20',
        text: 'text-gray-400',
        border: 'border-gray-500/30',
        label: 'Unknown',
      }
  }
}

// Get score color based on value
export function getScoreColor(score: number): string {
  if (score >= 1700) return 'text-green-400'
  if (score >= 1400) return 'text-yellow-400'
  if (score >= 1000) return 'text-orange-400'
  return 'text-red-400'
}

// Ethos profile link
export function getEthosProfileUrl(address: string): string {
  return `https://app.ethos.network/profile/${address}`
}
