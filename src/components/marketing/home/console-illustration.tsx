/**
 * Original, generic illustration of a home games console and controller.
 * Not a reproduction of any manufacturer's product design or artwork.
 */
export function ConsoleIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 240" className={className} aria-hidden>
      <defs>
        <linearGradient id="arb-body" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#F5F3EE" />
          <stop offset="1" stopColor="#D9D5CB" />
        </linearGradient>
        <linearGradient id="arb-core" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#262626" />
          <stop offset="1" stopColor="#0A0A0A" />
        </linearGradient>
        <radialGradient id="arb-glow" cx="0.5" cy="0.55" r="0.5">
          <stop offset="0" stopColor="#C6F135" stopOpacity="0.45" />
          <stop offset="1" stopColor="#C6F135" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="160" cy="132" rx="150" ry="110" fill="url(#arb-glow)" />
      <ellipse cx="160" cy="214" rx="118" ry="10" fill="#000" opacity="0.35" />
      {/* console: a slim tower with a dark core and lime status light */}
      <g transform="translate(118 22)">
        <rect x="0" y="0" width="84" height="190" rx="20" fill="url(#arb-body)" />
        <rect x="26" y="6" width="32" height="178" rx="12" fill="url(#arb-core)" />
        <rect x="38" y="24" width="8" height="30" rx="4" fill="#C6F135" />
        <rect x="34" y="150" width="16" height="3" rx="1.5" fill="#3a3a3a" />
        <rect x="34" y="158" width="16" height="3" rx="1.5" fill="#3a3a3a" />
        <rect x="-10" y="184" width="104" height="10" rx="5" fill="#1a1a1a" />
      </g>
      {/* controller */}
      <g transform="translate(186 150)">
        <path
          d="M18 8 C30 0 70 0 82 8 C96 18 106 50 96 58 C88 64 78 56 70 46 L30 46 C22 56 12 64 4 58 C-6 50 4 18 18 8 Z"
          fill="#141414"
          stroke="#2a2a2a"
        />
        <circle cx="28" cy="24" r="7" fill="#262626" />
        <circle cx="64" cy="20" r="3.5" fill="#C6F135" />
        <circle cx="72" cy="27" r="3.5" fill="#F5F3EE" />
        <circle cx="56" cy="27" r="3.5" fill="#F5F3EE" />
        <circle cx="64" cy="34" r="3.5" fill="#F5F3EE" />
      </g>
    </svg>
  );
}
