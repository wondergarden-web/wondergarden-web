import { useId } from "react";
import { Chip } from "@/components/ui/chip";

// 사이트마다 다른 난이도를 견주어 볼 수 있는 기준
const GUIDE = [
  ["Lv.0 ~ Lv.1", "브론즈 5 ~ 실버 3", "Easy", "입문·구현·기초 자료구조"],
  ["Lv.2", "실버 2 ~ 골드 4", "Easy ~ Medium", "BFS/DFS, DP 기초, 시뮬레이션"],
  ["Lv.3", "골드 3 ~ 골드 1", "Medium", "그래프·DP 응용, 국내 코테 주력 구간"],
  ["Lv.4", "플래티넘 5 ~ 플래티넘 3", "Medium ~ Hard", "까다로운 최적화·고난도 알고리즘"],
  ["Lv.5", "플래티넘 2 이상", "Hard", "대회급·극상위 난이도"],
];

type DifficultyPickerProps = { level?: number; onChange: (level?: number) => void };

/** 사이트와 상관없이 1~5단계 중 하나를 고릅니다. 모르면 고르지 않아도 됩니다. */
export function DifficultyPicker({ level, onChange }: DifficultyPickerProps) {
  const name = useId();
  return (
    <fieldset>
      <legend className="text-caption font-bold">문제 난이도 (선택)</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        <Chip
          type="radio"
          name={name}
          shape="square"
          checked={level === undefined}
          onChange={() => onChange(undefined)}
        >
          선택 안 함
        </Chip>
        {GUIDE.map((_, i) => (
          <Chip
            key={i}
            type="radio"
            name={name}
            shape="square"
            aria-label={`난이도 ${i + 1}`}
            checked={level === i + 1}
            onChange={() => onChange(i + 1)}
          >
            {i + 1}
          </Chip>
        ))}
      </div>
      <details className="mt-3 text-caption">
        <summary className="flex min-h-11 w-fit cursor-pointer items-center underline underline-offset-4">
          난이도 기준 보기
        </summary>
        <div className="overflow-x-auto rounded-control border-(length:--outline-width) border-outline">
          <table className="w-full min-w-[38rem] text-left text-small">
            <thead className="bg-soft">
              <tr>
                {["난이도", "프로그래머스", "백준", "리트코드", "체감 포지션"].map((name) => (
                  <th key={name} scope="col" className="px-3 py-2 whitespace-nowrap">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {GUIDE.map((cells, i) => (
                <tr
                  key={cells[0]}
                  className={`border-t border-line ${level === i + 1 ? "bg-highlight text-(--ink)" : ""}`}
                >
                  {[String(i + 1), ...cells].map((cell, column) => (
                    <td key={column} className="px-3 py-2">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </fieldset>
  );
}
