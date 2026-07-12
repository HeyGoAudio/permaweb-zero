import './App.css'
import { useState } from 'react'
import { WalletProvider, useWallet } from './context/WalletContext'
import ConnectWalletModal from './components/ConnectWalletModal'
import UserAvatar from './components/UserAvatar'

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
        {/* Future content goes here */}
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
