import { useState, useRef, useEffect } from 'react'
import { useWallet } from '../context/WalletContext'
import { useTurbo } from '../context/useTurbo'

export default function UserAvatar() {
  const { wallet, disconnect, getChainLabel } = useWallet()
  const { turboBalance, arBalance, formatWinc, winstonToAr, refreshBalances } = useTurbo()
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

          {/* Balances */}
          <div className="user-dropdown-balances">
            <div className="user-dropdown-balance-row">
              <div className="balance-label">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v12M6 12h12" />
                </svg>
                AR Token
              </div>
              <span className="balance-value">
                {arBalance !== null ? `${winstonToAr(arBalance)} AR` : '—'}
              </span>
            </div>
            <div className="user-dropdown-balance-row">
              <div className="balance-label">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
                Turbo Credits
              </div>
              <span className="balance-value">
                {turboBalance !== null ? formatWinc(turboBalance) : '—'}
              </span>
            </div>
            <button
              className="balance-refresh-btn"
              onClick={refreshBalances}
              title="Refresh balances"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="23 4 23 10 17 10" />
                <polyline points="1 20 1 14 7 14" />
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
              </svg>
              Refresh
            </button>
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
