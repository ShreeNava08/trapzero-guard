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
        <linearGradient id="fsShieldGrad" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0B1020" />
          <stop offset="100%" stopColor="#141B3A" />
        </linearGradient>
        <linearGradient id="fsCyanGrad" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
      </defs>
      <path
        d="M24 4L8 10.5V22.5C8 33.1 14.8 42.3 24 45C33.2 42.3 40 33.1 40 22.5V10.5L24 4Z"
        fill="url(#fsShieldGrad)"
        stroke="url(#fsCyanGrad)"
        strokeWidth="2.4"
      />
      <path
        d="M17.5 24.5L22 29L31.5 19"
        stroke="#FBBF24"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="35.5" cy="13.5" r="2.6" fill="#22D3EE" />
    </svg>
  );
}
