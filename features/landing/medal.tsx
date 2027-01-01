/** 문제의 어려운 정도 */
export type Tier = "bronze" | "silver" | "gold";

const TIERS: Record<Tier, { name: string; face: string; shine: string; edge: string }> = {
  bronze: { name: "브론즈", face: "#d9925a", shine: "#f6c79d", edge: "#8f5226" },
  silver: { name: "실버", face: "#c3cedb", shine: "#f6f9fc", edge: "#66788c" },
  gold: { name: "골드", face: "#f7c43c", shine: "#fff0a6", edge: "#a8700e" },
};
export const tierName = (tier: Tier) => TIERS[tier].name;

/** 문제 이름 옆에 붙이는 메달 */
export function Medal({ tier, size = 26 }: { tier: Tier; size?: number }) {
  const { face, shine, edge } = TIERS[tier];
  return (
    <svg
      width={size}
      height={size * 1.2}
      viewBox="0 0 30 36"
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      <path d="M8 1H14L18 14H11Z" fill="#e8637f" />
      <path d="M22 1H16L12 14H19Z" fill="#5c8fe0" />
      <circle cx="15" cy="23" r="11.5" fill={face} stroke={edge} strokeWidth="2" />
      <circle cx="15" cy="23" r="8" stroke={shine} strokeWidth="1.5" />
      <path
        d="M15 17L16.8 20.8L21 21.3L17.9 24.1L18.7 28.2L15 26.2L11.300 28.2L12.100 24.1L9 21.3L13.200 20.8Z"
        fill={shine}
        stroke={edge}
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}
