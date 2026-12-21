"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function StudyOnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [dailyProblemCount, setDailyProblemCount] = useState(2);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/studies", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, dailyProblemCount }) });
    const result = await response.json();
    if (!response.ok) return setError(result.error?.message ?? "팀 생성에 실패했습니다.");
    router.push(`/onboarding/repository?studyId=${result.data.id}`);
  }

  return <main className="mx-auto flex min-h-screen max-w-lg items-center px-6"><form onSubmit={submit} className="w-full rounded-3xl bg-white p-8 shadow-sm"><p className="text-sm font-semibold text-emerald-700">TEAM ONBOARDING</p><h1 className="mt-3 text-3xl font-bold">스터디를 만들어보세요</h1><label className="mt-8 block text-sm font-semibold">팀 이름<input required value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded-xl border p-3" /></label><label className="mt-5 block text-sm font-semibold">하루 공통 문제 수<input type="number" min={1} max={10} value={dailyProblemCount} onChange={(event) => setDailyProblemCount(Number(event.target.value))} className="mt-2 w-full rounded-xl border p-3" /></label>{error && <p className="mt-4 text-sm text-red-600">{error}</p>}<button className="mt-8 w-full rounded-xl bg-emerald-700 p-3 font-semibold text-white">다음: Repository 연결</button></form></main>;
}
