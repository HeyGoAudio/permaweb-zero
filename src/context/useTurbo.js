import { useState, useEffect, useCallback } from 'react'
import { useWallet, WALLET_TYPES } from './WalletContext'
import { TurboFactory, ArconnectSigner, ArweaveSigner } from '@ardrive/turbo-sdk/web'
import ArweaveModule from 'arweave'

// Re-use the same Arweave instance pattern from WalletContext
const ArweaveClass = ArweaveModule.default || ArweaveModule
let _arweave = null
function getArweave() {
  if (!_arweave) {
    _arweave = ArweaveClass.init
      ? ArweaveClass.init({ host: 'arweave.net', port: 443, protocol: 'https' })
      : new ArweaveClass({ host: 'arweave.net', port: 443, protocol: 'https' })
  }
  return _arweave
}

/**
 * Convert winston string to AR string (1 AR = 1e12 winston)
 */
function winstonToAr(winston) {
  if (!winston) return '0'
  const ar = getArweave().ar.winstonToAr(winston)
  return parseFloat(ar).toFixed(3)
}

/**
 * Convert winc (Turbo credits) to a human-readable format.
 * winc is in the smallest unit — 1 Turbo Credit = 1e12 winc
 */
function formatWinc(winc) {
  if (!winc) return '0'
  const num = Number(winc) / 1e12
  if (num === 0) return '0'
  if (num < 0.0001) return '< 0.0001'
  return num.toFixed(4)
}

export function useTurbo() {
  const { wallet, isConnected } = useWallet()
  const [turbo, setTurbo] = useState(null)
  const [turboBalance, setTurboBalance] = useState(null)   // raw winc string
  const [arBalance, setArBalance] = useState(null)          // raw winston string
  const [turboError, setTurboError] = useState(null)
  const [isInitializing, setIsInitializing] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function initTurbo() {
      if (!isConnected || !wallet) {
        setTurbo(null)
        setTurboBalance(null)
        setArBalance(null)
        setTurboError(null)
        return
      }

      setTurboError(null)
      setIsInitializing(true)

      try {
        let authConfig = null
        switch (wallet.type) {
          case WALLET_TYPES.ARWEAVE: {
            const arconnectSigner = new ArconnectSigner(window.arweaveWallet)
            // ArconnectSigner requires setPublicKey() to be called before use
            await arconnectSigner.setPublicKey()
            authConfig = { signer: arconnectSigner }
            break
          }
          case WALLET_TYPES.KEYFILE:
            if (wallet.jwk) {
              authConfig = { signer: new ArweaveSigner(wallet.jwk) }
            }
            break
          case WALLET_TYPES.SOLANA: {
            const phantomProvider = window.phantom?.solana
            if (phantomProvider) {
              authConfig = { walletAdapter: phantomProvider, token: 'solana' }
            }
            break
          }
          case WALLET_TYPES.ETHEREUM: {
            if (wallet.provider) {
              const ethSigner = await wallet.provider.getSigner()
              authConfig = { walletAdapter: { getSigner: () => ethSigner }, token: 'ethereum' }
            }
            break
          }
          default:
            console.warn('Wallet type not supported by Turbo')
            return
        }

        if (cancelled) return

        if (authConfig) {
          const t = TurboFactory.authenticated(authConfig)
          setTurbo(t)

          // Fetch Turbo credits balance — getBalance() returns { winc: string }
          try {
            const bal = await t.getBalance()
            if (!cancelled && bal && bal.winc !== undefined) {
              setTurboBalance(bal.winc)
            }
          } catch (e) {
            console.warn('Could not fetch Turbo balance:', e.message)
          }
        } else {
          setTurboError(`Turbo SDK signer not yet available for ${wallet.chain} wallets.`)
        }

        // Fetch AR token balance for Arweave-type wallets
        if (wallet.address && (wallet.type === WALLET_TYPES.ARWEAVE || wallet.type === WALLET_TYPES.KEYFILE)) {
          try {
            const winstonBal = await getArweave().wallets.getBalance(wallet.address)
            if (!cancelled) {
              setArBalance(winstonBal)
            }
          } catch (e) {
            console.warn('Could not fetch AR balance:', e.message)
          }
        }
      } catch (err) {
        console.error('Failed to initialize Turbo:', err)
        if (!cancelled) {
          setTurboError(err.message)
        }
      } finally {
        if (!cancelled) {
          setIsInitializing(false)
        }
      }
    }

    initTurbo()
    return () => { cancelled = true }
  }, [wallet, isConnected])

  // Manual refresh for balances
  const refreshBalances = useCallback(async () => {
    if (!turbo || !wallet) return

    try {
      const bal = await turbo.getBalance()
      if (bal && bal.winc !== undefined) {
        setTurboBalance(bal.winc)
      }
    } catch (e) {
      console.warn('Could not refresh Turbo balance:', e.message)
    }

    if (wallet.address && (wallet.type === WALLET_TYPES.ARWEAVE || wallet.type === WALLET_TYPES.KEYFILE)) {
      try {
        const winstonBal = await getArweave().wallets.getBalance(wallet.address)
        setArBalance(winstonBal)
      } catch (e) {
        console.warn('Could not refresh AR balance:', e.message)
      }
    }
  }, [turbo, wallet])

  return {
    turbo,
    turboBalance,
    arBalance,
    turboError,
    isInitializing,
    refreshBalances,
    // Formatting helpers
    formatWinc,
    winstonToAr,
  }
}
