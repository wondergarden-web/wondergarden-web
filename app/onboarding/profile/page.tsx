"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

export default function ProfileOnboardingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/onboarding/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName }),
    });
    const result = await response.json();
    if (!response.ok) return setError(result.error?.message ?? "이름을 저장하지 못했어요.");
    const next = searchParams.get("next");
    if (next?.startsWith("/invite/")) router.push(next as `/invite/${string}`);
    else router.push("/onboarding/study");
  }

  return (
    <AuthCard title="어떻게 불러드릴까요?" note="스터디 멤버에게 표시되는 이름이에요.">
      <form onSubmit={submit} className="mt-7 grid gap-6">
        <Field label="이름 (2~20자)">
          <Input
            required
            minLength={2}
            maxLength={20}
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder="예: 서연"
            className="font-normal"
          />
        </Field>
        {error && (
          <p role="alert" className="text-caption text-danger">
            {error}
          </p>
        )}
        <Button type="submit" variant="wide">
          다음
        </Button>
      </form>
    </AuthCard>
  );
}
