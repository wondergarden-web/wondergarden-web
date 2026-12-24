export type Point = { x: number; y: number };

// 사람 수별 성의 자리(0~1). 가로로 넓은 화면 기준입니다.
const SPOTS: Record<number, [number, number][]> = {
  1: [[0.5, 0.52]],
  2: [
    [0.28, 0.5],
    [0.72, 0.5],
  ],
  3: [
    [0.25, 0.42],
    [0.74, 0.36],
    [0.52, 0.74],
  ],
  4: [
    [0.25, 0.44],
    [0.73, 0.33],
    [0.45, 0.76],
    [0.8, 0.74],
  ],
  5: [
    [0.22, 0.42],
    [0.55, 0.36],
    [0.84, 0.4],
    [0.38, 0.77],
    [0.72, 0.78],
  ],
  6: [
    [0.2, 0.42],
    [0.52, 0.36],
    [0.83, 0.38],
    [0.2, 0.8],
    [0.52, 0.76],
    [0.83, 0.78],
  ],
  7: [
    [0.17, 0.42],
    [0.44, 0.4],
    [0.7, 0.34],
    [0.9, 0.52],
    [0.26, 0.8],
    [0.54, 0.76],
    [0.8, 0.82],
  ],
  8: [
    [0.15, 0.42],
    [0.4, 0.38],
    [0.65, 0.34],
    [0.89, 0.42],
    [0.15, 0.8],
    [0.4, 0.76],
    [0.65, 0.74],
    [0.89, 0.82],
  ],
};

// 아홉 명부터는 줄을 나누어 고르게 놓습니다.
function gridSpots(count: number): [number, number][] {
  const columns = Math.ceil(Math.sqrt(count * 1.6));
  const rows = Math.ceil(count / columns);
  return Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / columns);
    const inRow = row === rows - 1 ? count - row * columns : columns;
    return [
      ((index % columns) + 0.5) / inRow,
      0.38 + (rows === 1 ? 0.2 : (row / (rows - 1)) * 0.42),
    ];
  });
}

type Area = {
  width: number;
  height: number;
  /** 제목이나 노트가 가리는 가장자리의 폭 */
  top: number;
  bottom: number;
  left?: number;
  right?: number;
  /** 네 명일 때 두 명씩 두 줄로, 숲이 서로 겹칠 만큼 가까이 놓습니다. */
  isGrid?: boolean;
};

/** 멤버의 자리를 화면 좌표로 바꿉니다. 세로로 긴 화면에서는 가로와 세로를 바꿔 놓습니다. */
export function placeMembers(
  count: number,
  { width, height, top, bottom, left = 0, right = 0, isGrid = false }: Area,
): Point[] {
  if (isGrid && count === 4) {
    const span = Math.sqrt(width * height);
    const usable = height - top - bottom;
    const centerX = left + (width - left - right) / 2;
    const centerY = top + usable * 0.53;
    const dx = Math.min((width - left - right) * 0.25, span * 0.195);
    const dy = Math.min(usable * 0.24, span * 0.155);
    return [
      { x: centerX - dx, y: centerY - dy },
      { x: centerX + dx, y: centerY - dy },
      { x: centerX - dx, y: centerY + dy },
      { x: centerX + dx, y: centerY + dy },
    ];
  }
  const spots = SPOTS[count] ?? gridSpots(count);
  // 노트나 판이 가린 폭을 뺀 나머지가 가로로 긴지 세로로 긴지 봅니다.
  const open = width - left - right;
  if (open >= height - top - bottom) {
    const start = Math.max(height * 0.16, top * 0.55);
    return spots.map(([x, y]) => ({
      x: left + x * open,
      y: start + y * (height - start - bottom),
    }));
  }
  const start = top + 24;
  return spots.map(([x, y]) => ({
    x: left + (0.22 + clampRatio((y - 0.33) / 0.49) * 0.56) * open,
    y: start + (0.06 + x * 0.88) * (height - start - bottom),
  }));
}

function clampRatio(value: number) {
  return Math.min(1, Math.max(0, value));
}
