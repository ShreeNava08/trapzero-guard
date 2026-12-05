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
          <stop offset="0%" stopColor="#312E81" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
        <linearGradient id="fsAccentGrad" x1="16" y1="14" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <path
        d="M24 4L8 10.5V22.5C8 33.1 14.8 42.3 24 45C33.2 42.3 40 33.1 40 22.5V10.5L24 4Z"
        fill="url(#fsShieldGrad)"
      />
      <path
        d="M24 7.5L11.5 12.6V22.5C11.5 31.1 16.9 38.7 24 41.2C31.1 38.7 36.5 31.1 36.5 22.5V12.6L24 7.5Z"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.5"
      />
      <path
        d="M17.5 24.5L22 29L31.5 19"
        stroke="url(#fsAccentGrad)"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="35.5" cy="13.5" r="3" fill="#F59E0B" />
    </svg>
  );
}
