export default function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[460px]" aria-hidden="true">
      <div className="pointer-events-none absolute -inset-4 rounded-full bg-cyan-400/10 blur-3xl" />
      <svg
        viewBox="0 0 460 290"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative w-full h-auto drop-shadow-2xl"
      >
        <defs>
          <linearGradient id="heroCardBg" x1="20" y1="20" x2="440" y2="270" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#16161D" />
            <stop offset="50%" stopColor="#101014" />
            <stop offset="100%" stopColor="#191420" />
          </linearGradient>
          <linearGradient id="screenGlow" x1="255" y1="88" x2="405" y2="195" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FBBF24" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id="shieldBody" x1="64" y1="44" x2="188" y2="232" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E1E29" />
            <stop offset="100%" stopColor="#09090B" />
          </linearGradient>
          <linearGradient id="cyanEdge" x1="60" y1="44" x2="192" y2="232" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#A78BFA" />
          </linearGradient>
        </defs>

        <rect
          x="12"
          y="16"
          width="436"
          height="258"
          rx="20"
          fill="url(#heroCardBg)"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1.5"
        />

        <path
          d="M12 78H448M12 140H448M12 202H448M112 16V274M230 16V274M348 16V274"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="1"
        />

        {/* Glowing scammer monitor on right */}
        <rect
          x="252"
          y="80"
          width="156"
          height="104"
          rx="12"
          fill="#09090B"
          stroke="#EF4444"
          strokeOpacity="0.65"
          strokeWidth="1.8"
        />
        <rect x="260" y="88" width="140" height="82" rx="8" fill="url(#screenGlow)" />

        <rect x="274" y="102" width="76" height="8" rx="4" fill="#EF4444" fillOpacity="0.85" />
        <rect x="274" y="118" width="110" height="6" rx="3" fill="#E4E4E7" fillOpacity="0.55" />
        <rect x="274" y="130" width="92" height="6" rx="3" fill="#E4E4E7" fillOpacity="0.4" />
        <rect x="274" y="146" width="54" height="12" rx="6" fill="#FBBF24" fillOpacity="0.88" />

        <rect x="240" y="194" width="180" height="10" rx="5" fill="#27272A" />

        {/* Hooded silhouette in front of glowing screen */}
        <path
          d="M332 106C312 106 298 121 298 142C298 153 302 163 307 170L285 206C282 212 286 218 293 218H371C378 218 382 212 379 206L357 170C362 163 366 153 366 142C366 121 352 106 332 106Z"
          fill="#09090B"
          stroke="#22D3EE"
          strokeOpacity="0.4"
          strokeWidth="1.6"
        />
        <ellipse cx="332" cy="142" rx="18" ry="22" fill="#18181B" />
        <path
          d="M318 140C318 132 324 126 332 126C340 126 346 132 346 140"
          stroke="#FBBF24"
          strokeOpacity="0.5"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Blocked threat signal waves */}
        <path
          d="M236 118C226 130 226 150 236 162"
          stroke="#EF4444"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="4 4"
        />
        <path
          d="M214 104C200 124 200 156 214 176"
          stroke="#FBBF24"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="5 5"
        />
        <line
          x1="196"
          y1="68"
          x2="196"
          y2="212"
          stroke="#22D3EE"
          strokeWidth="2"
          strokeDasharray="6 6"
          strokeOpacity="0.7"
        />

        {/* Shield with Watchful Eye */}
        <path
          d="M116 46L52 72V130C52 179 80 220 116 234C152 220 180 179 180 130V72L116 46Z"
          fill="url(#shieldBody)"
          stroke="url(#cyanEdge)"
          strokeWidth="3"
        />
        <path
          d="M116 60L65 81V129C65 170 88 204 116 217C144 204 167 170 167 129V81L116 60Z"
          stroke="rgba(34,211,238,0.28)"
          strokeWidth="1.5"
        />

        {/* Watchful Eye */}
        <path
          d="M78 134C88 114 102 106 116 106C130 106 144 114 154 134C144 154 130 162 116 162C102 162 88 154 78 134Z"
          fill="#09090B"
          stroke="#22D3EE"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <circle cx="116" cy="134" r="14" fill="#22D3EE" fillOpacity="0.22" stroke="#22D3EE" strokeWidth="2" />
        <circle cx="116" cy="134" r="6" fill="#FBBF24" />
        <circle cx="119" cy="131" r="2" fill="#FFFFFF" />

        {/* Status badge bottom left */}
        <rect
          x="36"
          y="228"
          width="160"
          height="26"
          rx="13"
          fill="#09090B"
          stroke="#22C55E"
          strokeOpacity="0.75"
          strokeWidth="1.2"
        />
        <circle cx="52" cy="241" r="4" fill="#22C55E" />
        <text x="64" y="245" fill="#F4F4F5" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">
          THREAT BLOCKED
        </text>
      </svg>
    </div>
  );
}
