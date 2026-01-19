'use client'

import { useState, useEffect } from 'react'
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther } from 'viem'
import { useRouter } from 'next/navigation'
import { ESCROW_ABI, ESCROW_ADDRESS } from '@/lib/contracts'
import { useToast } from './Toast'

export function CreateTradeForm() {
  const router = useRouter()
  const { address, isConnected } = useAccount()
  const { showToast } = useToast()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')

  const { writeContract, data: hash, isPending, error } = useWriteContract()

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  })

  // Show toast on success
  useEffect(() => {
    if (isSuccess) {
      showToast('🎉 Trade created successfully!', 'success')
    }
  }, [isSuccess, showToast])

  // Show toast on error
  useEffect(() => {
    if (error) {
      showToast(error.message || 'Failed to create trade', 'error')
    }
  }, [error, showToast])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title || !description || !price) {
      showToast('Please fill in all fields', 'warning')
      return
    }

    try {
      showToast('Please confirm the transaction in your wallet...', 'info')
      writeContract({
        address: ESCROW_ADDRESS,
        abi: ESCROW_ABI,
        functionName: 'createTrade',
        args: [title, description, parseEther(price)],
      })
    } catch (err) {
      console.error('Error creating trade:', err)
    }
  }

  if (isSuccess) {
    return (
      <div className="card glass text-center py-12 animate-scale-in">
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-r from-green-500 to-emerald-400 flex items-center justify-center animate-float">
          <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">Trade Created!</h3>
        <p className="text-gray-400 mb-6">Your trade is now live and visible to buyers.</p>
        <button
          onClick={() => router.push('/')}
          className="btn-primary hover-lift"
        >
          View All Trades
        </button>
      </div>
    )
  }

  if (!isConnected) {
    return (
      <div className="card glass text-center py-12 animate-fade-in">
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-base-500/20 flex items-center justify-center">
          <svg className="w-10 h-10 text-base-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Connect Your Wallet</h3>
        <p className="text-gray-400">Connect your wallet to create a trade listing.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="card glass animate-fade-in">
      <h2 className="text-xl font-bold text-white mb-6">Create New Trade</h2>

      <div className="space-y-6">
        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-2">
            Title
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Selling 100 USDC OTC"
            className="input"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what you're selling, delivery method, etc."
            rows={4}
            className="input resize-none"
            required
          />
        </div>

        {/* Price */}
        <div>
          <label htmlFor="price" className="block text-sm font-medium text-gray-300 mb-2">
            Price (ETH)
          </label>
          <div className="relative">
            <input
              type="number"
              id="price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
              step="0.0001"
              min="0"
              className="input pr-16"
              required
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
              <span className="text-base-400 font-medium">ETH</span>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {error.message || 'An error occurred'}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending || isConfirming}
          className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? 'Confirm in Wallet...' : isConfirming ? 'Creating Trade...' : 'Create Trade'}
        </button>
      </div>

      {/* Info Box */}
      <div className="mt-6 p-4 rounded-xl bg-base-500/10 border border-base-500/30">
        <h4 className="text-sm font-medium text-base-400 mb-2">How it works</h4>
        <ul className="text-sm text-gray-400 space-y-1">
          <li>• Buyers will see your Ethos reputation score</li>
          <li>• When a buyer funds the trade, ETH is held in escrow</li>
          <li>• You deliver the item, buyer confirms, you get paid</li>
          <li>• Disputes auto-refund after 7 days if unresolved</li>
        </ul>
      </div>
    </form>
  )
}
