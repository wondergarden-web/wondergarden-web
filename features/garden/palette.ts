import type { Design } from "@/features/design/design";
import { TERRITORY_COLORS } from "@/lib/territory/territory-colors";

export type FlowerColor = {
  /** 바깥 꽃잎 */
  color: string;
  /** 중심 꽃잎 */
  deep: string;
  /** 성의 벽과 지붕. 없으면 꽃 색을 따라갑니다. */
  castle?: { color: string; deep: string };
  /** 풀 사이에 피는 작은 꽃이나 성의 깃발 */
  blossom?: string;
};

// 서버의 12색(TERRITORY_COLORS)과 같은 순서입니다.
// 들판이 연두색이라 초록 계열 대신 멀리서도 구분되는 색을 씁니다. blossom은 깃발 색입니다.
const FOREST: FlowerColor[] = [
  { color: "#F59A97", deep: "#E45F62", blossom: "#E23C46" }, // 빨강
  {
    color: "#F6F4DC",
    deep: "#CFD9A8",
    castle: { color: "#FAF6E8", deep: "#EDEBDD" },
    blossom: "#A9BDEB",
  }, // 하양
  {
    color: "#9CC6F0",
    deep: "#5F93DA",
    castle: { color: "#BFE8EE", deep: "#8FCFE0" },
    blossom: "#5A63E0",
  }, // 파랑
  { color: "#C6B2EC", deep: "#9074D0", blossom: "#7A50C8" }, // 보라
  { color: "#F8E27C", deep: "#E6B93C", blossom: "#F2B92E" }, // 노랑
  { color: "#F6B884", deep: "#E08A4C", blossom: "#DE6F2C" }, // 주황
  { color: "#8FD2CB", deep: "#4BA59F", blossom: "#2C8E92" }, // 청록
  { color: "#DDB58C", deep: "#B07E52", blossom: "#94602F" }, // 갈색
  { color: "#A9B4F0", deep: "#6F7CD4", blossom: "#4B57BE" }, // 남보라
  { color: "#F5A8CB", deep: "#DC6C9F", blossom: "#CF3E83" }, // 분홍
  { color: "#FBC5B5", deep: "#EC8E7B", blossom: "#E4694F" }, // 산호
  { color: "#A6E0F4", deep: "#5DB6DC", blossom: "#2C93C6" }, // 하늘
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

// 풀색끼리는 비슷해서, 성 지붕과 작은 꽃 색으로 멤버를 구분합니다.
const bush = (color: string, deep: string, roof: string, blossom: string): FlowerColor => ({
  color,
  deep,
  castle: { color: "#F4E8C4", deep: roof },
  blossom,
});
const BUSH: FlowerColor[] = [
  bush("#A6D93A", "#4F9A1E", "#D8452F", "#FF5A3C"),
  bush("#D6D83A", "#8E9414", "#C98A00", "#FFF3B0"),
  bush("#62C987", "#18805A", "#0F8F97", "#8FF0F0"),
  bush("#8FBF55", "#4A6B1C", "#B0508C", "#FF9FD0"),
  bush("#B9E36B", "#6C9A2A", "#3F6FC4", "#9CC4FF"),
  bush("#7FD0A0", "#2E7D52", "#7A4FC0", "#CDB0FF"),
  bush("#C7C94A", "#7C7A16", "#E0702A", "#FFB066"),
  bush("#4FB58F", "#126A5A", "#E8B21C", "#FFE680"),
  bush("#9CCB3C", "#3F7F1A", "#C2386B", "#FF8FB0"),
  bush("#A8C98A", "#567A3A", "#2D5E8C", "#A8DCF0"),
  bush("#E0E26A", "#A0A024", "#8C3A22", "#FF8A60"),
  bush("#74B84A", "#2F6420", "#5B5048", "#FFFBE0"),
];

export const FLOWER_COLORS: Record<Design, FlowerColor[]> = {
  base: FOREST,
  note: VIVID_HYDRANGEA,
  bush: BUSH,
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
