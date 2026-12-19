// Naam ka pehla akshar, terracotta gol circle mein
function Avatar({ name = '', size = 40 }) {
  const letter = name.trim().charAt(0).toUpperCase() || '?'

  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center justify-center rounded-full bg-terracotta text-white font-headline shrink-0 select-none"
      style={{ width: size, height: size, fontSize: size * 0.45 }}
    >
      {letter}
    </span>
  )
}

export default Avatar