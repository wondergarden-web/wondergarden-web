"use client";

import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import type { Problem, StudyRecord } from "@/types/study";
import { dayLabel, solvedOn } from "./date";
import { growthOf, type RecordSettings } from "./grove";
import { GroveView } from "./grove-view";
import { LevelMark } from "./level-mark";
import { levelLabel } from "./study-level";
import { toWebUrl } from "./url";

type RecordSummaryProps = {
  problem: Problem;
  record: StudyRecord;
  settings: RecordSettings;
  /** 방금 남긴 기록이면 덤불이 자라는 모습을 보여 줍니다. */
  isNew: boolean;
};

/** 이미 기록한 문제는 같은 문제가 두 번 저장되지 않도록 입력 대신 내 기록을 보여 줍니다. */
export function RecordSummary({ problem, record, settings, isNew }: RecordSummaryProps) {
  const growth = growthOf(problem, record.studyLevel, record.isRetry);
  return (
    <div>
      {isNew && <GroveView color={settings.color} hasNew isGrown />}
      <p role="status" className={isNew ? "mt-4 mb-6 text-center text-heading" : "text-muted"}>
        {isNew ? `덤불 ${growth}개가 자랐어요` : "이미 기록한 문제예요."}
      </p>
      <h2 className="mt-1 text-heading break-words">{problem.title}</h2>
      <dl className="mt-6 grid gap-5">
        <Row label="이해한 정도">
          <span className="flex items-center gap-2">
            <LevelMark level={record.studyLevel} size={22} />
            {levelLabel(record.studyLevel)}
          </span>
        </Row>
        <Row label="푼 날">{dayLabel(solvedOn(record))}</Row>
        {record.codePath && (
          <Row label="풀이 코드">
            <LinkOrText value={record.codePath} />
          </Row>
        )}
        {record.solutionUrl && (
          <Row label="정리 글">
            <LinkOrText value={record.solutionUrl} />
          </Row>
        )}
        {record.proofMemo && (
          <Row label="증명 자료">
            <TextWithLinks value={record.proofMemo} />
          </Row>
        )}
      </dl>
      <Link href="/study" className={buttonClass("wide", "mt-8 block text-center")}>
        우리 지도 보러 가기
      </Link>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-caption text-muted">{label}</dt>
      <dd className="mt-1 font-bold [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

function LinkOrText({ value }: { value: string }) {
  const url = toWebUrl(value);
  if (!url) return value;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="underline underline-offset-4">
      {value}
    </a>
  );
}

/** 자유롭게 적은 글에서 웹 주소만 링크로 바꿉니다. */
function TextWithLinks({ value }: { value: string }) {
  return (
    <span className="whitespace-pre-wrap">
      {value.split(/(https?:\/\/\S+)/i).map((part, i) => (
        <LinkOrText key={i} value={part} />
      ))}
    </span>
  );
}
