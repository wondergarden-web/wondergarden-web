"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { postJson } from "@/features/study/post-json";

export function AcceptInvitationButton({ code, label }: { code: string; label: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function accept() {
    setIsSaving(true);
    const result = await postJson(`/api/invitations/${encodeURIComponent(code)}`, {});
    if (result.error === null) return router.push("/study");
    setIsSaving(false);
    setError(result.error);
  }

  return (
    <div>
      {error && (
        <p role="alert" className="mb-3 text-caption text-danger">
          {error}
        </p>
      )}
      <Button variant="wide" onClick={accept} disabled={isSaving} className="w-full">
        {isSaving ? "들어가는 중" : label}
      </Button>
    </div>
  );
}
