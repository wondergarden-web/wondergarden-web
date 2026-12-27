"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, TextArea } from "@/components/ui/field";
import { postJson } from "@/features/study/post-json";
import type { Study } from "@/types/study";
import { loadRepositories } from "./load-repositories";
import { PeriodCalendar } from "./period-calendar";
import { PeriodList } from "./period-list";
import {
  addPeriod,
  createDraft,
  goalLabel,
  isValidRange,
  MEMBER_LIMIT,
  mergePeriod,
  movePeriodEnd,
  RULES_TEMPLATE,
  splitWeekly,
  toStudyRequest,
  type RoomDraft,
} from "./room-draft";

const STEPS = ["방 소개", "목표와 주기", "운영 방법"];

type StepProps = { draft: RoomDraft; onChange: (change: Partial<RoomDraft>) => void };

/** 방장이 스터디를 만드는 화면입니다. 세 단계로 나누어 묻고 마지막에 한 번 저장합니다. */
export function RoomForm({ today }: { today: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(() => createDraft(today));
  const [repositories, setRepositories] = useState<string[] | null>([]);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const isLast = step === STEPS.length - 1;

  useEffect(() => {
    void loadRepositories().then(setRepositories);
  }, []);

  function change(next: Partial<RoomDraft>) {
    setDraft((prev) => ({ ...prev, ...next }));
  }

  function go(next: number) {
    setError("");
    setStep(next);
    // 단계가 바뀌면 화면 읽기 프로그램과 화면 위치를 제목으로 옮깁니다.
    requestAnimationFrame(() => titleRef.current?.focus());
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;
    if (!draft.name.trim()) return setError("스터디 이름을 입력해 주세요.");
    if (!isValidRange(draft.startDate, draft.endDate)) {
      return setError("최종 목표일은 시작날짜부터 1년 안으로 골라 주세요.");
    }
    if (!isLast) return go(step + 1);

    setError("");
    setIsSaving(true);
    const request = toStudyRequest(draft);
    const study = await postJson<Study>("/api/studies", request);
    if (study.error !== null) {
      setIsSaving(false);
      return setError(study.error);
    }
    const { id } = study.data;
    // 지금 서버는 레포를 따로 연결합니다. 실패하면 레포만 다시 고르는 화면으로 보냅니다.
    const connected = await postJson(`/api/studies/${id}/repository`, request.repository);
    router.push(connected.error === null ? "/study" : `/onboarding/repository?studyId=${id}`);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-4 sm:py-8">
      <Card className="sm:p-8">
        <form onSubmit={submit} className="grid gap-8">
          <header className="grid gap-5">
            <ol className="flex flex-wrap items-center gap-x-3 gap-y-2 text-caption">
              {STEPS.map((name, i) => (
                <li
                  key={name}
                  aria-current={i === step ? "step" : undefined}
                  className={`flex items-center gap-2 ${i === step ? "font-bold" : "text-muted"}`}
                >
                  {i > 0 && (
                    <span
                      aria-hidden
                      className={`mr-1 w-8 border-t-3 border-dashed ${i <= step ? "border-done" : "border-outline"}`}
                    />
                  )}
                  <StepMark number={i + 1} isDone={i < step} isCurrent={i === step} />
                  {/* 폰에서는 자리가 좁아 지금 단계의 이름만 보여 줍니다. */}
                  <span className={i === step ? "" : "max-sm:sr-only"}>{name}</span>
                  {i < step && <span className="sr-only">(완료)</span>}
                </li>
              ))}
            </ol>
            <h1
              ref={titleRef}
              tabIndex={-1}
              className="text-heading outline-none sm:text-[1.75rem]"
            >
              {["어떤 스터디인가요?", "언제까지 몇 문제를 풀까요?", "어떻게 운영할까요?"][step]}
            </h1>
          </header>

          {step === 0 && <IntroStep draft={draft} onChange={change} />}
          {step === 1 && <GoalStep draft={draft} onChange={change} />}
          {isLast && <SetupStep draft={draft} onChange={change} repositories={repositories} />}

          {error && (
            <p role="alert" className="text-caption text-danger">
              {error}
            </p>
          )}
          <div className="flex gap-3">
            {step > 0 && (
              <Button variant="secondary" onClick={() => go(step - 1)}>
                이전
              </Button>
            )}
            <Button type="submit" variant="wide" disabled={isSaving} className="flex-1">
              {isSaving ? "만드는 중" : isLast ? "스터디 만들기" : `다음: ${STEPS[step + 1]}`}
            </Button>
          </div>
        </form>
      </Card>
    </main>
  );
}

type StepMarkProps = { number: number; isDone: boolean; isCurrent: boolean };

/** 지난 단계는 체크, 지금 단계는 진한 색, 남은 단계는 연한 색으로 나타냅니다. */
function StepMark({ number, isDone, isCurrent }: StepMarkProps) {
  const color = isDone
    ? "bg-done text-on-done"
    : isCurrent
      ? "bg-primary text-on-primary"
      : "bg-soft";
  return (
    <span className={`grid size-8 shrink-0 place-items-center stamp number-center ${color}`}>
      {isDone ? (
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
          <path
            d="M4 9.5l3.5 3.5L14 5.5"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        number
      )}
    </span>
  );
}

function IntroStep({ draft, onChange }: StepProps) {
  return (
    <div className="grid gap-6">
      <Field label="스터디 이름" hint={`${draft.name.length} / 50자`}>
        <Input
          required
          maxLength={50}
          value={draft.name}
          onChange={(event) => onChange({ name: event.target.value })}
          placeholder="원더가든 스터디"
          className="font-normal"
        />
      </Field>
      <div className="grid gap-2">
        <Field
          label="스터디 규칙"
          hint="{방 이름}과 {목표}에는 정한 값이 자동으로 들어가요. 들어오는 사람이 먼저 읽어요."
        >
          <TextArea
            rows={14}
            value={draft.rules}
            onChange={(event) => onChange({ rules: event.target.value })}
            className="font-normal"
          />
        </Field>
        {draft.rules !== RULES_TEMPLATE && (
          <button
            type="button"
            onClick={() => onChange({ rules: RULES_TEMPLATE })}
            className="min-h-11 w-fit text-caption underline underline-offset-4"
          >
            처음 예시로 되돌리기
          </button>
        )}
      </div>
    </div>
  );
}

function GoalStep({ draft, onChange }: StepProps) {
  const { startDate, endDate, periods, usesCommon } = draft;
  const [selected, setSelected] = useState(0);
  const isValid = isValidRange(startDate, endDate);

  // 기간이 바뀌면 주기를 처음부터 다시 나눕니다.
  function changeRange(range: Partial<Pick<RoomDraft, "startDate" | "endDate">>) {
    const next = { startDate, endDate, ...range };
    setSelected(0);
    onChange(
      isValidRange(next.startDate, next.endDate)
        ? { ...next, periods: splitWeekly(next.startDate, next.endDate) }
        : next,
    );
  }

  function move(index: number, date: string) {
    onChange({ periods: movePeriodEnd(startDate, periods, index, date) });
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="시작날짜">
          <Input
            type="date"
            required
            value={startDate}
            onChange={(event) => changeRange({ startDate: event.target.value })}
            className="font-normal"
          />
        </Field>
        <Field label="최종 목표일">
          <Input
            type="date"
            required
            min={startDate}
            value={endDate}
            onChange={(event) => changeRange({ endDate: event.target.value })}
            className="font-normal"
          />
        </Field>
      </div>
      {isValid ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-control bg-soft px-5 py-3">
            <p>
              <span className="text-heading">{goalLabel(draft)}</span>
              <span className="ml-3 text-caption text-muted">
                {periods.length}주기
                {usesCommon &&
                  `, 공통 ${periods.reduce((sum, period) => sum + period.commonCount, 0)}문제`}
              </span>
            </p>
            <button
              type="button"
              onClick={() => changeRange({})}
              className="min-h-11 text-caption underline underline-offset-4"
            >
              7일씩 다시 나누기
            </button>
          </div>
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="grid gap-4">
              <PeriodCalendar
                key={startDate}
                startDate={startDate}
                periods={periods}
                selected={selected}
                onPick={(date) => move(selected, date)}
              />
              <p className="text-caption text-muted">
                주기를 고른 뒤 달력의 날짜를 누르면 목표일이 바뀌어요.
              </p>
              <Toggle
                checked={usesCommon}
                onChange={(next) => onChange({ usesCommon: next })}
                label="공통 문제 사용"
                hint="방장이 고른 문제를 모두 함께 풀어요."
              />
            </div>
            <PeriodList
              startDate={startDate}
              periods={periods}
              usesCommon={usesCommon}
              selected={selected}
              onSelect={setSelected}
              onMove={move}
              onMerge={(index) => {
                // 마지막 주기는 다음 주기가 없어서 앞 주기와 합칩니다.
                const first = Math.min(index, periods.length - 2);
                setSelected(first);
                onChange({ periods: mergePeriod(periods, first) });
              }}
              onAdd={() => {
                // 새로 생긴 마지막 주기를 골라 그 주기가 있는 쪽을 보여 줍니다.
                setSelected(periods.length);
                onChange({ periods: addPeriod(startDate, periods) });
              }}
              onCount={(index, count) =>
                onChange({
                  periods: periods.map((period, i) =>
                    i === index ? { ...period, ...count } : period,
                  ),
                })
              }
            />
          </div>
        </>
      ) : (
        <p className="text-caption text-danger">
          최종 목표일은 시작날짜부터 1년 안으로 골라 주세요.
        </p>
      )}
    </div>
  );
}

