import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import ArweaveModule from 'arweave'

const WalletContext = createContext(null)

// Handle ESM double-default wrapping from Vite bundler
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

const WALLET_TYPES = {
  ARWEAVE: 'arweave',
  SOLANA: 'solana',
  ETHEREUM: 'ethereum',
  KEYFILE: 'keyfile',
}

function truncateAddress(address, startLen = 6, endLen = 4) {
  if (!address) return ''
  if (address.length <= startLen + endLen) return address
  return `${address.slice(0, startLen)}...${address.slice(-endLen)}`
}

function getChainLabel(type) {
  switch (type) {
    case WALLET_TYPES.ARWEAVE:
    case WALLET_TYPES.KEYFILE:
      return 'Arweave'
    case WALLET_TYPES.SOLANA:
      return 'Solana'
    case WALLET_TYPES.ETHEREUM:
      return 'Ethereum'
    default:
      return 'Unknown'
  }
}

export function WalletProvider({ children }) {
  const [wallet, setWallet] = useState(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState(null)

  // Clear error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [error])

  // --- Arweave (Wander) ---
  const connectArweave = useCallback(async () => {
    // Wait for wallet to load if not ready yet
    if (!window.arweaveWallet) {
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Wander wallet not detected. Please install the Wander browser extension.')), 3000)
        window.addEventListener('arweaveWalletLoaded', () => {
          clearTimeout(timeout)
          resolve()
        }, { once: true })
      })
    }

    await window.arweaveWallet.connect(
      ['ACCESS_ADDRESS', 'ACCESS_PUBLIC_KEY', 'SIGN_TRANSACTION', 'SIGNATURE'],
      { name: 'Permaweb Zero' }
    )

    const address = await window.arweaveWallet.getActiveAddress()
    return {
      type: WALLET_TYPES.ARWEAVE,
      address,
      displayName: truncateAddress(address),
      chain: 'Arweave',
    }
  }, [])

  // --- Solana (Phantom) ---
  const connectSolana = useCallback(async () => {
    const provider = window.phantom?.solana
    if (!provider?.isPhantom) {
      throw new Error('Phantom wallet not detected. Please install the Phantom browser extension.')
    }

    const resp = await provider.connect()
    const address = resp.publicKey.toString()

    return {
      type: WALLET_TYPES.SOLANA,
      address,
      displayName: truncateAddress(address),
      chain: 'Solana',
    }
  }, [])

  // --- Ethereum (MetaMask) ---
  const connectEthereum = useCallback(async () => {
    let ethProvider = window.ethereum

    // Handle multiple injected providers (e.g., when Phantom or Brave hijack window.ethereum)
    if (ethProvider && ethProvider.providers) {
      const mm = ethProvider.providers.find(p => p.isMetaMask)
      if (mm) ethProvider = mm
    }

    if (!ethProvider || (ethProvider.isPhantom && !ethProvider.isMetaMask)) {
      throw new Error('MetaMask not detected. Please install the MetaMask browser extension.')
    }

    const { BrowserProvider } = await import('ethers')
    const provider = new BrowserProvider(ethProvider)
    const accounts = await provider.send('eth_requestAccounts', [])

    if (!accounts || accounts.length === 0) {
      throw new Error('No accounts found. Please unlock MetaMask and try again.')
    }

    return {
      type: WALLET_TYPES.ETHEREUM,
      address: accounts[0],
      displayName: truncateAddress(accounts[0]),
      chain: 'Ethereum',
      provider,
    }
  }, [])

  // --- Keyfile Import ---
  const importKeyfile = useCallback(async (file) => {
    setIsConnecting(true)
    setError(null)

    try {
      const text = await file.text()
      const jwk = JSON.parse(text)

      // Basic JWK validation
      if (!jwk.n || !jwk.e || !jwk.d) {
        throw new Error('Invalid keyfile format. Please upload a valid Arweave JWK wallet file.')
      }

      const address = await getArweave().wallets.jwkToAddress(jwk)

      const walletData = {
        type: WALLET_TYPES.KEYFILE,
        address,
        displayName: truncateAddress(address),
        chain: 'Arweave',
        jwk, // Keep in memory only — never persisted
      }

      setWallet(walletData)
      return walletData
    } catch (err) {
      const message = err.message || 'Failed to import keyfile'
      setError(message)
      throw err
    } finally {
      setIsConnecting(false)
    }
  }, [])

  // --- Connect dispatcher ---
  const connect = useCallback(async (type) => {
    setIsConnecting(true)
    setError(null)

    try {
      let walletData

      switch (type) {
        case WALLET_TYPES.ARWEAVE:
          walletData = await connectArweave()
          break
        case WALLET_TYPES.SOLANA:
          walletData = await connectSolana()
          break
        case WALLET_TYPES.ETHEREUM:
          walletData = await connectEthereum()
          break
        default:
          throw new Error(`Unknown wallet type: ${type}`)
      }

      setWallet(walletData)
      // Remember wallet type for auto-reconnect (not for keyfiles)
      localStorage.setItem('permaweb-zero-wallet-type', type)
      return walletData
    } catch (err) {
      const message = err.message || 'Failed to connect wallet'
      setError(message)
      throw err
    } finally {
      setIsConnecting(false)
    }
  }, [connectArweave, connectSolana, connectEthereum])

  // --- Disconnect ---
  const disconnect = useCallback(async () => {
    try {
      if (wallet?.type === WALLET_TYPES.ARWEAVE && window.arweaveWallet) {
        await window.arweaveWallet.disconnect()
      } else if (wallet?.type === WALLET_TYPES.SOLANA && window.phantom?.solana) {
        await window.phantom.solana.disconnect()
      }
      // MetaMask and keyfile don't have a disconnect API
    } catch {
      // Ignore disconnect errors
    }

    setWallet(null)
    setError(null)
    localStorage.removeItem('permaweb-zero-wallet-type')
  }, [wallet])

  // --- Auto-reconnect on load (extension wallets only) ---
  useEffect(() => {
    const savedType = localStorage.getItem('permaweb-zero-wallet-type')
    if (savedType && savedType !== WALLET_TYPES.KEYFILE) {
      // Small delay to let extensions inject their providers
      const timer = setTimeout(() => {
        connect(savedType).catch(() => {
          localStorage.removeItem('permaweb-zero-wallet-type')
        })
      }, 500)
      return () => clearTimeout(timer)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const value = {
    wallet,
    isConnecting,
    error,
    connect,
    disconnect,
    importKeyfile,
    isConnected: !!wallet,
    WALLET_TYPES,
    truncateAddress,
    getChainLabel,
  }

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}

export { WALLET_TYPES }
