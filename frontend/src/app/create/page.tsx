'use client'

import { CreateTradeForm } from '@/components/CreateTradeForm'
import { EthosScore } from '@/components/EthosScore'
import { useAccount } from 'wagmi'

export default function CreateTradePage() {
  const { address, isConnected } = useAccount()

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Create a Trade</h1>
        <p className="text-gray-400">
          List something for sale. Buyers will see your Ethos reputation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          <CreateTradeForm />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Your Reputation */}
          {isConnected && address && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Your Reputation</h3>
              <EthosScore address={address} showDetails />
              <p className="text-xs text-gray-500 mt-3">
                This is what buyers will see when viewing your trade.
              </p>
            </div>
          )}

          {/* Tips */}
          <div className="card bg-gradient-to-br from-base-900/50 to-dark-50">
            <h3 className="text-lg font-semibold text-white mb-4">💡 Tips for Success</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start gap-2">
                <span className="text-base-400">✓</span>
                <span>Write a clear, detailed description</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-base-400">✓</span>
                <span>Set a fair market price</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-base-400">✓</span>
                <span>Respond quickly when funded</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-base-400">✓</span>
                <span>Build your Ethos reputation for more trust</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
