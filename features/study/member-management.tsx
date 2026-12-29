"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MemberMark } from "@/features/garden/member-mark";
import type { FlowerColor } from "@/features/garden/palette";
import type { Member } from "@/types/study";
import { postJson } from "./post-json";

type MemberManagementProps = {
  studyId: string;
  members: Member[];
  /** members와 같은 순서의 색과 문양 */
  colors: FlowerColor[];
  isAdmin: boolean;
};

export function MemberManagement({ studyId, members, colors, isAdmin }: MemberManagementProps) {
  const router = useRouter();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");

  async function manage({ githubId, displayName }: Member, action: "KICK" | "TRANSFER_ADMIN") {
    const question =
      action === "KICK"
        ? `${displayName} 님을 내보낼까요? 풀이 기록은 유지돼요.`
        : `${displayName} 님에게 방장 권한을 위임할까요? 위임하면 본인은 일반 멤버로 변경돼요.`;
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
        {members.map((member, i) => (
          <li
            key={member.githubId}
            className="flex flex-wrap items-center gap-3 rounded-card border-(length:--outline-width) border-outline surface px-5 py-4"
          >
            <Link
              href={`/study/members/${member.githubId}`}
              className="flex min-w-32 flex-1 items-center gap-3"
            >
              <MemberMark color={colors[i]} size={36} />
              <span className="min-w-0">
                <span className="block font-bold break-words hover:underline">
                  {member.displayName}
                </span>
                <span className="text-caption text-muted">
                  {member.role === "ADMIN" ? "방장" : "멤버"}
                </span>
              </span>
            </Link>
            {isAdmin && member.role !== "ADMIN" && (
              <div className="flex gap-2">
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
