import { Chip } from "@/components/ui/chip";
import { Select } from "@/components/ui/field";
import { DIFFICULTIES } from "@/lib/problems/difficulty";
import type { ProblemPlatform } from "@/types/study";
import { difficultyLabel, PLATFORMS } from "./platform";

// 사이트마다 다른 난이도를 견주어 볼 수 있는 기준
const GUIDE = [
  ["Lv.0 ~ Lv.1", "브론즈 5 ~ 실버 3", "Easy", "입문·구현·기초 자료구조"],
  ["Lv.2", "실버 2 ~ 골드 4", "Easy ~ Medium", "BFS/DFS, DP 기초, 시뮬레이션"],
  ["Lv.3", "골드 3 ~ 골드 1", "Medium", "그래프·DP 응용, 국내 코테 주력 구간"],
  ["Lv.4", "플래티넘 5 ~ 플래티넘 3", "Medium ~ Hard", "까다로운 최적화·고난도 알고리즘"],
  ["Lv.5", "플래티넘 2 이상", "Hard", "대회급·극상위 난이도"],
];

type DifficultyPickerProps = {
  platform: ProblemPlatform;
  difficulty: string;
  onChange: (platform: ProblemPlatform, difficulty: string) => void;
};

/** 문제 사이트를 고르고, 그 사이트의 난이도를 고릅니다. 서버가 둘 다 필요로 합니다. */
export function DifficultyPicker({ platform, difficulty, onChange }: DifficultyPickerProps) {
  return (
    <fieldset>
      <legend className="text-caption font-bold">문제 난이도</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {PLATFORMS.map(({ id, label }) => (
          <Chip
            key={id}
            type="radio"
            name="platform"
            checked={platform === id}
            onChange={() => onChange(id, "")}
          >
            {label}
          </Chip>
        ))}
      </div>
      <Select
        required
        aria-label="난이도"
        value={difficulty}
        onChange={(event) => onChange(platform, event.target.value)}
        className="mt-3 font-normal"
      >
        <option value="" disabled>
          난이도를 골라 주세요
        </option>
        {DIFFICULTIES[platform].map((value) => (
          <option key={value} value={value}>
            {difficultyLabel(value)}
          </option>
        ))}
      </Select>
      <details className="mt-3 text-caption">
        <summary className="flex min-h-11 w-fit cursor-pointer items-center underline underline-offset-4">
          난이도 기준 보기
        </summary>
        <div className="overflow-x-auto rounded-control border-(length:--outline-width) border-outline">
          <table className="w-full min-w-[36rem] text-left text-small">
            <thead className="bg-soft">
              <tr>
                {["프로그래머스", "백준", "리트코드", "체감 포지션"].map((name) => (
                  <th key={name} scope="col" className="px-3 py-2 whitespace-nowrap">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {GUIDE.map((cells) => (
                <tr key={cells[0]} className="border-t border-line">
                  {cells.map((cell) => (
                    <td key={cell} className="px-3 py-2">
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
