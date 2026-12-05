export default function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[440px]" aria-hidden="true">
      <div className="pointer-events-none absolute -inset-4 rounded-full bg-cyan-500/10 blur-3xl" />
      <svg
        viewBox="0 0 460 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative w-full h-auto drop-shadow-2xl"
      >
        <defs>
          <linearGradient id="heroCardBg" x1="20" y1="20" x2="440" y2="260" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#141B3A" />
            <stop offset="100%" stopColor="#0B1020" />
          </linearGradient>
          <linearGradient id="screenGlow" x1="255" y1="88" x2="405" y2="195" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FBBF24" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id="shieldBody" x1="64" y1="44" x2="188" y2="232" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#172454" />
            <stop offset="100%" stopColor="#0B1020" />
          </linearGradient>
          <linearGradient id="cyanEdge" x1="60" y1="44" x2="192" y2="232" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>

        {/* Subtle cyber frame */}
        <rect
          x="12"
          y="16"
          width="436"
          height="248"
          rx="20"
          fill="url(#heroCardBg)"
          stroke="rgba(34,211,238,0.24)"
          strokeWidth="1.5"
        />

        {/* Subtle grid lines */}
        <path
          d="M12 76H448M12 136H448M12 196H448M112 16V264M230 16V264M348 16V264"
          stroke="rgba(148,163,184,0.08)"
          strokeWidth="1"
        />

        {/* Glowing scammer monitor on right */}
        <rect
          x="252"
          y="78"
          width="156"
          height="104"
          rx="12"
          fill="#0B1020"
          stroke="#EF4444"
          strokeOpacity="0.6"
          strokeWidth="1.8"
        />
        <rect x="260" y="86" width="140" height="82" rx="8" fill="url(#screenGlow)" />

        {/* Fake alert lines on glowing screen */}
        <rect x="274" y="100" width="76" height="8" rx="4" fill="#EF4444" fillOpacity="0.85" />
        <rect x="274" y="116" width="110" height="6" rx="3" fill="#CBD5E1" fillOpacity="0.55" />
        <rect x="274" y="128" width="92" height="6" rx="3" fill="#CBD5E1" fillOpacity="0.4" />
        <rect x="274" y="144" width="54" height="12" rx="6" fill="#FBBF24" fillOpacity="0.85" />

        {/* Desk base */}
        <rect x="240" y="192" width="180" height="10" rx="5" fill="#1E293B" />

        {/* Hooded silhouette in front of glowing screen */}
        <path
          d="M332 104C312 104 298 119 298 140C298 151 302 161 307 168L285 204C282 210 286 216 293 216H371C378 216 382 210 379 204L357 168C362 161 366 151 366 140C366 119 352 104 332 104Z"
          fill="#070B17"
          stroke="#22D3EE"
          strokeOpacity="0.35"
          strokeWidth="1.6"
        />
        {/* Inner hood shadow */}
        <ellipse cx="332" cy="140" rx="18" ry="22" fill="#0F172A" />
        {/* Screen reflection on silhouette */}
        <path
          d="M318 138C318 130 324 124 332 124C340 124 346 130 346 138"
          stroke="#FBBF24"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Blocked threat signal waves between screen and shield */}
        <path
          d="M236 116C226 128 226 148 236 160"
          stroke="#EF4444"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="4 4"
        />
        <path
          d="M214 102C200 122 200 154 214 174"
          stroke="#FBBF24"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="5 5"
        />
        {/* Cyan barrier line */}
        <line
          x1="196"
          y1="66"
          x2="196"
          y2="210"
          stroke="#22D3EE"
          strokeWidth="2"
          strokeDasharray="6 6"
          strokeOpacity="0.7"
        />

        {/* Main Shield with Watchful Eye */}
        <path
          d="M116 44L52 70V128C52 177 80 218 116 232C152 218 180 177 180 128V70L116 44Z"
          fill="url(#shieldBody)"
          stroke="url(#cyanEdge)"
          strokeWidth="3"
        />
        <path
          d="M116 58L65 79V127C65 168 88 202 116 215C144 202 167 168 167 127V79L116 58Z"
          stroke="rgba(34,211,238,0.28)"
          strokeWidth="1.5"
        />

        {/* Watchful Eye inside Shield */}
        <path
          d="M78 132C88 112 102 104 116 104C130 104 144 112 154 132C144 152 130 160 116 160C102 160 88 152 78 132Z"
          fill="#0B1020"
          stroke="#22D3EE"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <circle cx="116" cy="132" r="14" fill="#22D3EE" fillOpacity="0.22" stroke="#22D3EE" strokeWidth="2" />
        <circle cx="116" cy="132" r="6" fill="#FBBF24" />
        <circle cx="119" cy="129" r="2" fill="#FFFFFF" />

        {/* Status badge bottom left */}
        <rect
          x="36"
          y="222"
          width="160"
          height="26"
          rx="13"
          fill="#0B1020"
          stroke="#22C55E"
          strokeOpacity="0.7"
          strokeWidth="1.2"
        />
        <circle cx="52" cy="235" r="4" fill="#22C55E" />
        <text x="64" y="239" fill="#E2E8F0" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">
          THREAT BLOCKED
        </text>
      </svg>
    </div>
  );
}
