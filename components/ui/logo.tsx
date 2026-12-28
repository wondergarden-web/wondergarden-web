const LEAF =
  "M32.9 32.1C37.6 32.9 46.7 29.3 51.6 34.3C55.2 37.9 54.7 42.3 52.5 44.5C50.5 46.4 48.2 46.6 46.4 45.6C47.3 47.4 47.2 49.8 45.3 51.7C43.1 53.9 38.7 54.4 35.1 50.9C30.1 45.9 33.7 36.8 32.9 32.1Z";
const LEAVES = [
  { turn: -90, fill: "var(--logo-heart)", shine: "var(--logo-heart-shine)" },
  { turn: 0, fill: "var(--logo-leaf)", shine: "var(--logo-shine)" },
  { turn: 90, fill: "var(--logo-leaf)", shine: "var(--logo-shine)" },
  { turn: 180, fill: "var(--logo-leaf-light)", shine: "var(--logo-shine)" },
];

/** 원더가든 로고. 한 잎만 색이 다른 네잎클로버입니다. 색은 디자인마다 app/designs에서 정합니다. */
export function Logo({ size = 64 }: { size?: number }) {
  return (
    <svg
      width={`${size / 16}rem`}
      height={`${size / 16}rem`}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden
    >
      <g strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M32.8 38.2C34.3 46 38.2 52.3 44.5 57.8"
          stroke="var(--logo-leaf)"
          strokeWidth="5"
        />
        {LEAVES.map(({ turn, fill, shine }) => (
          <g key={turn} transform={`rotate(${turn} 31.2 30.4)`}>
            <path d={LEAF} fill={fill} stroke={fill} strokeWidth="2" />
            <path d="M36.2 35.4L41.2 40.4" stroke={shine} strokeWidth="2.3" />
          </g>
        ))}
      </g>
    </svg>
  );
}
