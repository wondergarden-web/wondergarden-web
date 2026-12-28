"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Input } from "@/components/ui/field";

export default function StudyOnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [dailyProblemCount, setDailyProblemCount] = useState(2);
  const [rules, setRules] = useState("");
  const [startDate, setStartDate] = useState("");
  const [finalGoalDate, setFinalGoalDate] = useState("");
  const [milestoneEndDate, setMilestoneEndDate] = useState("");
  const [milestoneProblemCount, setMilestoneProblemCount] = useState(0);
  const [milestoneCommonProblemCount, setMilestoneCommonProblemCount] = useState(0);
  const [maxMembers, setMaxMembers] = useState(0);
  const [retryIntervalDays, setRetryIntervalDays] = useState(3);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/studies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, dailyProblemCount, weeklyProblemCount: dailyProblemCount * 7, rules, startDate: startDate || undefined, finalGoalDate: finalGoalDate || undefined, milestones: milestoneEndDate ? [{ endDate: milestoneEndDate, problemCount: milestoneProblemCount, commonProblemCount: milestoneCommonProblemCount }] : undefined, maxMembers: maxMembers || undefined, retryIntervalDays }),
    });
    const result = await response.json();
    if (!response.ok) return setError(result.error?.message ?? "팀 생성에 실패했습니다.");
    router.push(`/study?studyId=${result.data.id}`);
  }

  return (
    <main className="mx-auto flex min-h-(--page-height) max-w-lg items-center px-6">
      <Card className="w-full p-8">
        <form onSubmit={submit}>
          <Eyebrow>TEAM ONBOARDING</Eyebrow>
          <h1 className="mt-3 text-title">스터디를 만들어보세요</h1>
          <label className="mt-8 block text-caption font-semibold">
            팀 이름
            <Input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2"
            />
          </label>
          <label className="mt-5 block text-caption font-semibold">
            하루 공통 문제 수
            <Input
              type="number"
              min={1}
              max={10}
              value={dailyProblemCount}
              onChange={(event) => setDailyProblemCount(Number(event.target.value))}
              className="mt-2"
            />
          </label>
          <label className="mt-5 block text-caption font-semibold">스터디 규칙<textarea value={rules} onChange={(event) => setRules(event.target.value)} className="surface mt-2 min-h-24 w-full rounded-control border border-outline p-3" /></label>
          <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-caption font-semibold">시작 날짜<Input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="mt-2" /></label><label className="text-caption font-semibold">최종 목표일<Input type="date" value={finalGoalDate} onChange={(event) => setFinalGoalDate(event.target.value)} className="mt-2" /></label></div>
          <fieldset className="mt-5 grid gap-4"><legend className="text-caption font-semibold">소목표 구간</legend><label className="text-caption">마지막 날<Input type="date" value={milestoneEndDate} onChange={(event) => setMilestoneEndDate(event.target.value)} className="mt-2" /></label><div className="grid gap-4 sm:grid-cols-2"><label className="text-caption">문제 개수<Input type="number" min={0} value={milestoneProblemCount} onChange={(event) => setMilestoneProblemCount(Number(event.target.value))} className="mt-2" /></label><label className="text-caption">공통 문제 개수<Input type="number" min={0} value={milestoneCommonProblemCount} onChange={(event) => setMilestoneCommonProblemCount(Number(event.target.value))} className="mt-2" /></label></div></fieldset>
          <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-caption font-semibold">최대 인원<Input type="number" min={0} value={maxMembers} onChange={(event) => setMaxMembers(Number(event.target.value))} className="mt-2" /></label><label className="text-caption font-semibold">다시 풀기 간격(일)<Input type="number" min={1} value={retryIntervalDays} onChange={(event) => setRetryIntervalDays(Number(event.target.value))} className="mt-2" /></label></div>
          {error && <p className="mt-4 text-caption text-danger">{error}</p>}
          <Button type="submit" className="mt-8 w-full">
            스터디 시작하기
          </Button>
        </form>
      </Card>
    </main>
  );
}
