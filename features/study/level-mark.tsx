import type { StudyLevel } from "./study-level";

const LEAVES =
  "M12 19.5c-.5-3-2.8-4.5-6-4.2.4 3 2.9 4.7 6 4.2ZM12 19.5c.5-3 2.8-4.5 6-4.2-.4 3-2.9 4.7-6 4.2Z";

/** 동그란 꽃잎 */
function petal(x: number, y: number) {
  return `M${x - 2.6} ${y}a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z`;
}

// 많이 이해할수록 씨앗, 새싹, 꽃봉오리, 꽃으로 자랍니다.
const MARKS: Record<StudyLevel, { shape: string; stemTop?: number }> = {
  AI_HELP: { shape: "M12 6c4 3.5 5.5 6.3 5.5 9a5.5 5.5 0 0 1-11 0c0-2.7 1.5-5.5 5.5-9Z" },
  LOW_CONFIDENCE: {
    shape:
      "M12 14.5C11.5 9 8 6 2.5 6.3 2.8 12 6.5 15 12 14.5ZM12 14.5C12.5 9 16 6 21.5 6.3 21.2 12 17.5 15 12 14.5Z",
    stemTop: 13,
  },
  NEED_MORE_PRACTICE: {
    shape: `${LEAVES}M12 2c3.3 2.8 4.5 5 4.5 7.2a4.5 4.5 0 0 1-9 0C7.5 7 8.7 4.8 12 2Z`,
    stemTop: 12,
  },
  MASTERED: {
    shape: [
      LEAVES,
      petal(12, 3.8),
      petal(15.8, 6.56),
      petal(14.35, 11.04),
      petal(9.65, 11.04),
      petal(8.2, 6.56),
    ].join(""),
    stemTop: 14,
  },
};

/** 이해한 정도를 나타내는 그림. 색은 글자색을 따라가고, 뜻은 옆에 있는 글자가 알려 줍니다. */
export function LevelMark({ level, size = 28 }: { level: StudyLevel; size?: number }) {
  const { shape, stemTop } = MARKS[level];
  return (
    <svg
      width={`${size / 16}rem`}
      height={`${size / 16}rem`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      {stemTop && (
        <path
          d={`M12 21.5V${stemTop}`}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
      <path d={shape} fill="currentColor" />
    </svg>
  );
}
