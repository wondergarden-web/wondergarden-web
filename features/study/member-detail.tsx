"use client";

import { useEffect, useState } from "react";
import type { Member, StudyRecord } from "@/types/study";

type Detail = { member: Member; area: number; records: StudyRecord[] };

export function MemberDetail({ studyId, memberId }: { studyId: string; memberId: string }) {
  const [data, setData] = useState<Detail | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch(`/api/studies/${studyId}/members/${memberId}`).then(async (response) => {
      const body = await response.json();
      if (!response.ok || !body.success) throw new Error(body.error?.message ?? "멤버 정보를 불러오지 못했어요.");
      setData(body.data);
    }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "멤버 정보를 불러오지 못했어요."));
  }, [studyId, memberId]);
  if (error) return <p role="alert" className="text-danger">{error}</p>;
  if (!data) return <p className="text-muted">멤버 정보를 불러오는 중이에요.</p>;
  return <section className="grid gap-6 rounded-card border-(length:--outline-width) border-outline surface p-6">
    <div><p className="text-caption text-muted">스터디 멤버</p><h1 className="mt-2 text-display">{data.member.displayName}</h1><p className="mt-2 text-muted">{data.member.role === "ADMIN" ? "방장" : "멤버"} · 영토 {data.area}</p></div>
    <div><h2 className="text-heading">풀이 기록 {data.records.length}개</h2>{data.records.length === 0 ? <p className="mt-3 text-muted">아직 풀이 기록이 없어요.</p> : <ul className="mt-3 grid gap-3">{data.records.map((record) => <li key={record.id} className="rounded-control border-(length:--outline-width) border-outline p-4"><p className="font-bold">{record.studyLevel}</p><p className="mt-1 text-caption text-muted">{new Date(record.recordedAt).toLocaleString("ko-KR")}</p></li>)}</ul>}</div>
  </section>;
}
