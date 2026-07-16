import './App.css'
import { useState } from 'react'
import { WalletProvider, useWallet } from './context/WalletContext'
import ConnectWalletModal from './components/ConnectWalletModal'
import UserAvatar from './components/UserAvatar'
import ArweaveStorage from './components/ArweaveStorage'

function AppContent() {
  const { isConnected } = useWallet()
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <div className="app-shell">
      {/* Ambient background orbs */}
      <div className="app-bg-orbs" aria-hidden="true">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* Sticky header */}
      <header className="app-header">
        <div className="app-brand">
          <svg width="28" height="28" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="20" stroke="url(#h-logo-grad)" strokeWidth="2.5" fill="none" />
            <circle cx="24" cy="24" r="12" stroke="url(#h-logo-grad)" strokeWidth="1.5" fill="none" opacity="0.6" />
            <circle cx="24" cy="24" r="4" fill="url(#h-logo-grad)" />
            <defs>
              <linearGradient id="h-logo-grad" x1="4" y1="4" x2="44" y2="44">
                <stop stopColor="#c084fc" />
                <stop offset="0.5" stopColor="#818cf8" />
                <stop offset="1" stopColor="#6dd5ed" />
              </linearGradient>
            </defs>
          </svg>
          <span className="app-brand-text">Permaweb Zero</span>
        </div>

        <div className="app-header-actions">
          {isConnected ? (
            <UserAvatar />
          ) : (
            <button
              className="login-btn"
              onClick={() => setModalOpen(true)}
            >
              Login
            </button>
          )}
        </div>
      </header>

      {/* Main content area */}
      <main className="app-main">
        {isConnected ? (
          <ArweaveStorage />
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[40vh] text-white/50 text-center px-4">
            <div className="w-16 h-16 mb-6 rounded-full bg-gradient-to-tr from-purple-500/20 to-indigo-500/20 flex items-center justify-center border border-white/10">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-400">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-4 text-white/90">Welcome to Permaweb Zero</h2>
            <p className="max-w-md text-white/60">Connect your wallet to start uploading data to the Arweave permaweb seamlessly using the Turbo SDK.</p>
          </div>
        )}
      </main>

      <ConnectWalletModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  )
}

function App() {
  return (
    <WalletProvider>
      <AppContent />
    </WalletProvider>
  )
}

export default App

