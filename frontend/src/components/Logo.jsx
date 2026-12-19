import { Link } from 'react-router-dom'

// Terracotta tile pe chef ka sirf sar + "HostelChef" text
function Logo({ size = 36, textClass = 'text-2xl' }) {
  return (
    <Link to="/" className="inline-flex items-center gap-3">
      <span
        className="inline-flex items-center justify-center rounded-lg bg-terracotta shrink-0"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        {/* viewBox se sirf upar wala hissa (sar) crop kiya hai */}
        <svg viewBox="50 4 120 132" width={size * 0.74} height={size * 0.81}>
          <ChefHead />
        </svg>
      </span>
      <span className={`font-headline text-ink ${textClass}`}>HostelChef</span>
    </Link>
  )
}

function ChefHead() {
  return (
    <>
      <path d="M95 132 L125 132 L110 150 Z" fill="#FFFDF9" />
      <circle className="chef-line" cx="110" cy="98" r="36" fill="#F3CFA8" />
      <circle className="chef-line" cx="90" cy="40" r="18" fill="#FFFDF9" />
      <circle className="chef-line" cx="130" cy="40" r="18" fill="#FFFDF9" />
      <circle className="chef-line" cx="110" cy="28" r="22" fill="#FFFDF9" />
      <circle cx="90" cy="40" r="16" fill="#FFFDF9" />
      <circle cx="130" cy="40" r="16" fill="#FFFDF9" />
      <circle cx="110" cy="30" r="20" fill="#FFFDF9" />
      <rect className="chef-line" x="80" y="52" width="60" height="16" rx="5" fill="#FFFDF9" />
      <ellipse cx="89" cy="110" rx="7" ry="4.5" fill="#EBA88A" />
      <ellipse cx="131" cy="110" rx="7" ry="4.5" fill="#EBA88A" />
      <circle cx="110" cy="105" r="4.5" fill="#E2A97F" />
      <path d="M110 113 C104 107 95 107 90 114 C97 118 104 118 110 113 Z" fill="#6B4A35" />
      <path d="M110 113 C116 107 125 107 130 114 C123 118 116 118 110 113 Z" fill="#6B4A35" />
      <path className="chef-line" d="M92 97 q5 -6 10 0" fill="none" />
      <path className="chef-line" d="M118 97 q5 -6 10 0" fill="none" />
      <path className="chef-line" d="M104 121 q6 6 12 0" fill="none" />
    </>
  )
}

export default Logo