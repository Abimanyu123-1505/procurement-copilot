export default function Gauge({ score = 0, label = '', size = 120 }) {
  const clamped = Math.max(0, Math.min(100, score))
  const angle = (clamped / 100) * 180 // 0-180 degrees
  const radius = size / 2 - 10
  const cx = size / 2
  const cy = size / 2

  const polar = (deg) => {
    const rad = (Math.PI / 180) * (180 - deg)
    return {
      x: cx - radius * Math.cos(rad),
      y: cy - radius * Math.sin(rad),
    }
  }

  const start = polar(0)
  const end = polar(angle)
  const largeArc = angle > 180 ? 1 : 0

  const color = clamped >= 70 ? '#4A7A96' : clamped >= 45 ? '#D98E3F' : '#8B4A3C'

  const bgStart = polar(0)
  const bgEnd = polar(180)

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size / 2 + 14} viewBox={`0 0 ${size} ${size / 2 + 14}`}>
        <path
          d={`M ${bgStart.x} ${bgStart.y} A ${radius} ${radius} 0 0 1 ${bgEnd.x} ${bgEnd.y}`}
          fill="none"
          stroke="#E1DACB"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d={`M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <text
          x={cx}
          y={size / 2 - 2}
          textAnchor="middle"
          fontFamily="IBM Plex Mono"
          fontWeight="600"
          fontSize="20"
          fill="#1E1E1E"
        >
          {clamped.toFixed(0)}
        </text>
      </svg>
      {label && <div className="eyebrow mt-1 text-center">{label}</div>}
    </div>
  )
}
