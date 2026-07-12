import { useState, useRef, useEffect } from 'react'
import { useWallet } from '../context/WalletContext'

export default function UserAvatar() {
  const { wallet, disconnect, getChainLabel } = useWallet()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClick)
    }
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  // Close on Escape
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    if (open) {
      document.addEventListener('keydown', handleKey)
    }
    return () => document.removeEventListener('keydown', handleKey)
  }, [open])

  if (!wallet) return null

  const chainClass = wallet.type === 'solana' ? 'solana'
    : wallet.type === 'ethereum' ? 'ethereum'
    : 'arweave'

  // Derive initials from address (first two chars after any 0x prefix)
  const rawAddr = wallet.address || ''
  const initials = rawAddr.startsWith('0x')
    ? rawAddr.slice(2, 4).toUpperCase()
    : rawAddr.slice(0, 2).toUpperCase()

  return (
    <div className="user-avatar-wrapper" ref={menuRef}>
      <button
        className="user-avatar-btn"
        onClick={() => setOpen(prev => !prev)}
        aria-label="User menu"
        aria-expanded={open}
      >
        <div className={`user-avatar-circle ${chainClass}`}>
          <span className="user-avatar-initials">{initials}</span>
        </div>
      </button>

      {open && (
        <div className="user-dropdown">
          {/* Chain & address */}
          <div className="user-dropdown-info">
            <span className={`user-dropdown-chain ${chainClass}`}>
              {getChainLabel(wallet.type)}
            </span>
            <span className="user-dropdown-address" title={wallet.address}>
              {wallet.displayName}
            </span>
          </div>

          <div className="user-dropdown-divider" />

          {/* Disconnect */}
          <button
            className="user-dropdown-disconnect"
            onClick={() => {
              disconnect()
              setOpen(false)
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M6 2H3.5C2.67 2 2 2.67 2 3.5V12.5C2 13.33 2.67 14 3.5 14H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M11 11L14 8L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M6 8H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Disconnect
          </button>
        </div>
      )}
    </div>
  )
}
