'use client'

import { useParams } from 'next/navigation'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { formatEther } from 'viem'
import Link from 'next/link'
import { ESCROW_ABI, ESCROW_ADDRESS, TradeStatus, getStatusLabel, getStatusClass } from '@/lib/contracts'
import { EthosScore } from '@/components/EthosScore'
import type { Trade } from '@/components/TradeCard'

export default function TradeDetailPage() {
  const params = useParams()
  const tradeId = params.id as string
  const { address, isConnected } = useAccount()

  const { data: trade, isLoading, refetch } = useReadContract({
    address: ESCROW_ADDRESS,
    abi: ESCROW_ABI,
    functionName: 'getTrade',
    args: [BigInt(tradeId)],
  })

  const { writeContract, data: hash, isPending } = useWriteContract()

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  })

  // Refetch after successful transaction
  if (isSuccess) {
    refetch()
  }

  const handleFund = () => {
    if (!trade) return
    writeContract({
      address: ESCROW_ADDRESS,
      abi: ESCROW_ABI,
      functionName: 'fundTrade',
      args: [BigInt(tradeId)],
      value: (trade as Trade).price,
    })
  }

  const handleConfirm = () => {
    writeContract({
      address: ESCROW_ADDRESS,
      abi: ESCROW_ABI,
      functionName: 'confirmDelivery',
      args: [BigInt(tradeId)],
    })
  }

  const handleDispute = () => {
    writeContract({
      address: ESCROW_ADDRESS,
      abi: ESCROW_ABI,
      functionName: 'dispute',
      args: [BigInt(tradeId)],
    })
  }

  const handleClaimRefund = () => {
    writeContract({
      address: ESCROW_ADDRESS,
      abi: ESCROW_ABI,
      functionName: 'claimRefund',
      args: [BigInt(tradeId)],
    })
  }

  const handleCancel = () => {
    writeContract({
      address: ESCROW_ADDRESS,
      abi: ESCROW_ABI,
      functionName: 'cancelTrade',
      args: [BigInt(tradeId)],
    })
  }

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card animate-pulse">
          <div className="h-8 bg-dark-100 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-dark-100 rounded w-full mb-2"></div>
          <div className="h-4 bg-dark-100 rounded w-2/3"></div>
        </div>
      </div>
    )
  }

  if (!trade) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card text-center py-12">
          <h2 className="text-xl font-bold text-white mb-2">Trade Not Found</h2>
          <p className="text-gray-400 mb-6">This trade doesn&apos;t exist or has been removed.</p>
          <Link href="/" className="btn-primary">
            Browse Trades
          </Link>
        </div>
      </div>
    )
  }

  const t = trade as Trade
  const status = t.status as TradeStatus
  const priceEth = formatEther(t.price)
  const createdDate = new Date(Number(t.createdAt) * 1000)
  const isSeller = address?.toLowerCase() === t.seller.toLowerCase()
  const isBuyer = address?.toLowerCase() === t.buyer.toLowerCase()
  const disputeDeadline = t.disputeDeadline > 0 ? new Date(Number(t.disputeDeadline) * 1000) : null
  const canClaimRefund = status === TradeStatus.Disputed && disputeDeadline && new Date() > disputeDeadline

  return (
    <div className="max-w-2xl mx-auto">
      {/* Back Link */}
      <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Trades
      </Link>

      {/* Trade Details */}
      <div className="card mb-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">{t.title}</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusClass(status)}`}>
              {getStatusLabel(status)}
            </span>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white">
              {parseFloat(priceEth).toFixed(4)}
            </div>
            <div className="text-base-400 font-medium">ETH</div>
          </div>
        </div>

        <div className="mb-6 pb-6 border-b border-dark-100">
          <h3 className="text-sm font-medium text-gray-400 mb-2">Description</h3>
          <p className="text-gray-300">{t.description}</p>
        </div>

        <div className="text-sm text-gray-500">
          Created {createdDate.toLocaleDateString()} at {createdDate.toLocaleTimeString()}
        </div>
      </div>

      {/* Seller Info */}
      <div className="card mb-6">
        <h3 className="text-lg font-semibold text-white mb-4">Seller</h3>
        <EthosScore address={t.seller} showDetails />
        {isSeller && (
          <div className="mt-4 px-3 py-2 bg-base-500/10 border border-base-500/30 rounded-lg text-sm text-base-400">
            This is your trade listing
          </div>
        )}
      </div>

      {/* Buyer Info (if funded) */}
      {t.buyer !== '0x0000000000000000000000000000000000000000' && (
        <div className="card mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">Buyer</h3>
          <EthosScore address={t.buyer} showDetails />
          {isBuyer && (
            <div className="mt-4 px-3 py-2 bg-green-500/10 border border-green-500/30 rounded-lg text-sm text-green-400">
              You are the buyer
            </div>
          )}
        </div>
      )}

      {/* Dispute Info */}
      {status === TradeStatus.Disputed && disputeDeadline && (
        <div className="card mb-6 border-orange-500/30 bg-orange-500/5">
          <h3 className="text-lg font-semibold text-orange-400 mb-2">⚠️ Trade Disputed</h3>
          <p className="text-gray-400 mb-4">
            This trade is in dispute. If not resolved, the buyer can claim a refund after the deadline.
          </p>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Refund available:</span>
            <span className="font-mono text-orange-400">
              {disputeDeadline.toLocaleDateString()} {disputeDeadline.toLocaleTimeString()}
            </span>
          </div>
        </div>
      )}

      {/* Actions */}
      {isConnected && (
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Actions</h3>

          {/* Open - Buyer can fund */}
          {status === TradeStatus.Open && !isSeller && (
            <button
              onClick={handleFund}
              disabled={isPending || isConfirming}
              className="w-full btn-primary disabled:opacity-50"
            >
              {isPending ? 'Confirm in Wallet...' : isConfirming ? 'Processing...' : `Fund Trade (${parseFloat(priceEth).toFixed(4)} ETH)`}
            </button>
          )}

          {/* Open - Seller can cancel */}
          {status === TradeStatus.Open && isSeller && (
            <button
              onClick={handleCancel}
              disabled={isPending || isConfirming}
              className="w-full btn-secondary disabled:opacity-50"
            >
              {isPending ? 'Confirm in Wallet...' : isConfirming ? 'Processing...' : 'Cancel Trade'}
            </button>
          )}

          {/* Funded - Buyer can confirm or dispute */}
          {status === TradeStatus.Funded && isBuyer && (
            <div className="space-y-3">
              <button
                onClick={handleConfirm}
                disabled={isPending || isConfirming}
                className="w-full btn-primary disabled:opacity-50"
              >
                {isPending ? 'Confirm in Wallet...' : isConfirming ? 'Processing...' : '✓ Confirm Delivery'}
              </button>
              <button
                onClick={handleDispute}
                disabled={isPending || isConfirming}
                className="w-full btn-secondary text-orange-400 border-orange-500/30 hover:border-orange-500 disabled:opacity-50"
              >
                {isPending ? 'Confirm in Wallet...' : isConfirming ? 'Processing...' : '⚠️ Open Dispute'}
              </button>
            </div>
          )}

          {/* Funded - Seller waiting */}
          {status === TradeStatus.Funded && isSeller && (
            <div className="text-center py-4">
              <div className="text-yellow-400 mb-2">⏳ Waiting for buyer confirmation</div>
              <p className="text-gray-400 text-sm">
                Deliver the item to the buyer, then they will confirm and release your payment.
              </p>
            </div>
          )}

          {/* Disputed - Buyer can still confirm or claim refund */}
          {status === TradeStatus.Disputed && isBuyer && (
            <div className="space-y-3">
              <button
                onClick={handleConfirm}
                disabled={isPending || isConfirming}
                className="w-full btn-primary disabled:opacity-50"
              >
                {isPending ? 'Confirm in Wallet...' : isConfirming ? 'Processing...' : '✓ Confirm Delivery'}
              </button>
              {canClaimRefund && (
                <button
                  onClick={handleClaimRefund}
                  disabled={isPending || isConfirming}
                  className="w-full btn-secondary disabled:opacity-50"
                >
                  {isPending ? 'Confirm in Wallet...' : isConfirming ? 'Processing...' : 'Claim Refund'}
                </button>
              )}
            </div>
          )}

          {/* Completed */}
          {status === TradeStatus.Completed && (
            <div className="text-center py-4">
              <div className="text-green-400 text-xl mb-2">✓ Trade Completed</div>
              <p className="text-gray-400 text-sm">
                This trade has been successfully completed.
              </p>
            </div>
          )}

          {/* Cancelled */}
          {status === TradeStatus.Cancelled && (
            <div className="text-center py-4">
              <div className="text-gray-400 text-xl mb-2">Trade Cancelled</div>
              <p className="text-gray-500 text-sm">
                This trade was cancelled by the seller.
              </p>
            </div>
          )}

          {/* Refunded */}
          {status === TradeStatus.Refunded && (
            <div className="text-center py-4">
              <div className="text-red-400 text-xl mb-2">Trade Refunded</div>
              <p className="text-gray-400 text-sm">
                The buyer has been refunded after the dispute period.
              </p>
            </div>
          )}
        </div>
      )}

      {!isConnected && status === TradeStatus.Open && (
        <div className="card text-center py-6">
          <p className="text-gray-400 mb-4">Connect your wallet to fund this trade</p>
        </div>
      )}
    </div>
  )
}
