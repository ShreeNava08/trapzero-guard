export default function BrandLogo({ className = 'h-10 w-10' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="tzShieldBg" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#18181D" />
          <stop offset="100%" stopColor="#09090B" />
        </linearGradient>
        <linearGradient id="tzBorder" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
      </defs>
      {/* Cybersecurity Shield */}
      <path
        d="M24 3.5L7.5 10.2V22.8C7.5 33.4 14.5 42.6 24 45.2C33.5 42.6 40.5 33.4 40.5 22.8V10.2L24 3.5Z"
        fill="url(#tzShieldBg)"
        stroke="url(#tzBorder)"
        strokeWidth="2.4"
      />
      <path
        d="M24 7.2L11 12.5V22.7C11 31.3 16.5 38.8 24 41.2C31.5 38.8 37 31.3 37 22.7V12.5L24 7.2Z"
        stroke="rgba(34,211,238,0.22)"
        strokeWidth="1.2"
      />
      {/* Intercepted Scam Hook (red/amber) */}
      <path
        d="M27.5 14V25.5C27.5 28.8 24.8 31.5 21.5 31.5C18.5 31.5 16.5 29.4 16.5 26.8"
        stroke="#EF4444"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M16.5 26.8L19 25.2"
        stroke="#FBBF24"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Cyan Shield Interception Slash + Zero/Lock Ring */}
      <circle
        cx="24"
        cy="23.5"
        r="9.5"
        stroke="#22D3EE"
        strokeWidth="2.2"
        strokeOpacity="0.9"
      />
      <path
        d="M16.8 30.8L31.2 16.2"
        stroke="#FBBF24"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="34.5" cy="13.5" r="2.5" fill="#22C55E" />
    </svg>
  );
}
