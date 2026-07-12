/**
 * SVG icons for wallet types.
 * Simple, recognisable representations — not exact brand logos.
 */

export function WanderIcon({ size = 32, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <rect width="32" height="32" rx="8" fill="url(#wander-grad)" />
      <path
        d="M8 22L12.5 10H15L16 15L17 10H19.5L24 22H21L18.5 13.5L17.2 18H14.8L13.5 13.5L11 22H8Z"
        fill="white"
        fillOpacity="0.95"
      />
      <defs>
        <linearGradient id="wander-grad" x1="0" y1="0" x2="32" y2="32">
          <stop stopColor="#1a1a2e" />
          <stop offset="1" stopColor="#2d2d5e" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function PhantomIcon({ size = 32, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <rect width="32" height="32" rx="8" fill="url(#phantom-grad)" />
      <path
        d="M10 20C10 15.5 13 11 16.5 11C20 11 21.5 13 21.5 15.5C21.5 18.5 19.5 21 17 21C15.5 21 15 20 15.5 18.5L16.5 15C16.7 14.3 16.3 14 15.8 14C14.5 14 12.5 16.5 12.5 19.5C12.5 21.5 13.5 22.5 15.5 22.5C19 22.5 22 19 22 14.5C22 11.5 20 9 16.5 9C11.5 9 8 14 8 19.5C8 22 9 23.5 10.5 24"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="20" cy="13" r="1" fill="white" />
      <defs>
        <linearGradient id="phantom-grad" x1="0" y1="0" x2="32" y2="32">
          <stop stopColor="#532BB4" />
          <stop offset="1" stopColor="#AB9FF2" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function MetaMaskIcon({ size = 32, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <rect width="32" height="32" rx="8" fill="url(#metamask-grad)" />
      <path
        d="M24 9L18 13.5L19.2 10.8L24 9Z"
        fill="#E4761B"
        stroke="#E4761B"
        strokeWidth="0.3"
      />
      <path
        d="M8 9L13.9 13.55L12.8 10.8L8 9Z"
        fill="#E4761B"
        stroke="#E4761B"
        strokeWidth="0.3"
      />
      <path
        d="M21.5 20.5L19.5 23.5L23.5 24.6L24.5 20.6L21.5 20.5Z"
        fill="#E4761B"
        stroke="#E4761B"
        strokeWidth="0.3"
      />
      <path
        d="M7.5 20.6L8.5 24.6L12.5 23.5L10.5 20.5L7.5 20.6Z"
        fill="#E4761B"
        stroke="#E4761B"
        strokeWidth="0.3"
      />
      <path
        d="M12.3 15.3L11.2 17L15.5 17.2L15.3 12.5L12.3 15.3Z"
        fill="#E4761B"
        stroke="#E4761B"
        strokeWidth="0.3"
      />
      <path
        d="M19.7 15.3L16.6 12.4L16.5 17.2L20.8 17L19.7 15.3Z"
        fill="#E4761B"
        stroke="#E4761B"
        strokeWidth="0.3"
      />
      <path
        d="M12.5 23.5L15.2 22.2L12.8 20.6L12.5 23.5Z"
        fill="#E4761B"
        stroke="#E4761B"
        strokeWidth="0.3"
      />
      <path
        d="M16.8 22.2L19.5 23.5L19.2 20.6L16.8 22.2Z"
        fill="#E4761B"
        stroke="#E4761B"
        strokeWidth="0.3"
      />
      <defs>
        <linearGradient id="metamask-grad" x1="0" y1="0" x2="32" y2="32">
          <stop stopColor="#2b2b2b" />
          <stop offset="1" stopColor="#3b3b3b" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function KeyfileIcon({ size = 32, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <rect width="32" height="32" rx="8" fill="url(#keyfile-grad)" />
      <path
        d="M12 8H18L22 12V24H10V8H12Z"
        stroke="white"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M18 8V12H22"
        stroke="white"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="none"
      />
      <text
        x="16"
        y="20"
        textAnchor="middle"
        fill="white"
        fontSize="6"
        fontFamily="monospace"
        fontWeight="bold"
      >
        {'{ }'}
      </text>
      <defs>
        <linearGradient id="keyfile-grad" x1="0" y1="0" x2="32" y2="32">
          <stop stopColor="#1a472a" />
          <stop offset="1" stopColor="#2d5e3d" />
        </linearGradient>
      </defs>
    </svg>
  )
}
