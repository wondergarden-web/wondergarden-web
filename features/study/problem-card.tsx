import { MemberMark } from "@/features/garden/member-mark";
import type { FlowerColor } from "@/features/garden/palette";
import { Tag } from "@/components/ui/tag";
import type { Problem } from "@/types/study";
import { ALGORITHM_LABELS } from "./algorithm-type";
import { difficultyLabel } from "./platform";
import { ProblemMenu, type ProblemAction } from "./problem-menu";
import { toWebUrl } from "./url";

export type Solver = { name: string; color: FlowerColor };

type ProblemCardProps = {
  problem: Problem;
  isDone: boolean;
  isSelected: boolean;
  /** 이 문제를 기록한 멤버 */
  solvers: Solver[];
  actions: ProblemAction[];
  onSelect: () => void;
};

export function ProblemCard(props: ProblemCardProps) {
  const { problem, isDone, isSelected, solvers, actions, onSelect } = props;
  const url = toWebUrl(problem.url);
  const difficulty = difficultyLabel(problem);

  return (
    <li
      className={`relative rounded-card border-(length:--outline-width) surface px-5 py-4 transition-shadow ${isSelected ? "problem-pick border-pick shadow-pick" : "border-outline"}`}
    >
      <div className="flex items-start gap-3">
        <h3 className="min-w-0 flex-1 text-heading break-words">
          {/* 카드 전체를 누를 수 있게 버튼 영역을 넓힙니다. */}
          <button
            type="button"
            aria-pressed={isSelected}
            onClick={onSelect}
            className="text-left after:absolute after:inset-0 after:rounded-card"
          >
            {problem.title}
          </button>
        </h3>
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            aria-label={`${problem.title} 문제 페이지 열기`}
            className="relative -m-2.5 grid size-11 shrink-0 place-items-center rounded-full hover:bg-soft"
          >
            <svg width="1.375rem" height="1.375rem" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        )}
        <ProblemMenu title={problem.title} problemId={problem.id} actions={actions} />
      </div>
      <div className="mt-2 flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap gap-2">
          {problem.algorithmTypes.map((type) => (
            <Tag key={type}>{ALGORITHM_LABELS[type]}</Tag>
          ))}
          {difficulty && <Tag>{difficulty}</Tag>}
          <Tag tone={isDone ? "done" : "highlight"}>{isDone ? "기록 완료" : "기록 전"}</Tag>
        </div>
        {solvers.length > 0 && (
          <p title={solversLabel(solvers)} className="flex shrink-0 gap-1">
            <span className="sr-only">{solversLabel(solvers)}</span>
            {solvers.slice(0, 5).map(({ name, color }) => (
              <MemberMark key={name} color={color} />
            ))}
          </p>
        )}
      </div>
    </li>
  );
}

/** 예: "지원, 윤지님이 기록했어요" */
function solversLabel(solvers: Solver[]) {
  return `${solvers.map(({ name }) => name).join(", ")}님이 기록했어요`;
}
