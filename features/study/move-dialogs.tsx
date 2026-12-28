import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import type { Problem } from "@/types/study";
import { ALGORITHM_LABELS } from "./algorithm-type";
import { weekdayOf } from "./date";
import { DayButton } from "./day-strip";
import { PageTurner } from "./paged-list";

const PAGE = 4;

type SwapDialogProps = {
  problem: Problem;
  /** 바꿀 수 있는 다른 날의 문제 */
  candidates: Problem[];
  onPick: (other: Problem) => void;
  onClose: () => void;
};

/** 오늘 문제를 다른 날 문제와 맞바꿉니다. 유형이 비슷한 문제부터 보여 줍니다. */
export function SwapDialog({ problem, candidates, onPick, onClose }: SwapDialogProps) {
  const isAlike = (item: Problem) =>
    item.algorithmTypes.some((type) => problem.algorithmTypes.includes(type));
  const sorted = [...candidates].sort((a, b) => Number(isAlike(b)) - Number(isAlike(a)));
  const [picked, setPicked] = useState(sorted[0]);
  const [page, setPage] = useState(0);
  const count = Math.ceil(sorted.length / PAGE);

  return (
    <MoveDialog
      title={`${problem.title} 대신 풀 문제`}
      note={`고른 문제가 이날로 오고, ${problem.title}${topic(problem.title)} 그날로 가요.`}
      action={picked && "이 문제로 바꾸기"}
      onSubmit={() => onPick(picked)}
      onClose={onClose}
    >
      {sorted.length === 0 ? (
        <p className="py-6 text-center text-muted">바꿀 수 있는 문제가 없어요.</p>
      ) : (
        <>
          <PageHead title="비슷한 유형 먼저" page={page} count={count} onTurn={setPage} />
          <ul className="grid gap-2.5">
            {sorted.slice(page * PAGE, (page + 1) * PAGE).map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={item.id === picked.id}
                  onClick={() => setPicked(item)}
                  className="flex min-h-14 w-full items-center gap-2 rounded-control border-(length:--outline-width) border-outline surface px-4 text-left hover:bg-soft aria-pressed:border-pick aria-pressed:bg-soft"
                >
                  <span className="min-w-0 flex-1 truncate font-bold">{item.title}</span>
                  {item.algorithmTypes.slice(0, 1).map((type) => (
                    <Tag key={type}>{ALGORITHM_LABELS[type]}</Tag>
                  ))}
                  <Tag>
                    {Number(item.date.slice(8))}일 {weekdayOf(item.date)}
                  </Tag>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </MoveDialog>
  );
}

type DateDialogProps = {
  problem: Problem;
  /** 옮길 수 있는 날 */
  dates: string[];
  note?: string;
  totalOf: (date: string) => number;
  onPick: (date: string) => void;
  onClose: () => void;
};

/** 문제를 풀 날을 고릅니다. */
export function DateDialog({
  problem,
  dates,
  note = "이번 주기 안에서만 옮길 수 있어요.",
  totalOf,
  onPick,
  onClose,
}: DateDialogProps) {
  const [picked, setPicked] = useState(dates[0]);
  const [page, setPage] = useState(0);
  const count = Math.ceil(dates.length / PAGE);

  return (
    <MoveDialog
      title={`${problem.title}${object(problem.title)} 언제 풀까요?`}
      note={note}
      action={picked && `${weekdayOf(picked)}요일로 옮기기`}
      onSubmit={() => onPick(picked)}
      onClose={onClose}
    >
      {dates.length === 0 ? (
        <p className="py-6 text-center text-muted">이번 주기에 남은 날이 없어요.</p>
      ) : (
        <>
          <PageHead title="남은 날" page={page} count={count} onTurn={setPage} />
          <ul className="grid grid-cols-4 gap-2.5">
            {dates.slice(page * PAGE, (page + 1) * PAGE).map((date) => (
              <li key={date}>
                <DayButton
                  date={date}
                  isToday={false}
                  isSelected={date === picked}
                  total={totalOf(date) + (date === picked ? 1 : 0)}
                  onClick={() => setPicked(date)}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </MoveDialog>
  );
}

type PageHeadProps = { title: string; page: number; count: number; onTurn: (page: number) => void };

function PageHead({ title, page, count, onTurn }: PageHeadProps) {
  return (
    <div className="mb-2 flex min-h-10 items-center justify-between gap-3">
      <h3 className="font-bold">{title}</h3>
      {count > 1 && <PageTurner label={title} page={page} count={count} onTurn={onTurn} />}
    </div>
  );
}

type MoveDialogProps = {
  title: string;
  note: string;
  /** 저장 버튼 이름. 고를 것이 없으면 버튼을 두지 않습니다. */
  action?: string;
  onSubmit: () => void;
  onClose: () => void;
  children: ReactNode;
};

function MoveDialog({ title, note, action, onSubmit, onClose, children }: MoveDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(38rem,calc(100vw-2rem))] rounded-card border-(length:--outline-width) border-outline surface p-6 backdrop:bg-black/40 sm:p-8"
    >
      <h2 className="text-heading break-words">{title}</h2>
      <p className="mt-1 mb-4 text-muted">{note}</p>
      {children}
      <div className="mt-6 grid grid-cols-[1fr_2fr] gap-3">
        <Button variant="secondary" onClick={onClose} className={action ? "" : "col-span-2"}>
          취소
        </Button>
        {action && (
          <Button variant="wide" onClick={onSubmit}>
            {action}
          </Button>
        )}
      </div>
    </dialog>
  );
}

/** 마지막 글자에 받침이 있는지. 한글이 아니면 없는 것으로 봅니다. */
function hasFinal(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code < 11172 && code % 28 > 0;
}

export function object(word: string) {
  return hasFinal(word) ? "을" : "를";
}

function topic(word: string) {
  return hasFinal(word) ? "은" : "는";
}
