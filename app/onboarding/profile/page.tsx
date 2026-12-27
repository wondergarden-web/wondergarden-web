"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Input } from "@/components/ui/field";

export default function ProfileOnboardingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/onboarding/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ displayName }) });
    const result = await response.json();
    if (!response.ok) return setError(result.error?.message ?? "표시 이름 저장에 실패했습니다.");
    const next = searchParams.get("next");
    if (next?.startsWith("/invite/")) router.push(next as `/invite/${string}`);
    else router.push("/onboarding/study");
  }

  return <main className="mx-auto flex min-h-(--page-height) max-w-lg items-center px-6"><Card className="w-full p-8"><form onSubmit={submit}><Eyebrow>WELCOME TO WONDERGARDEN</Eyebrow><h1 className="mt-3 text-title">어떻게 불러드릴까요?</h1><p className="mt-3 text-muted">GitHub 이메일은 사용하지 않고, 스터디에서 사용할 이름만 정해요.</p><label className="mt-8 block text-caption font-semibold">표시 이름<Input required minLength={2} maxLength={20} value={displayName} onChange={(event) => setDisplayName(event.target.value)} className="mt-2" placeholder="예: 지원" /></label>{error && <p className="mt-4 text-caption text-danger">{error}</p>}<Button type="submit" className="mt-8 w-full">다음</Button></form></Card></main>;
}
