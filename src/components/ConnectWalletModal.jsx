import { useState, useRef, useEffect } from 'react'
import { useWallet, WALLET_TYPES } from '../context/WalletContext'
import { WanderIcon, PhantomIcon, MetaMaskIcon, KeyfileIcon } from './WalletIcons'

const WALLET_OPTIONS = [
  {
    type: WALLET_TYPES.ARWEAVE,
    name: 'Wander',
    description: 'Arweave browser wallet',
    chain: 'Arweave',
    icon: WanderIcon,
    installUrl: 'https://wander.app',
    detect: () => !!window.arweaveWallet,
  },
  {
    type: WALLET_TYPES.SOLANA,
    name: 'Phantom',
    description: 'Solana browser wallet',
    chain: 'Solana',
    icon: PhantomIcon,
    installUrl: 'https://phantom.app',
    detect: () => !!window.phantom?.solana?.isPhantom,
  },
  {
    type: WALLET_TYPES.ETHEREUM,
    name: 'MetaMask',
    description: 'Ethereum browser wallet',
    chain: 'Ethereum',
    icon: MetaMaskIcon,
    installUrl: 'https://metamask.io',
    detect: () => {
      if (!window.ethereum) return false
      if (window.ethereum.isMetaMask) return true
      if (window.ethereum.providers?.some(p => p.isMetaMask)) return true
      return false
    },
  },
]

export default function ConnectWalletModal({ isOpen, onClose }) {
  const { connect, importKeyfile, isConnecting, error } = useWallet()
  const [connectingType, setConnectingType] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef(null)
  const modalRef = useRef(null)

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isOpen) onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  async function handleConnect(type) {
    setConnectingType(type)
    try {
      await connect(type)
      onClose()
    } catch {
      // Error is managed by context
    } finally {
      setConnectingType(null)
    }
  }

  async function handleKeyfileImport(file) {
    if (!file || !file.name.endsWith('.json')) return
    setConnectingType('keyfile')
    try {
      await importKeyfile(file)
      onClose()
    } catch {
      // Error is managed by context
    } finally {
      setConnectingType(null)
    }
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    handleKeyfileImport(file)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        ref={modalRef}
        className="modal-container"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Header */}
        <div className="modal-header">
          <h2 id="modal-title" className="modal-title">Connect Wallet</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <p className="modal-subtitle">
          Choose a wallet to connect to the permaweb
        </p>

        {/* Error display */}
        {error && (
          <div className="modal-error">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 5V9M8 11V11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Wallet options */}
        <div className="wallet-options">
          {WALLET_OPTIONS.map((option) => {
            const detected = option.detect()
            const isThis = connectingType === option.type
            const Icon = option.icon

            return (
              <button
                key={option.type}
                className={`wallet-option ${isThis ? 'connecting' : ''}`}
                onClick={() => detected ? handleConnect(option.type) : window.open(option.installUrl, '_blank')}
                disabled={isConnecting}
              >
                <div className="wallet-option-icon">
                  <Icon size={40} />
                </div>
                <div className="wallet-option-info">
                  <span className="wallet-option-name">{option.name}</span>
                  <span className="wallet-option-desc">{option.description}</span>
                </div>
                <div className="wallet-option-status">
                  {isThis && isConnecting ? (
                    <div className="spinner" />
                  ) : detected ? (
                    <span className="badge badge-detected">Detected</span>
                  ) : (
                    <span className="badge badge-install">Install →</span>
                  )}
                </div>
                <span className="chain-badge">{option.chain}</span>
              </button>
            )
          })}

          {/* Keyfile import */}
          <button
            className={`wallet-option keyfile-option ${dragOver ? 'drag-over' : ''} ${connectingType === 'keyfile' ? 'connecting' : ''}`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            disabled={isConnecting}
          >
            <div className="wallet-option-icon">
              <KeyfileIcon size={40} />
            </div>
            <div className="wallet-option-info">
              <span className="wallet-option-name">Import Keyfile</span>
              <span className="wallet-option-desc">Upload Arweave wallet JSON</span>
            </div>
            <div className="wallet-option-status">
              {connectingType === 'keyfile' && isConnecting ? (
                <div className="spinner" />
              ) : (
                <span className="badge badge-upload">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M7 10V3M7 3L4 6M7 3L10 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M2 11H12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  Upload
                </span>
              )}
            </div>
            <span className="chain-badge">Arweave</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleKeyfileImport(file)
              e.target.value = '' // Reset for re-upload
            }}
          />
        </div>

        {/* Security note for keyfile */}
        <div className="modal-security-note">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1L1.5 4V7C1.5 10.5 4 12.5 7 13C10 12.5 12.5 10.5 12.5 7V4L7 1Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" fill="none" />
            <path d="M7 5V8M7 9.5V10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
          <span>
            Keyfile import keeps your key in memory only — never stored to disk.
            For best security, use a browser extension wallet.
          </span>
        </div>
      </div>
    </div>
  )
}
