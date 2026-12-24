import type { Design } from "@/features/design/design";
import type { Rgb } from "./color";

/** 꽃잎을 한 장씩 쌓는 방식 */
export type PetalTheme = {
  kind: "petals";
  /** 아직 덜 핀 가장자리 꽃잎. 그늘 → 중간 → 빛 → 하이라이트 */
  bud: Rgb[];
  leaf: Rgb;
  shade: Rgb;
  /** 넓게 번졌을 때 그늘을 걷어 내는 정도(0~1) */
  airiness: number;
  /** 풀 사이에 작은 꽃이 피는 비율 */
  blossom: number;
  /** 성 지붕과 창문에 섞는 어두운 색 */
  night: Rgb;
  /** 성 뒤에 번지는 빛 */
  halo: string;
  /** 스티커처럼 두르는 테두리와 또렷한 그림자 */
  outline: { color: string; width: number; shadow: string; x: number; y: number };
};

/** 몽글몽글한 덤불을 쌓는 방식 */
type PuffTheme = { kind: "puffs" };

/** 디자인마다 다른 꽃밭의 색과 그리는 방식입니다. */
export type GardenTheme = PetalTheme | PuffTheme;

const HYDRANGEA_BUD: Rgb[] = [
  [208, 223, 180],
  [228, 239, 205],
  [243, 249, 228],
  [255, 255, 250],
];

export const GARDEN_THEMES: Record<Design, GardenTheme> = {
  base: { kind: "puffs" },
  note: {
    kind: "petals",
    bud: HYDRANGEA_BUD,
    leaf: [203, 224, 140],
    shade: [43, 47, 134],
    airiness: 0.75,
    blossom: 0,
    night: [19, 42, 85],
    halo: "255,255,255",
    outline: { color: "#ffffff", width: 3.5, shadow: "#7f9fb6", x: 16, y: 14 },
  },
  bush: {
    kind: "petals",
    bud: [
      [91, 122, 44],
      [134, 169, 60],
      [185, 221, 85],
      [238, 251, 158],
    ],
    leaf: [232, 247, 160],
    shade: [38, 50, 26],
    airiness: 0.35,
    blossom: 0.05,
    night: [58, 42, 40],
    halo: "244,255,170",
    outline: { color: "#b8f45a", width: 2.5, shadow: "#2a1f1f", x: 9, y: 11 },
  },
};
