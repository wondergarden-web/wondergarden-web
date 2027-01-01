import { hexToRgb, mix, toCss } from "./color";
import type { Emblem } from "./emblem";
import type { Design } from "@/features/design/design";
import { TERRITORY_COLORS } from "@/lib/territory/territory-colors";

export type FlowerColor = {
  /** 바깥 꽃잎 */
  color: string;
  /** 중심 꽃잎 */
  deep: string;
  /** 덤불 사이에 섞이는 이웃 색 (숲 지도에서만) */
  mate?: string;
  /** 넓은 꽃밭에서 그라데이션으로 넘어가는 두 끝의 색상 각도. 없으면 양옆으로 같습니다. */
  swing?: [number, number];
  /** 성의 벽과 지붕. 없으면 꽃 색을 따라갑니다. */
  castle?: { color: string; deep: string };
  /** 풀 사이에 피는 작은 꽃이나 성의 깃발 */
  blossom?: string;
  /** 이름 옆과 성에 그리는 문양 */
  emblem?: Emblem;
  /** 이름 옆 표시의 [바탕색, 문양색]. 없으면 deep 바탕에 흰 문양입니다. */
  mark?: [string, string];
};

// 서버의 12색(TERRITORY_COLORS)과 같은 순서입니다.
// 들판이 연두색이라 초록 계열 대신 멀리서도 구분되는 색을 씁니다. blossom은 성의 지붕과 깃발 색입니다.
const FOREST: FlowerColor[] = [
  { color: "#FAAAB0", deep: "#E8737F", mate: "#FCC3A4", blossom: "#D9485A", emblem: "heart" }, // 분홍빨강
  {
    color: "#FDFBF0",
    deep: "#D5DDBC",
    mate: "#EEF3DC",
    castle: { color: "#FFFDF8", deep: "#EFEEE6" },
    blossom: "#A9BDEB",
    emblem: "club",
  }, // 하양
  {
    color: "#ABD0FA",
    deep: "#6A9DE6",
    mate: "#BCCBFC",
    castle: { color: "#B5DAF8", deep: "#6A9BD8" },
    blossom: "#4F74DC",
    emblem: "diamond",
  }, // 파랑
  { color: "#D2BDF5", deep: "#9C80DC", mate: "#DFCBF7", blossom: "#7655C6", emblem: "spade" }, // 보라
  { color: "#FEEB90", deep: "#EDC452", mate: "#FDD9A0", blossom: "#E89A28", emblem: "club" }, // 노랑
  { color: "#FDC79A", deep: "#EE9E62", mate: "#FBE0A2", blossom: "#E67E3E", emblem: "heart" }, // 주황
  { color: "#ABE2DD", deep: "#66BDB9", mate: "#BFE9CB", blossom: "#3A9FA2", emblem: "spade" }, // 청록
  { color: "#EBCDAC", deep: "#C69872", mate: "#F6DDB4", blossom: "#A97545", emblem: "diamond" }, // 갈색
  { color: "#BEC8F8", deep: "#8592E0", mate: "#CCCBFA", blossom: "#5D69CC", emblem: "club" }, // 남보라
  { color: "#FBBEDA", deep: "#E685B2", mate: "#E0C2F4", blossom: "#DB5795", emblem: "heart" }, // 분홍
  { color: "#FED1C3", deep: "#F29E90", mate: "#FBC0CC", blossom: "#EA7C66", emblem: "spade" }, // 산호
  { color: "#BCE9FA", deep: "#74C6E8", mate: "#BED2FA", blossom: "#3FA4D4", emblem: "diamond" }, // 하늘
];

const VIVID_HYDRANGEA: FlowerColor[] = [
  { color: "#F28FD0", deep: "#D648A8" },
  { color: "#A98DF3", deep: "#6540CC" },
  { color: "#8197F5", deep: "#3A50CE" },
  { color: "#84CBF7", deep: "#2A86DB" },
  { color: "#EE86B4", deep: "#C23A7C" },
  { color: "#D29BEE", deep: "#9C4FCB" },
  { color: "#8F8AF0", deep: "#4A42C4" },
  { color: "#7FD8DD", deep: "#2399A8" },
  { color: "#F9A3B1", deep: "#DD5A72" },
  { color: "#7DB2F8", deep: "#2F70D8" },
  { color: "#A97BE0", deep: "#6B37B0" },
  { color: "#E0A6DC", deep: "#AC5FB4" },
];

// 단풍과 풀을 섞습니다. 풀색끼리는 비슷해서, 성 지붕과 작은 꽃 색으로 멤버를 구분합니다.
const bush = (color: string, deep: string, roof: string, blossom: string): FlowerColor => ({
  color,
  deep,
  castle: { color: "#F4E8C4", deep: roof },
  blossom,
});
/** 단풍. 붉은색이 분홍이 아니라 주황과 노랑 쪽으로 물듭니다. */
const maple = (...colors: Parameters<typeof bush>): FlowerColor => ({
  ...bush(...colors),
  swing: [-8, 40],
});
const BUSH: FlowerColor[] = [
  maple("#F0633A", "#B3241C", "#A81E1E", "#FFD27A"),
  maple("#F2C23A", "#B97A12", "#C98A00", "#FFF3B0"),
  bush("#62C987", "#18805A", "#0F8F97", "#8FF0F0"),
  bush("#8FBF55", "#4A6B1C", "#B0508C", "#FF9FD0"),
  bush("#B9E36B", "#6C9A2A", "#3F6FC4", "#9CC4FF"),
  bush("#7FD0A0", "#2E7D52", "#7A4FC0", "#CDB0FF"),
  maple("#F29A3C", "#BF5A14", "#E0702A", "#FFE0A0"),
  bush("#4FB58F", "#126A5A", "#E8B21C", "#FFE680"),
  maple("#DB4A4A", "#8E1B2E", "#C2386B", "#FFB9A0"),
  bush("#A8C98A", "#567A3A", "#2D5E8C", "#A8DCF0"),
  maple("#D98A56", "#8F4526", "#8C3A22", "#FFD9A0"),
  bush("#74B84A", "#2F6420", "#5B5048", "#FFFBE0"),
];

export const FLOWER_COLORS: Record<Design, FlowerColor[]> = {
  base: FOREST.map((color) => ({
    ...color,
    mark: [color.color, toCss(mix(hexToRgb(color.blossom ?? color.deep), [40, 28, 96], 0.22))],
  })),
  note: VIVID_HYDRANGEA.map((color, i) => ({ ...color, emblem: FOREST[i].emblem })),
  bush: BUSH.map((color, i) => ({
    ...color,
    emblem: FOREST[i].emblem,
    mark: [color.castle?.deep ?? color.deep, "#ffffff"],
  })),
};

/**
 * 서버가 배정한 색의 순서로 꽃 색을 고릅니다.
 * 색이 없거나(스터디를 만든 관리자) 겹치는 멤버에게는 아직 쓰이지 않은 색을 줍니다.
 */
export function assignFlowerColors(
  serverColors: (string | undefined)[],
  design: Design,
): FlowerColor[] {
  const palette = FLOWER_COLORS[design];
  const used = new Set<number>();
  const picked = serverColors.map((serverColor) => {
    const index = (TERRITORY_COLORS as readonly string[]).indexOf(serverColor?.toUpperCase() ?? "");
    if (index < 0 || used.has(index)) return -1;
    used.add(index);
    return index;
  });

  return picked.map((index, order) => {
    if (index >= 0) return palette[index];
    const free = palette.findIndex((_, candidate) => !used.has(candidate));
    if (free < 0) return palette[order % palette.length];
    used.add(free);
    return palette[free];
  });
}
