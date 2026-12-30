type Turn = "up" | "right" | "down" | "left";

/** 위쪽 화살표의 줄마다 칸 수. 머리는 한 칸씩 넓어지고 몸통은 곧습니다. */
const ROWS = [1, 3, 5, 7, 9, 11, 13, 13, 7, 7, 7, 7, 7];
const SIZE = 13;
/** 테두리 한 칸을 더한 그림의 크기 */
const VIEW = SIZE + 2;

function isFilled(turn: Turn, x: number, y: number) {
  const [column, row] = {
    up: [x, y],
    down: [x, SIZE - 1 - y],
    left: [y, x],
    right: [y, SIZE - 1 - x],
  }[turn];
  return row >= 0 && row < SIZE && Math.abs(column - 6) <= ((ROWS[row] ?? 0) - 1) / 2;
}

/** 칸마다 색을 정해, 같은 색끼리 경로 하나로 모읍니다. 빛은 늘 위에서 와서 아랫면이 어둡고, 누르면 반대로 윗면이 그늘집니다(globals.css의 arrow-key). */
function draw(turn: Turn) {
  const paths = { line: "", face: "", light: "", side: "", top: "" };
  for (let y = -1; y <= SIZE; y++) {
    for (let x = -1; x <= SIZE; x++) {
      const has = (dx: number, dy: number) => isFilled(turn, x + dx, y + dy);
      let tone: keyof typeof paths | null = null;
      if (has(0, 0)) {
        if (!has(0, 1) || !has(0, 2)) tone = "side";
        else if (!has(0, 3)) tone = "light";
        else tone = !has(0, -1) || !has(0, -2) ? "top" : "face";
      } else if (has(1, 0) || has(-1, 0) || has(0, 1) || has(0, -1)) tone = "line";
      if (tone) paths[tone] += `M${x + 1} ${y + 1}h1v1h-1z`;
    }
  }
  return paths;
}

const DRAWN = { up: draw("up"), right: draw("right"), down: draw("down"), left: draw("left") };

/** 받기 게임의 도톰한 도트 화살표 */
export function PixelArrow({ turn }: { turn: Turn }) {
  const { line, face, light, side, top } = DRAWN[turn];
  return (
    <svg
      width="42"
      height="42"
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      shapeRendering="crispEdges"
      aria-hidden
      className="block"
    >
      <path d={line} fill="var(--color-arrow-line)" />
      <path d={face} fill="var(--color-arrow)" />
      <path d={light} fill="var(--color-arrow-light)" />
      <path d={side} fill="var(--color-arrow-side)" />
      <path d={top} fill="var(--color-arrow-top)" />
    </svg>
  );
}
