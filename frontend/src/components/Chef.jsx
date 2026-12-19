// Chef ka common body: topi, sar, pet, mooch.
// Yeh har mood mein same rehta hai.
function ChefBody() {
  return (
    <>
      {/* Pet (white coat) */}
      <ellipse className="chef-line" cx="110" cy="176" rx="62" ry="48" fill="#FFFDF9" />
      {/* Gale ka rumaal */}
      <path d="M95 132 L125 132 L110 150 Z" fill="#C8643B" />
      {/* Coat ke buttons */}
      <circle cx="110" cy="168" r="3.5" fill="#C8643B" />
      <circle cx="110" cy="186" r="3.5" fill="#C8643B" />
      {/* Sar */}
      <circle className="chef-line" cx="110" cy="98" r="36" fill="#F3CFA8" />
      {/* Topi ke gole (outline wale) */}
      <circle className="chef-line" cx="90" cy="40" r="18" fill="#FFFDF9" />
      <circle className="chef-line" cx="130" cy="40" r="18" fill="#FFFDF9" />
      <circle className="chef-line" cx="110" cy="28" r="22" fill="#FFFDF9" />
      {/* Same gole bina outline ke, taaki andar ki lines chhup jayein */}
      <circle cx="90" cy="40" r="16" fill="#FFFDF9" />
      <circle cx="130" cy="40" r="16" fill="#FFFDF9" />
      <circle cx="110" cy="30" r="20" fill="#FFFDF9" />
      {/* Topi ki patti */}
      <rect className="chef-line" x="80" y="52" width="60" height="16" rx="5" fill="#FFFDF9" />
      {/* Gaal */}
      <ellipse cx="89" cy="110" rx="7" ry="4.5" fill="#EBA88A" />
      <ellipse cx="131" cy="110" rx="7" ry="4.5" fill="#EBA88A" />
      {/* Naak */}
      <circle cx="110" cy="105" r="4.5" fill="#E2A97F" />
      {/* Mooch */}
      <path d="M110 113 C104 107 95 107 90 114 C97 118 104 118 110 113 Z" fill="#6B4A35" />
      <path d="M110 113 C116 107 125 107 130 114 C123 118 116 118 110 113 Z" fill="#6B4A35" />
    </>
  )
}

const happyEyes = (
  <>
    <path className="chef-line" d="M92 97 q5 -6 10 0" fill="none" />
    <path className="chef-line" d="M118 97 q5 -6 10 0" fill="none" />
  </>
)

// Har mood ka alag chehra aur haath
const moods = {
  happy: {
    animation: 'chef-bob',
    label: 'Happy chef holding a spoon',
    parts: (
      <>
        {happyEyes}
        <path className="chef-line" d="M102 120 q8 9 16 0" fill="none" />
        <circle className="chef-line" cx="72" cy="176" r="9" fill="#F3CFA8" />
        <path className="chef-line" d="M160 168 L178 120" fill="none" />
        <ellipse className="chef-line" cx="181" cy="108" rx="9" ry="12" fill="#D9D2C5" />
        <circle className="chef-line" cx="158" cy="170" r="9" fill="#F3CFA8" />
      </>
    ),
  },
  thinking: {
    animation: 'chef-bob',
    label: 'Chef thinking',
    parts: (
      <>
        <circle cx="99" cy="94" r="3.5" fill="#2F2A24" />
        <circle cx="123" cy="94" r="3.5" fill="#2F2A24" />
        <path className="chef-line" d="M117 84 q6 -4 11 0" fill="none" />
        <circle className="chef-line" cx="113" cy="123" r="2.5" fill="none" />
        <circle className="chef-line" cx="72" cy="176" r="9" fill="#F3CFA8" />
        <circle className="chef-line" cx="130" cy="132" r="9" fill="#F3CFA8" />
        {/* Thought bubble */}
        <circle className="chef-line" cx="154" cy="72" r="4" fill="#FFFDF9" />
        <circle className="chef-line" cx="166" cy="55" r="6" fill="#FFFDF9" />
        <circle className="chef-line" cx="188" cy="30" r="17" fill="#FFFDF9" />
        <circle className="chef-dot-1" cx="180" cy="30" r="2.8" fill="#C8643B" />
        <circle className="chef-dot-2" cx="188" cy="30" r="2.8" fill="#C8643B" />
        <circle className="chef-dot-3" cx="196" cy="30" r="2.8" fill="#C8643B" />
      </>
    ),
  },
  tasting: {
    animation: '',
    label: 'Chef tasting from a spoon',
    parts: (
      <>
        <path className="chef-line" d="M92 95 q5 5 10 0" fill="none" />
        <path className="chef-line" d="M118 95 q5 5 10 0" fill="none" />
        <circle className="chef-line" cx="74" cy="178" r="9" fill="#F3CFA8" />
        <g className="chef-stir">
          <path className="chef-line" d="M152 160 L126 127" fill="none" />
          <ellipse className="chef-line" cx="120" cy="121" rx="9" ry="6.5" fill="#D9D2C5" />
          <path d="M113 117 q3.5 -5 7 0 q3.5 5 7 0" stroke="#E0A93B" strokeWidth="3" strokeLinecap="round" fill="none" />
          <circle className="chef-line" cx="154" cy="162" r="9" fill="#F3CFA8" />
        </g>
      </>
    ),
  },
  empty: {
    animation: 'chef-sway',
    label: 'Chef holding an empty bowl',
    parts: (
      <>
        <circle cx="97" cy="96" r="3.5" fill="#2F2A24" />
        <circle cx="123" cy="96" r="3.5" fill="#2F2A24" />
        <path className="chef-line" d="M105 122 h10" fill="none" />
        <path className="chef-line" d="M78 170 h64 q-4 30 -32 30 q-28 0 -32 -30 z" fill="#C8643B" />
        <circle className="chef-line" cx="76" cy="176" r="9" fill="#F3CFA8" />
        <circle className="chef-line" cx="144" cy="176" r="9" fill="#F3CFA8" />
      </>
    ),
  },
}

// Use: <Chef mood="thinking" size={120} />
function Chef({ mood = 'happy', size = 120, className = '', decorative = false }) {
  const m = moods[mood]
  const height = Math.round((size * 230) / 220)

  return (
    <svg
      viewBox="0 0 220 230"
      width={size}
      height={height}
      className={`${m.animation} ${className}`}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : m.label}
      aria-hidden={decorative ? true : undefined}
    >
      <ChefBody />
      {m.parts}
    </svg>
  )
}

export default Chef