"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, buttonClass } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { PagedList } from "./paged-list";
import { MonthCalendar } from "./month-calendar";
import type { MonthCalendar as Calendar, RetryGroup, RetryItem } from "./my-progress";
import { RecordForm } from "./record-form";
import { levelLabel } from "./study-level";
import { toWebUrl } from "./url";

const SECTIONS: { title: string; groups: RetryGroup[] }[] = [
  { title: "밀린 문제", groups: ["late"] },
  { title: "오늘·예정", groups: ["today", "upcoming"] },
  { title: "골라서 다시 풀기", groups: ["anytime"] },
];

type RetryProblemsProps = { studyId: string; calendar: Calendar; retries: RetryItem[] };

export function RetryProblems({ studyId, calendar, retries }: RetryProblemsProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<RetryItem | null>(null);
  const [doneIds, setDoneIds] = useState<string[]>([]);
  // 저장 직후 서버 데이터가 아직 갱신되지 않았어도 방금 푼 문제는 목록에서 뺍니다.
  const items = retries.filter((item) => !doneIds.includes(item.problem.id));
  const dueCount = items.filter(({ group }) => group === "late" || group === "today").length;

  return (
    <div className="workspace">
      <div className="workspace-side">
        <h1 className="text-title">
          {dueCount > 0 ? (
            <>
              다시 피울 문제가
              <br />
              <b>{dueCount}개</b> 있어요
            </>
          ) : (
            <>
              오늘 다시 풀 문제는
              <br />
              <b>없어요</b>
            </>
          )}
        </h1>
        <p className="mt-4 text-muted">
          도움을 받았거나 더 풀어볼 문제는
          <br />
          3일 뒤 여기에 올라와요.
        </p>
        <section className="calendar-sheet mt-8 max-w-md">
          <h2 className="mb-2 text-heading">{calendar.month}월 인증</h2>
          <MonthCalendar calendar={calendar} />
        </section>
      </div>

      <div className="grid gap-6">
        {items.length === 0 && (
          <div className="grid justify-items-center gap-4 rounded-card surface p-8 text-center text-muted">
            <p>아직 다시 풀 문제가 없어요. 문제를 기록하면 여기에 모여요.</p>
            <Link href="/study/problems/today" className={buttonClass("primary")}>
              오늘 문제 기록하러 가기
            </Link>
          </div>
        )}
        {SECTIONS.map(({ title, groups }) => {
          const rows = items.filter((item) => groups.includes(item.group));
          if (rows.length === 0) return null;
          return (
            <PagedList key={title} title={title}>
              {rows.map((item) => (
                <RetryRow key={item.problem.id} item={item} onStart={() => setSelected(item)} />
              ))}
            </PagedList>
          );
        })}
      </div>

      {selected && (
        <RetryDialog
          studyId={studyId}
          item={selected}
          onClose={() => setSelected(null)}
          onSaved={() => {
            setDoneIds((prev) => [...prev, selected.problem.id]);
            setSelected(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function RetryRow({ item, onStart }: { item: RetryItem; onStart: () => void }) {
  const { problem, studyLevel, group } = item;
  const isDue = group === "late" || group === "today";

  return (
    <li
      className={`flex items-center gap-x-4 gap-y-3 rounded-card border-(length:--outline-width) border-outline surface px-5 py-3 max-sm:flex-wrap ${group === "late" ? "shadow-pick" : ""}`}
    >
      <div className="min-w-48 flex-1 sm:min-w-0">
        <h3 className="font-bold break-words sm:truncate" title={problem.title}>
          {problem.title}
        </h3>
        <p className="mt-0.5 text-caption text-muted sm:truncate">{levelLabel(studyLevel)}</p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 max-sm:shrink">
        <span className="contents sm:max-lg:hidden">
          {problem.algorithmTypes.map((type) => (
            <Tag key={type}>{type}</Tag>
          ))}
        </span>
        {group !== "anytime" && (
          <Tag tone={group === "late" ? "highlight" : "neutral"}>{dueLabel(item)}</Tag>
        )}
        <Button variant={isDue ? "primary" : "secondary"} onClick={onStart} className="ml-1">
          {group === "upcoming" ? "미리 풀기" : "다시 풀기"}
        </Button>
      </div>
    </li>
  );
}

function dueLabel({ group, daysLeft, dueDate }: RetryItem) {
  if (group === "late") return `${-daysLeft}일 지남`;
  if (group === "today") return "오늘";
  return `${Number(dueDate.slice(5, 7))}월 ${Number(dueDate.slice(8))}일`;
}

type RetryDialogProps = {
  studyId: string;
  item: RetryItem;
  onClose: () => void;
  onSaved: () => void;
};

function RetryDialog({ studyId, item, onClose, onSaved }: RetryDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const url = toWebUrl(item.problem.url);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={`${item.problem.title} 다시 풀기`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(44rem,calc(100vw-2rem))] rounded-card border-(length:--outline-width) border-outline surface p-6 backdrop:bg-black/50 sm:p-8"
    >
      <div className="mb-5 flex justify-between gap-3">
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-11 items-center font-bold underline underline-offset-4"
          >
            문제 페이지 열기
          </a>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 rounded-button px-3 font-bold hover:bg-soft"
        >
          닫기
        </button>
      </div>
      <RecordForm studyId={studyId} problem={item.problem} isRetry onSaved={onSaved} />
    </dialog>
  );
}
