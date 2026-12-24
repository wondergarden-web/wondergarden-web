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
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/studies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, dailyProblemCount }),
    });
    const result = await response.json();
    if (!response.ok) return setError(result.error?.message ?? "팀 생성에 실패했습니다.");
    router.push(`/onboarding/repository?studyId=${result.data.id}`);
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
          {error && <p className="mt-4 text-caption text-danger">{error}</p>}
          <Button type="submit" className="mt-8 w-full">
            다음: Repository 연결
          </Button>
        </form>
      </Card>
    </main>
  );
}
