"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/button";
import type { Problem, StudyRecord } from "@/types/study";
import { levelLabel } from "./study-level";
import { toWebUrl } from "./url";

type RecordSummaryProps = { studyId: string; problem: Problem; record: StudyRecord; isNew: boolean };

const timeFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** 이미 기록한 문제는 같은 문제가 두 번 저장되지 않도록 입력 대신 내 기록을 보여 줍니다. */
export function RecordSummary({ studyId, problem, record, isNew }: RecordSummaryProps) {
  return (
    <div>
      <p role="status" className="text-caption text-muted">
        {isNew ? "기록했어요. 내 꽃이 조금 더 번졌어요." : "이미 기록한 문제예요."}
      </p>
      <h2 className="mt-1 text-heading break-words">{problem.title}</h2>
      <dl className="mt-6 grid gap-5">
        <Row label="이해한 정도">{levelLabel(record.studyLevel)}</Row>
        <Row label="기록한 시간">{timeFormat.format(new Date(record.recordedAt))}</Row>
        {record.solvedDate && <Row label="푼 날">{record.solvedDate}</Row>}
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
      </dl>
      <LikeButton studyId={studyId} recordId={record.id} />
      <Link href="/study" className={buttonClass("primary", "mt-8 block text-center")}>
        내 정원 보러 가기
      </Link>
    </div>
  );
}

function LikeButton({ studyId, recordId }: { studyId: string; recordId: string }) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);
  useEffect(() => { fetch(`/api/studies/${studyId}/records/${recordId}/likes`).then((response) => response.json()).then((result) => { if (result.success) { setLiked(result.data.likedByMe); setCount(result.data.count); } }); }, [studyId, recordId]);
  async function toggle() { const response = await fetch(`/api/studies/${studyId}/records/${recordId}/likes`, { method: liked ? "DELETE" : "POST" }); const result = await response.json(); if (result.success) { setLiked(result.data.likedByMe); setCount(result.data.count); } }
  return <button type="button" onClick={toggle} className="mt-6 text-caption underline underline-offset-4">{liked ? "좋아요 취소" : "좋아요"} · {count}</button>;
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
