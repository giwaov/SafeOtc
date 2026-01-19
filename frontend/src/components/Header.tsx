'use client'

import { useState, useEffect } from 'react'
import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { injected } from 'wagmi/connectors'
import Link from 'next/link'
import { EthosScore } from './EthosScore'

export function Header() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()
  const { disconnect } = useDisconnect()
  
  // Prevent hydration mismatch by only rendering wallet-dependent UI after mount
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <header className="border-b border-dark-50 bg-dark-200/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-base-gradient flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="text-xl font-bold">🔒</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white group-hover:text-base-400 transition-colors">SafeOTC</h1>
              <p className="text-xs text-gray-400">on Base</p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="/"
              className="text-gray-300 hover:text-white transition-colors"
            >
              Browse
            </Link>
            <Link
              href="/create"
              className="text-gray-300 hover:text-white transition-colors"
            >
              Create Trade
            </Link>
            {mounted && isConnected && (
              <>
                <Link
                  href="/my-trades"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  My Trades
                </Link>
                <Link
                  href="/profile"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Profile
                </Link>
              </>
            )}
          </nav>

          {/* Wallet Connection */}
          <div className="flex items-center gap-4">
            {!mounted ? (
              <div className="w-32 h-10 bg-dark-100 rounded-xl animate-pulse"></div>
            ) : isConnected && address ? (
              <div className="flex items-center gap-3">
                <Link href="/profile" className="hover:scale-105 transition-transform">
                  <EthosScore address={address} />
                </Link>
                <Link href="/profile" className="flex items-center gap-2 bg-dark-50 rounded-xl px-4 py-2 border border-dark-100 hover:border-base-500/50 transition-colors group">
                  <div className="w-2 h-2 rounded-full bg-green-400 group-hover:animate-pulse"></div>
                  <span className="text-sm text-gray-300 group-hover:text-white transition-colors">
                    {address.slice(0, 6)}...{address.slice(-4)}
                  </span>
                </Link>
                <button
                  onClick={() => disconnect()}
                  className="text-gray-400 hover:text-red-400 text-sm transition-colors"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={() => connect({ connector: injected() })}
                className="btn-primary hover-glow"
              >
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
