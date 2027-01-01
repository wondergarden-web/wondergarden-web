export type Rgb = [number, number, number];

export const WHITE: Rgb = [255, 255, 255];

export function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function toCss(color: Rgb): string {
  return `rgb(${Math.round(color[0])},${Math.round(color[1])},${Math.round(color[2])})`;
}

export function clamp(value: number, min = 0, max = 1): number {
  return value < min ? min : value > max ? max : value;
}

export function smoothstep(from: number, to: number, value: number): number {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

type Lch = { l: number; c: number; h: number };

const toLinear = (v: number) => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const toGamma = (v: number) =>
  255 * clamp(v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/** RGB를 OKLCH(밝기, 선명함, 색상)로 바꿉니다. */
function rgbToLch(rgb: Rgb): Lch {
  const [r, g, b] = rgb.map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(x, y),
    h: Math.atan2(y, x),
  };
}

function lchToRgb({ l, c, h }: Lch): Rgb {
  const x = c * Math.cos(h);
  const y = c * Math.sin(h);
  const p = (l + 0.3963377774 * x + 0.2158037573 * y) ** 3;
  const q = (l - 0.1055613458 * x - 0.0638541728 * y) ** 3;
  const r = (l - 0.0894841775 * x - 1.291485548 * y) ** 3;
  return [
    toGamma(4.0767416621 * p - 3.3077115913 * q + 0.2309699292 * r),
    toGamma(-1.2684380046 * p + 2.6097574011 * q - 0.3413193965 * r),
    toGamma(-0.0041960863 * p - 0.7034186147 * q + 1.707614701 * r),
  ];
}

/** 밝기와 선명함은 그대로 두고 색상만 돌립니다. */
export function shiftHue(rgb: Rgb, degrees: number): Rgb {
  const { l, c, h } = rgbToLch(rgb);
  return lchToRgb({ l, c, h: h + (degrees * Math.PI) / 180 });
}

/** 색상환에서 두 색이 벌어진 각도(0~180) */
export function hueGap(a: Rgb, b: Rgb): number {
  const gap = rgbToLch(a).h - rgbToLch(b).h;
  return (Math.abs(Math.atan2(Math.sin(gap), Math.cos(gap))) * 180) / Math.PI;
}

/** 하양처럼 색이 거의 없으면 색상 값이 뜻이 없으므로 상대의 색상을 따릅니다. */
const GRAY = 0.03;

/**
 * 색상환을 따라 섞습니다. RGB 평균보다 덜 탁하고,
 * 분홍과 노랑 사이는 주황, 노랑과 파랑 사이는 연두가 됩니다.
 */
export function mixHue(from: Rgb, to: Rgb, t: number): Rgb {
  if (t <= 0) return from;
  const a = rgbToLch(from);
  const b = rgbToLch(to);
  const start = a.c < GRAY ? b.h : a.h;
  const end = b.c < GRAY ? start : b.h;
  const turn = Math.atan2(Math.sin(end - start), Math.cos(end - start));
  const vivid = lchToRgb({
    l: a.l + (b.l - a.l) * t,
    c: a.c + (b.c - a.c) * t,
    h: start + turn * t,
  });
  // 중간색만 튀지 않게 단순 평균을 절반 섞어 가라앉힙니다.
  return mix(vivid, mix(from, to, t), 0.5);
}
