"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/button";
import type { Problem, StudyRecord } from "@/types/study";
import { LikeButton } from "./like-button";
import { toWebUrl } from "./url";

type Props = { studyId: string; problemId: string };

export function ProblemDetail({ studyId, problemId }: Props) {
  const [data, setData] = useState<{ problem: Problem; records: StudyRecord[] } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/studies/${studyId}/problems/${problemId}`)
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok || !body.success) throw new Error(body.error?.message ?? "문제를 불러오지 못했어요.");
        setData(body.data);
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "문제를 불러오지 못했어요."));
  }, [studyId, problemId]);

  if (error) return <p role="alert" className="text-danger">{error}</p>;
  if (!data) return <p className="text-muted">문제를 불러오는 중이에요.</p>;
  const url = toWebUrl(data.problem.url);

  return (
    <section className="grid gap-6 rounded-card border-(length:--outline-width) border-outline surface p-6">
      <div>
        <p className="text-caption text-muted">{data.problem.date} · {data.problem.isCommon ? "공통 문제" : "개인 문제"}</p>
        <h1 className="mt-2 text-display break-words">{data.problem.title}</h1>
      </div>
      <div className="flex flex-wrap gap-2">
        {data.problem.platform && <span className="rounded-full bg-soft px-3 py-1 text-caption">{data.problem.platform}</span>}
        {data.problem.difficulty && <span className="rounded-full bg-soft px-3 py-1 text-caption">난이도 {data.problem.difficulty}</span>}
        {data.problem.algorithmTypes.map((type) => <span key={type} className="rounded-full bg-soft px-3 py-1 text-caption">{type}</span>)}
      </div>
      {url && <a href={url} target="_blank" rel="noreferrer" className={buttonClass("primary", "w-fit")}>문제 페이지 열기</a>}
      <div>
        <h2 className="text-heading">풀이 기록 {data.records.length}개</h2>
        {data.records.length === 0 ? <p className="mt-3 text-muted">아직 기록이 없어요.</p> : (
          <ul className="mt-3 grid gap-3">
            {data.records.map((record) => (
              <li key={record.id} className="rounded-control border-(length:--outline-width) border-outline p-4">
                <p className="font-bold">{record.studyLevel}</p>
                <p className="mt-1 text-caption text-muted">{new Date(record.recordedAt).toLocaleString("ko-KR")}</p>
                <div className="mt-3"><LikeButton studyId={studyId} recordId={record.id} /></div>
                <Link href={`/study/records/${record.id}/edit`} className="mt-3 inline-block underline underline-offset-4">기록 수정</Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
