"use client";

import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import type { Invitation } from "@/types/study";

type InvitationPanelProps = { studyId: string; preview?: boolean };

export function InvitationPanel({ studyId, preview = false }: InvitationPanelProps) {
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [origin, setOrigin] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const link = useMemo(
    () => (invitation ? `${origin}/invite/${encodeURIComponent(invitation.code)}` : ""),
    [invitation, origin],
  );
  const isExpired = invitation ? new Date(invitation.expiresAt).getTime() <= now : false;

  async function create() {
    setBusy(true);
    setMessage("");
    try {
      const next = preview
        ? ({
            code: "WG-PREVIEW",
            studyId,
            createdBy: "preview",
            expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
            status: "PENDING",
          } satisfies Invitation)
        : await apiRequest<Invitation>(`/api/studies/${studyId}/invitations`, { method: "POST" });
      setInvitation(next);
      setNow(Date.now());
      setMessage("초대 링크를 만들었어요.");
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "초대 링크를 만들지 못했어요.");
    } finally {
      setBusy(false);
    }
  }

  async function reissue() {
    if (!invitation) return;
    setBusy(true);
    setMessage("");
    try {
      const next = preview
        ? ({ ...invitation, expiresAt: new Date(Date.now() + 7 * 86400000).toISOString() } satisfies Invitation)
        : await apiRequest<Invitation>(
            `/api/studies/${studyId}/invitations/${encodeURIComponent(invitation.code)}/reissue`,
            { method: "POST" },
          );
      setInvitation(next);
      setNow(Date.now());
      setMessage("새 초대 링크를 발급했어요.");
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "초대 링크를 다시 발급하지 못했어요.");
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setMessage("초대 링크를 복사했어요.");
    } catch {
      setMessage("링크를 복사하지 못했어요. 링크를 직접 선택해 복사해 주세요.");
    }
  }

  return (
    <section className="grid gap-6 rounded-card border-(length:--outline-width) border-outline surface p-6 sm:p-8">
      <div>
        <p className="text-caption text-muted">팀원 관리</p>
        <h1 className="mt-2 text-title">팀원 초대</h1>
        <p className="mt-3 text-caption text-muted">링크를 받은 사람은 만료 전까지 여러 명이 참여할 수 있어요.</p>
      </div>

      {!invitation ? (
        <Button onClick={create} disabled={busy} className="w-fit">
          {busy ? "만드는 중" : "초대 링크 만들기"}
        </Button>
      ) : (
        <div className="grid gap-4">
          <div className="grid gap-2">
            <label htmlFor="invitation-link" className="text-caption font-bold">초대 링크</label>
            <input id="invitation-link" readOnly value={link} className="surface min-w-0 rounded-control border-(length:--outline-width) border-outline p-3 text-body" />
          </div>
          <p className={`text-caption ${isExpired ? "text-danger" : "text-muted"}`} role="status">
            {isExpired ? "초대 링크가 만료됐어요." : `만료일: ${new Date(invitation.expiresAt).toLocaleDateString("ko-KR")}`}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={copyLink} disabled={!origin}>링크 복사</Button>
            <Button variant="secondary" onClick={reissue} disabled={busy}>
              {busy ? "발급 중" : "새 링크 발급"}
            </Button>
          </div>
        </div>
      )}

      {message && <p role="status" className="text-caption text-muted">{message}</p>}
      {preview && <p className="text-small text-muted">미리보기에서는 실제 초대가 생성되지 않아요.</p>}
    </section>
  );
}
