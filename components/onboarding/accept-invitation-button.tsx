"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function AcceptInvitationButton({ code }: { code: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  async function accept() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError("");
    try {
      const response = await fetch(`/api/invitations/${encodeURIComponent(code)}`, { method: "POST" });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error?.message ?? "초대 수락에 실패했습니다.");
        return;
      }
      router.push("/study");
      router.refresh();
    } catch {
      setError("초대 수락 중 문제가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <div>
      {error && <p className="mt-4 text-caption text-danger">{error}</p>}
      <Button onClick={accept} className="mt-8" disabled={isSubmitting}>
        {isSubmitting ? "가입 중..." : "초대 수락하고 가입하기"}
      </Button>
    </div>
  );
}
