import { clamp, smoothstep } from "./color";
import type { Point } from "./layout";

/** 정원의 반지름이 화면(넓이의 제곱근)의 이만큼을 넘으면 밀기 시작해서, 두 번째 값에서 끝까지 밉니다. */
const PUSH_FROM = 0.3; // 점유율 28%쯤
const PUSH_FULL = 0.46; // 점유율 66%쯤
/** 밀려난 성 둘레에 남겨 줄 땅. 작은 정원의 반지름에 견준 값입니다. */
const ROOM = 0.3;
const ROUNDS = 30;
/** 성은 제 땅이 점령될 때만, 덤불 두세 개 거리(화면에 견준 값)까지만 마지못해 물러납니다. */
const CASTLE_MOST = 0.12;
/** 가장 큰 정원의 점유율이 이만큼을 넘으면 나머지 정원의 땅을 점령하기 시작합니다. */
const TAKE_FROM = 0.65;
/** 덤불의 가운데가 제 성에서 벗어날 수 있는 거리. 숲의 반지름에 견준 값이라서, 성은 늘 제 덤불 안에 있습니다. */
const GROVE_STRAY = 0.62;
/** 덤불이 밀려나는 시간과, 성이 버티다가 밀려나는 시간. 이름표는 성을 그대로 따라갑니다. */
export const GROVE_MS = 700;
export const CASTLE_MS = 1100;

/** 큰 정원에 밀려난 뒤의 자리. groves는 덤불의 가운데입니다. */
export type Places = { castles: Point[]; groves: Point[] };

/** 이 정원의 땅이 훨씬 큰 정원의 색에 점령당한 정도(0~1). 1이면 성만 남습니다. */
export function takenOf(shares: number[], index: number) {
  const share = shares[index] ?? 0;
  const rival = Math.max(0, ...shares.filter((_, i) => i !== index));
  return smoothstep(TAKE_FROM, 1, rival) * clamp((rival - share) / 0.2);
}

type Stage = {
  width: number;
  height: number;
  castleScale: number;
  /** 제목이나 판이 가려서 성을 놓지 않을 가장자리 */
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
};

/**
 * 한 정원이 벽에 닿을 만큼 커지면 작은 정원의 덤불을 바깥으로 밀어냅니다. 성은 버티다가 제 땅이 점령될 때만 조금 물러납니다.
 * 아무도 그만큼 크지 않으면 처음 자리를 그대로 돌려줍니다.
 */
export function pushApart(homes: Point[], shares: number[], stage: Stage): Places {
  const { width, height, castleScale, left = 0, right = 0, top = 0, bottom = 0 } = stage;
  const span = Math.sqrt(width * height);
  const radii = homes.map((_, i) => span * Math.sqrt((shares[i] ?? 0) / Math.PI));
  if (Math.max(...radii) <= span * PUSH_FROM) return { castles: homes, groves: homes };

  // 성의 그림과 이름표가 잘리지 않는 안쪽. 처음부터 그보다 바깥에 있던 성은 그 자리까지 허용합니다.
  const inside = {
    left: left + 78 * castleScale,
    right: width - right - 78 * castleScale,
    top: top + 128 * castleScale,
    bottom: height - bottom - 34 * castleScale - 62,
  };
  const spots = homes.map((home) => ({ ...home }));
  const keepInside = (i: number) => {
    const home = homes[i];
    spots[i].x = clamp(spots[i].x, Math.min(inside.left, home.x), Math.max(inside.right, home.x));
    spots[i].y = clamp(spots[i].y, Math.min(inside.top, home.y), Math.max(inside.bottom, home.y));
  };

  for (let round = 0; round < ROUNDS; round++) {
    for (let i = 0; i < homes.length; i++) {
      for (let j = i + 1; j < homes.length; j++) {
        const [big, small] = radii[i] >= radii[j] ? [i, j] : [j, i];
        const far = Math.hypot(homes[i].x - homes[j].x, homes[i].y - homes[j].y);
        const power = smoothstep(PUSH_FROM, PUSH_FULL, radii[big] / span);
        const wanted = far + Math.max(0, radii[big] + radii[small] * ROOM - far) * power;
        // 구석에 함께 몰린 성끼리도 겹치지 않게 합니다.
        const need = Math.max(wanted, Math.min(far, 150 * castleScale));
        const dx = spots[small].x - spots[big].x;
        const dy = spots[small].y - spots[big].y;
        const gap = Math.hypot(dx, dy) || 1;
        if (gap >= need) continue;
        // 작은 쪽이 더 많이 밀립니다.
        const weight = radii[big] ** 2 / (radii[big] ** 2 + radii[small] ** 2);
        const step = (need - gap) / gap;
        spots[small].x += dx * step * weight;
        spots[small].y += dy * step * weight;
        spots[big].x -= dx * step * (1 - weight);
        spots[big].y -= dy * step * (1 - weight);
        keepInside(small);
        keepInside(big);
      }
    }
  }
  const toward = (from: Point, to: Point, most: number) => {
    const gap = Math.hypot(to.x - from.x, to.y - from.y);
    const way = gap > most ? most / gap : 1;
    return { x: from.x + (to.x - from.x) * way, y: from.y + (to.y - from.y) * way };
  };
  const castles = spots.map((spot, i) => {
    const gap = Math.hypot(spot.x - homes[i].x, spot.y - homes[i].y);
    return toward(homes[i], spot, Math.min(gap, CASTLE_MOST * span) * takenOf(shares, i));
  });
  const groves = spots.map((spot, i) => toward(castles[i], spot, radii[i] * GROVE_STRAY));
  return { castles, groves };
}
