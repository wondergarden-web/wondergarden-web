import { Chip } from "@/components/ui/chip";
import { Field, Input } from "@/components/ui/field";
import { LevelPicker } from "./problem-level";
import { toWebUrl } from "./url";

const ALGORITHM_TYPES = [
  "구현",
  "문자열",
  "정렬",
  "그리디",
  "DP",
  "BFS",
  "DFS",
  "그래프",
  "이분 탐색",
  "투 포인터",
  "백트래킹",
  "수학",
  "기타",
];

export type ProblemDraft = {
  title: string;
  url: string;
  algorithmTypes: string[];
  level: number | null;
};

export const EMPTY_PROBLEM: ProblemDraft = { title: "", url: "", algorithmTypes: [], level: null };

/** 저장할 수 없으면 화면에 보여줄 문구를 돌려줍니다. */
export function checkProblem({ title, url }: ProblemDraft): string | null {
  if (!title.trim()) return "문제 이름을 입력해 주세요.";
  if (!toWebUrl(url)) return "문제 링크는 http:// 또는 https://로 시작해야 해요.";
  return null;
}

type ProblemFieldsProps = { value: ProblemDraft; onChange: (value: ProblemDraft) => void };

/** 개인 문제와 공통 문제가 함께 쓰는 입력칸입니다. */
export function ProblemFields({ value, onChange }: ProblemFieldsProps) {
  const { title, url, algorithmTypes, level } = value;

  function toggleType(type: string) {
    onChange({
      ...value,
      algorithmTypes: algorithmTypes.includes(type)
        ? algorithmTypes.filter((item) => item !== type)
        : [...algorithmTypes, type],
    });
  }

  return (
    <>
      <Field label="문제 이름">
        <Input
          required
          maxLength={100}
          value={title}
          onChange={(event) => onChange({ ...value, title: event.target.value })}
          className="font-normal"
        />
      </Field>
      <Field label="문제 링크">
        <Input
          required
          type="url"
          value={url}
          onChange={(event) => onChange({ ...value, url: event.target.value })}
          placeholder="https://"
          className="font-normal"
        />
      </Field>
      <fieldset>
        <legend className="text-caption font-bold">알고리즘 유형 (선택)</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {ALGORITHM_TYPES.map((type) => (
            <Chip
              key={type}
              checked={algorithmTypes.includes(type)}
              onChange={() => toggleType(type)}
            >
              {type}
            </Chip>
          ))}
        </div>
      </fieldset>
      <LevelPicker value={level} onChange={(next) => onChange({ ...value, level: next })} />
    </>
  );
}
