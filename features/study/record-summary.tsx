"use client";

import { useState } from "react";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import type { Problem, StudyRecord } from "@/types/study";
import { dayLabel, solvedOn } from "./date";
import type { RecordSettings } from "./grove";
import { GroveView } from "./grove-view";
import { LikeButton } from "./like-button";
import { LevelMark } from "./level-mark";
import { levelLabel } from "./study-level";
import { toWebUrl } from "./url";

type RecordSummaryProps = {
  studyId: string;
  problem: Problem;
  record: StudyRecord;
  settings: RecordSettings;
  /** 방금 남긴 기록이면 숲이 자라는 모습을 보여 줍니다. */
  isNew: boolean;
};

/** 이미 기록한 문제는 같은 문제가 두 번 저장되지 않도록 입력 대신 내 기록을 보여 줍니다. */
export function RecordSummary({ studyId, problem, record, settings, isNew }: RecordSummaryProps) {
  // 저장 뒤 화면이 새로고침돼도 문제 수와 숲이 두 번 늘지 않게 처음 값을 씁니다.
  const [solvedCount] = useState(settings.solvedCount + 1);
  const [map] = useState(settings.map);
  const isThisMonth = solvedOn(record).slice(0, 7) === settings.today.slice(0, 7);
  return (
    <div className="@container">
      <div
        className={isNew ? "grid gap-x-8 gap-y-4 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]" : ""}
      >
        {isNew && (
          <>
            <GroveView
              map={map}
              isGrown
              tag="숲이 자랐어요"
              count={isThisMonth ? { from: solvedCount - 1, to: solvedCount } : undefined}
              text={
                isThisMonth ? `이번 달 ${solvedCount}문제를 풀었어요` : "기록했어요. 숲이 자랐어요"
              }
              className="aspect-[784/508]"
            />
          </>
        )}
        {/* 넓은 화면에서는 버튼을 그림 아래 끝에 맞춥니다. */}
        <div className="flex flex-col @3xl:col-start-2 @3xl:row-start-1">
          {!isNew && <p className="text-muted">이미 기록한 문제예요.</p>}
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
          <div className="mt-6">
            <LikeButton studyId={studyId} recordId={record.id} />
          </div>
          <div className="mt-auto pt-8">
            <Link href="/study" className={buttonClass("wide", "block text-center")}>
              우리 지도 보러 가기
            </Link>
          </div>
        </div>
      </div>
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
