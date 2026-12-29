/** 한 번 출렁이는 데 걸리는 시간과 잦아드는 빠르기 */
const SWINGS_PER_SECOND = 3.2;
const FADE = 6;
const LIFE_MS = 800;
/** 첫 출렁임의 높이가 1이 되도록 맞추는 값 */
const PEAK = 1.55;
/** 성에서 바깥으로 물결이 퍼지는 빠르기(px/ms) */
const WAVE_SPEED = 2.2;
const MAX_KICKS = 3;

type Kick = { at: number; power: number };

/** 주기에 도착하거나 문제를 풀었을 때 성에서 바깥으로 퍼지는 뽀잉뽀잉한 출렁임입니다. 멤버마다 하나씩 둡니다. */
export class Bounce {
  private kicks: Kick[] = [];

  kick(at: number, power: number) {
    this.kicks = [...this.kicks, { at, power }].slice(-MAX_KICKS);
  }

  /** 성에서 distance만큼 떨어진 곳이 지금 부푼 정도. 0이면 가만히 있고, 음수면 눌려 있습니다. */
  at(now: number, distance = 0) {
    let sum = 0;
    for (const { at, power } of this.kicks) {
      const age = now - at - distance / WAVE_SPEED;
      if (age <= 0 || age > LIFE_MS) continue;
      const seconds = age / 1000;
      sum +=
        power *
        PEAK *
        Math.exp(-FADE * seconds) *
        Math.sin(Math.PI * 2 * SWINGS_PER_SECOND * seconds);
    }
    return Math.max(-1, Math.min(1.4, sum));
  }

  /** 다 잦아들었으면 false입니다. reach는 물결이 닿는 가장 먼 거리입니다. */
  isMoving(now: number, reach: number) {
    return this.kicks.some(({ at }) => now - at < LIFE_MS + reach / WAVE_SPEED);
  }
}
