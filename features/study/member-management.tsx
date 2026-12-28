"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { Member } from "@/types/study";
import { postJson } from "./post-json";

type MemberManagementProps = { studyId: string; members: Member[]; isAdmin: boolean };

export function MemberManagement({ studyId, members, isAdmin }: MemberManagementProps) {
  const router = useRouter();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");

  async function manage({ githubId, displayName }: Member, action: "KICK" | "TRANSFER_ADMIN") {
    const question =
      action === "KICK"
        ? `${displayName} 님을 내보낼까요? 풀이 기록은 남아요.`
        : `${displayName} 님에게 방장을 넘길까요? 나는 일반 멤버가 돼요.`;
    if (!confirm(question)) return;
    setIsBusy(true);
    const result = await postJson(
      `/api/studies/${studyId}/members/${githubId}/management`,
      { action },
      "PATCH",
    );
    setIsBusy(false);
    setError(result.error ?? "");
    router.refresh();
  }

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 text-danger">
          {error}
        </p>
      )}
      <ul className="grid gap-3">
        {members.map((member) => (
          <li
            key={member.githubId}
            className="flex flex-wrap items-center gap-3 rounded-card border-(length:--outline-width) border-outline surface px-5 py-4"
          >
            <Link href={`/study/members/${member.githubId}`} className="min-w-32 flex-1">
              <span className="block font-bold break-words hover:underline">
                {member.displayName}
              </span>
              <span className="text-caption text-muted">
                {member.role === "ADMIN" ? "방장" : "멤버"}
              </span>
            </Link>
            {isAdmin && member.role !== "ADMIN" && (
              <div className="flex flex-wrap gap-2 whitespace-nowrap">
                <Button
                  variant="secondary"
                  disabled={isBusy}
                  onClick={() => manage(member, "TRANSFER_ADMIN")}
                >
                  방장 위임
                </Button>
                <Button
                  variant="secondary"
                  disabled={isBusy}
                  onClick={() => manage(member, "KICK")}
                >
                  내보내기
                </Button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