function SetupStep({
  draft,
  onChange,
  repositories,
}: StepProps & { repositories: string[] | null }) {
  return (
    <div className="grid gap-10">
      <Question
        id="max-members"
        title="1. 최대 인원"
        hint={`방장을 포함해 ${MEMBER_LIMIT.min}명부터 ${MEMBER_LIMIT.max}명까지`}
      >
        <span className="w-24">
          <Input
            id="max-members"
            type="number"
            required
            {...MEMBER_LIMIT}
            value={draft.maxMembers || ""}
            onChange={(event) => onChange({ maxMembers: event.target.valueAsNumber || 0 })}
            className="text-center"
          />
        </span>
      </Question>
      <Question
        id="repository"
        title="2. 저장할 GitHub 레포지토리"
        hint={
          repositories
            ? "문제와 풀이 기록이 이 레포에 저장돼요."
            : "레포 목록을 불러오지 못했어요. 새로고침해 주세요."
        }
      >
        <Select
          id="repository"
          required
          value={draft.repository}
          onChange={(event) => onChange({ repository: event.target.value })}
        >
          <option value="">레포를 골라 주세요</option>
          {repositories?.map((fullName) => (
            <option key={fullName}>{fullName}</option>
          ))}
        </Select>
      </Question>
      <div className="grid gap-3">
        <Toggle
          checked={draft.usesRetry}
          onChange={(usesRetry) => onChange({ usesRetry })}
          label={<span className="text-heading">3. 다시 풀기 추천 사용</span>}
          hint="도움을 받았거나 더 풀어볼 문제를 며칠 뒤에 다시 알려 줘요."
        />
        {draft.usesRetry && (
          <label className="flex items-center gap-3">
            <span className="w-24">
              <Input
                type="number"
                required
                min={1}
                max={30}
                aria-label="다시 풀기 간격(일)"
                value={draft.retryAfterDays || ""}
                onChange={(event) => onChange({ retryAfterDays: event.target.valueAsNumber || 0 })}
                className="text-center font-normal"
              />
            </span>
            일 뒤에 다시 풀기
          </label>
        )}
      </div>
    </div>
  );
}

type QuestionProps = { id: string; title: string; hint: string; children: ReactNode };

/** 번호가 붙은 큰 제목과 입력칸. id는 안에 있는 입력칸의 id와 같아야 합니다. */
function Question({ id, title, hint, children }: QuestionProps) {
  return (
    <div className="grid gap-3">
      <label htmlFor={id} className="w-fit text-heading">
        {title}
      </label>
      {children}
      <p className="text-caption text-muted">{hint}</p>
    </div>
  );
}

type ToggleProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  hint: string;
};

function Toggle({ checked, onChange, label, hint }: ToggleProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
      <span>
        <span className="block font-bold">{label}</span>
        <span className="block text-caption text-muted">{hint}</span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-7 shrink-0 accent-primary"
      />
    </label>
  );
}
