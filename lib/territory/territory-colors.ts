// 팀 가입 시 배정되는 12개의 파스텔 기본 색상입니다.
export const TERRITORY_COLORS = [
  "#A8D8B9", "#FFD1DC", "#BFD7F2", "#D8C4F1",
  "#FFE5A5", "#F6C7A8", "#B8E0D2", "#E6C9A8",
  "#C7CEEA", "#F2B5D4", "#CDE8B2", "#BDE0FE",
] as const;

function channel(value: string) {
  return Number.parseInt(value, 16);
}

function toHex(value: number) {
  return Math.round(value).toString(16).padStart(2, "0").toUpperCase();
}

// 두 영역이 겹칠 때 두 색상의 중간색을 반환합니다.
export function blendTerritoryColors(first: string, second: string): string {
  const a = first.replace("#", "");
  const b = second.replace("#", "");
  return `#${toHex((channel(a.slice(0, 2)) + channel(b.slice(0, 2))) / 2)}${toHex((channel(a.slice(2, 4)) + channel(b.slice(2, 4))) / 2)}${toHex((channel(a.slice(4, 6)) + channel(b.slice(4, 6))) / 2)}`;
}

// 12개 기본 색상의 모든 2색 조합을 미리 계산한 팔레트입니다.
export const BLENDED_COLORS = TERRITORY_COLORS.reduce<Record<string, string>>((map, first, firstIndex) => {
  TERRITORY_COLORS.slice(firstIndex + 1).forEach((second) => {
    map[`${first}+${second}`] = blendTerritoryColors(first, second);
  });
  return map;
}, {});

export function getBlendedTerritoryColor(colors: string[]): string {
  const unique = [...new Set(colors)];
  if (unique.length === 0) return TERRITORY_COLORS[0];
  if (unique.length === 1) return unique[0];
  return unique.slice(1).reduce((mixed, color) => blendTerritoryColors(mixed, color), unique[0]);
}
