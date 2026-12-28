"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import type { Study } from "@/types/study";

export function StudySettingsForm({ study }: { study: Study }) {
  const router = useRouter();
  const [name, setName] = useState(study.name);
  const [rules, setRules] = useState(study.rules ?? "");
  const [dailyProblemCount, setDailyProblemCount] = useState(String(study.dailyProblemCount));
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setSaving(true); setMessage("");
    const response = await fetch(`/api/studies/${study.id}/settings`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, rules, dailyProblemCount: Number(dailyProblemCount) }) });
    const result = await response.json(); setSaving(false);
    if (!result.success) return setMessage(result.error?.message ?? "저장하지 못했어요.");
    setMessage("저장했어요."); router.refresh();
  }
  async function removeStudy() {
    if (!confirm("스터디와 관련 데이터를 삭제할까요?")) return;
    setSaving(true);
    const response = await fetch(`/api/studies/${study.id}`, { method: "DELETE" });
    if (response.ok) window.location.href = "/";
    else { setSaving(false); setMessage("스터디를 삭제하지 못했어요."); }
  }
  return <section className="mx-auto grid w-full max-w-2xl gap-6 p-6"><div><p className="text-caption text-muted">STUDY SETTINGS</p><h1 className="mt-2 text-title">방 설정</h1></div><form onSubmit={submit} className="grid gap-5 rounded-card border border-outline surface p-6"><label className="font-bold">스터디 이름<Input value={name} onChange={(event) => setName(event.target.value)} className="mt-2 font-normal" /></label><label className="font-bold">하루 공통 문제 수<Input type="number" min={1} value={dailyProblemCount} onChange={(event) => setDailyProblemCount(event.target.value)} className="mt-2 font-normal" /></label><label className="font-bold">스터디 규칙<textarea value={rules} onChange={(event) => setRules(event.target.value)} className="surface mt-2 min-h-32 w-full rounded-control border border-outline p-3 font-normal" /></label>{message && <p role="status" className="text-caption text-muted">{message}</p>}<Button type="submit" disabled={saving}>{saving ? "저장하는 중" : "설정 저장"}</Button><Button type="button" variant="secondary" onClick={removeStudy} disabled={saving}>스터디 삭제</Button></form></section>;
}
