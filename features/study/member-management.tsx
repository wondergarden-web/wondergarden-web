"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Member } from "@/types/study";

export function MemberManagement({ studyId, members, isAdmin }: { studyId: string; members: Member[]; isAdmin: boolean }) {
  const router = useRouter(); const [busy, setBusy] = useState<string | null>(null);
  async function manage(memberId: string, action: "KICK" | "TRANSFER_ADMIN") {
    if (!confirm(action === "KICK" ? "이 멤버를 내보낼까요?" : "방장을 위임할까요?")) return;
    setBusy(memberId); const response = await fetch(`/api/studies/${studyId}/members/${memberId}/management`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) }); const result = await response.json(); setBusy(null); if (!result.success) return alert(result.error?.message ?? "처리하지 못했어요."); router.refresh();
  }
  return <ul className="grid gap-3">{members.map((member) => <li key={member.githubId} className="flex items-center gap-3 rounded-card border border-outline surface p-4"><div className="min-w-0 flex-1"><p className="font-bold">{member.displayName}</p><p className="text-caption text-muted">{member.role === "ADMIN" ? "방장" : "멤버"}</p></div>{isAdmin && member.role !== "ADMIN" && <><Button variant="secondary" onClick={() => manage(member.githubId, "TRANSFER_ADMIN")} disabled={busy !== null}>방장 위임</Button><Button variant="secondary" onClick={() => manage(member.githubId, "KICK")} disabled={busy !== null}>내보내기</Button></>}</li>)}</ul>;
}
