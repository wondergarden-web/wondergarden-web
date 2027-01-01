import { Tag } from "@/components/ui/tag";
import Link from "next/link";
import type { Problem } from "@/types/study";
import { toWebUrl } from "./url";

type ProblemCardProps = {
  problem: Problem;
  isDone: boolean;
  isSelected: boolean;
  /** 이 문제를 기록한 멤버 이름 */
  solvers: string[];
  onSelect: () => void;
};

export function ProblemCard({ problem, isDone, isSelected, solvers, onSelect }: ProblemCardProps) {
  const url = toWebUrl(problem.url);

  return (
    <li
      className={`relative rounded-card border-(length:--outline-width) border-outline surface p-5 transition-shadow ${isSelected ? "shadow-pick" : ""}`}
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
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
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
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {problem.algorithmTypes.map((type) => (
          <Tag key={type}>{type}</Tag>
        ))}
        <Tag tone={isDone ? "done" : "highlight"}>{isDone ? "기록 완료" : "기록 전"}</Tag>
      </div>
      <p className="mt-3 text-caption text-muted">
        {solvers.length > 0
          ? `${solvers.map((name) => `${name}님`).join(", ")}이 기록했어요`
          : "아직 아무도 기록하지 않았어요"}
      </p>
      <Link
        href={`/study/problems/${problem.id}`}
        className="relative z-10 mt-3 inline-block text-caption underline underline-offset-4"
      >
        문제 상세 보기
      </Link>
    </li>
  );
}
