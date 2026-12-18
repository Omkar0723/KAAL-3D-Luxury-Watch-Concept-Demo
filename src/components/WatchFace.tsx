import { shade } from "@/lib/format";

type Props = {
  caseColor: string;
  dialColor: string;
  accentColor: string;
  strapColor: string;
  handColor: string;
  uid: string;
  className?: string;
};

/** Hand-drawn SVG watch used in cards and the cart. */
export default function WatchFace({
  caseColor,
  dialColor,
  accentColor,
  strapColor,
  handColor,
  uid,
  className,
}: Props) {
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 240 360"
      className={className}
      role="img"
      aria-label="Watch illustration"
    >
      <defs>
        <linearGradient id={`${uid}-case`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(caseColor, 0.55)} />
          <stop offset="0.45" stopColor={caseColor} />
          <stop offset="1" stopColor={shade(caseColor, -0.5)} />
        </linearGradient>
        <linearGradient id={`${uid}-strap`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={shade(strapColor, -0.35)} />
          <stop offset="0.5" stopColor={shade(strapColor, 0.08)} />
          <stop offset="1" stopColor={shade(strapColor, -0.4)} />
        </linearGradient>
        <radialGradient id={`${uid}-dial`} cx="0.4" cy="0.35" r="0.85">
          <stop offset="0" stopColor={shade(dialColor, 0.16)} />
          <stop offset="1" stopColor={shade(dialColor, -0.35)} />
        </radialGradient>
        <linearGradient id={`${uid}-fadeT`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0e0d0b" stopOpacity="1" />
          <stop offset="1" stopColor="#0e0d0b" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* straps */}
      <path
        d="M78 0h84v78q-42 12-84 0z"
        fill={`url(#${uid}-strap)`}
      />
      <path
        d="M78 282q42 -12 84 0v78h-84z"
        fill={`url(#${uid}-strap)`}
      />
      <g stroke={shade(strapColor, 0.45)} strokeDasharray="4 4" opacity="0.55" fill="none">
        <path d="M86 0v74" />
        <path d="M154 0v74" />
        <path d="M86 286v74" />
        <path d="M154 286v74" />
      </g>
      {[300, 314, 328, 342].map((y) => (
        <circle key={y} cx="120" cy={y} r="3" fill="#000" opacity="0.55" />
      ))}

      {/* lugs */}
      {[
        [66, 58],
        [158, 58],
        [66, 270],
        [158, 270],
      ].map(([x, y], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width="16"
          height="32"
          rx="5"
          fill={`url(#${uid}-case)`}
        />
      ))}
      {/* crown */}
      <rect x="214" y="170" width="14" height="20" rx="3" fill={`url(#${uid}-case)`} />
      <g stroke={shade(caseColor, -0.5)} strokeWidth="1">
        <path d="M218 172v16M222 172v16M226 172v16" />
      </g>

      {/* case */}
      <circle cx="120" cy="180" r="100" fill={`url(#${uid}-case)`} />
      <circle cx="120" cy="180" r="92" fill={shade(caseColor, -0.45)} />
      <circle cx="120" cy="180" r="88" fill={`url(#${uid}-case)`} />
      <circle cx="120" cy="180" r="80" fill={`url(#${uid}-dial)`} />
      {/* ticks */}
      <g stroke={accentColor}>
        {ticks.map((i) => {
          const a = (i / 60) * Math.PI * 2;
          const five = i % 5 === 0;
          const r1 = 76;
          const r2 = five ? 68 : 72;
          return (
            <line
              key={i}
              x1={120 + Math.sin(a) * r1}
              y1={180 - Math.cos(a) * r1}
              x2={120 + Math.sin(a) * r2}
              y2={180 - Math.cos(a) * r2}
              strokeWidth={five ? 2 : 0.8}
              opacity={five ? 0.95 : 0.55}
            />
          );
        })}
      </g>
      <text
        x="120"
        y="142"
        textAnchor="middle"
        fontSize="11"
        letterSpacing="3.5"
        fill={accentColor}
        fontFamily="Georgia, serif"
        fontWeight="600"
      >
        KAAL
      </text>
      <rect x="160" y="175" width="14" height="11" fill="#efeadc" opacity="0.92" />
      <text x="167" y="184" textAnchor="middle" fontSize="8" fill="#1a1917" fontFamily="Arial">
        10
      </text>
      {/* hands: 10:09:35 */}
      <g transform="rotate(-60 120 180)">
        <path d="M120 188 L115 178 L113 156 L120 120 L127 156 L125 178Z" fill={handColor} />
      </g>
      <g transform="rotate(54 120 180)">
        <path d="M120 190 L116.5 178 L115 134 L120 108 L125 134 L123.5 178Z" fill={handColor} />
      </g>
      <g transform="rotate(210 120 180)">
        <line x1="120" y1="196" x2="120" y2="106" stroke={accentColor} strokeWidth="1.2" />
      </g>
      <circle cx="120" cy="180" r="4" fill={handColor} />
      {/* crystal glare */}
      <path
        d="M52 150 A72 72 0 0 1 132 110 Q80 122 52 150Z"
        fill="#fff"
        opacity="0.09"
      />
    </svg>
  );
}
