"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
export function LeaveStudyButton({ studyId }: { studyId: string }) { const router = useRouter(); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false); async function leave() { if (!confirm("스터디에서 탈퇴할까요?")) return; setBusy(true); const response = await fetch(`/api/studies/${studyId}/leave`, { method: "POST" }); const result = await response.json(); setBusy(false); if (!result.success) return setMessage(result.error?.message ?? "탈퇴하지 못했어요."); setMessage("스터디에서 탈퇴했어요."); router.push("/"); router.refresh(); } return <div className="mt-6"><Button type="button" variant="secondary" onClick={leave} disabled={busy}>{busy ? "처리하는 중" : "스터디 탈퇴"}</Button>{message && <p role="alert" className="mt-2 text-caption text-danger">{message}</p>}</div>; }
