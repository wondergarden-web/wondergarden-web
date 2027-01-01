import { Chip } from "@/components/ui/chip";
import { Field, Input } from "@/components/ui/field";
import type { AlgorithmType } from "@/types/study";
import { ALGORITHM_LABELS } from "./algorithm-type";
import { DifficultyPicker } from "./difficulty-picker";
import { platformOf } from "./platform";
import { normalizeUrl, toWebUrl } from "./url";

const ALGORITHM_TYPES = Object.entries(ALGORITHM_LABELS) as [AlgorithmType, string][];

export type ProblemDraft = {
  title: string;
  url: string;
  algorithmTypes: AlgorithmType[];
  /** 1~5단계. 고르지 않아도 됩니다. */
  level?: number;
};

export const EMPTY_PROBLEM: ProblemDraft = {
  title: "",
  url: "",
  algorithmTypes: [],
};

/** 저장할 수 없으면 화면에 보여줄 문구를 돌려줍니다. */
export function checkProblem({ title, url }: ProblemDraft): string | null {
  if (!title.trim()) return "문제 이름을 입력해 주세요.";
  if (!toWebUrl(url)) return "문제 링크는 http:// 또는 https://로 시작해야 해요.";
  return null;
}

/** 서버에 보낼 값. 문제 사이트는 링크로 알아냅니다. */
export function toProblemRequest({ title, url, ...draft }: ProblemDraft) {
  const link = normalizeUrl(url);
  return { ...draft, title: title.trim(), url: link, platform: platformOf(link) ?? undefined };
}

type ProblemFieldsProps = { value: ProblemDraft; onChange: (value: ProblemDraft) => void };

/** 개인 문제와 공통 문제가 함께 쓰는 입력칸입니다. */
export function ProblemFields({ value, onChange }: ProblemFieldsProps) {
  const { title, url, algorithmTypes, level } = value;

  function toggleType(type: AlgorithmType) {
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
          {ALGORITHM_TYPES.map(([type, label]) => (
            <Chip
              key={type}
              checked={algorithmTypes.includes(type)}
              onChange={() => toggleType(type)}
            >
              {label}
            </Chip>
          ))}
        </div>
      </fieldset>
      <DifficultyPicker level={level} onChange={(next) => onChange({ ...value, level: next })} />
    </>
  );
}
