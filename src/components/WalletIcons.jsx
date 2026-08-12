/**
 * SVG icons for wallet types.
 * Simple, recognisable representations — not exact brand logos.
 */

export function WanderIcon({ size = 32, className = '' }) {
  return (
    <i 
      className={['icon-wander1', className].filter(Boolean).join(' ')} 
      style={{ fontSize: size }} 
    />
  )
}

export function PhantomIcon({ size = 32, className = '' }) {
  return (
    <i 
      className={['icon-phantom', className].filter(Boolean).join(' ')} 
      style={{ fontSize: size }} 
    />
  )
}

export function MetaMaskIcon({ size = 32, className = '' }) {
  return (
    <i 
      className={['icon-MetaMask-eyes', className].filter(Boolean).join(' ')} 
      style={{ fontSize: size }} 
    />
  )
}

export function KeyfileIcon({ size = 32, className = '' }) {
  return (
    <i 
      className={['icon-file-upload', className].filter(Boolean).join(' ')} 
      style={{ fontSize: size }} 
    />
  )
}
