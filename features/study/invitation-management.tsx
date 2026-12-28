"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type Invitation = { code: string; expiresAt: string; status: "PENDING" | "ACCEPTED" | "CANCELLED" };
export function InvitationManagement({ studyId }: { studyId: string }) {
  const [items, setItems] = useState<Invitation[]>([]); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function load() { const response = await fetch(`/api/studies/${studyId}/invitations`); const result = await response.json(); if (result.success) setItems(result.data); }
  useEffect(() => { void load(); }, [studyId]);
  async function create() { setBusy(true); const response = await fetch(`/api/studies/${studyId}/invitations`, { method: "POST" }); const result = await response.json(); setBusy(false); if (!result.success) return setError(result.error.message); setItems((prev) => [result.data, ...prev]); }
  async function action(code: string, type: "cancel" | "reissue") { setBusy(true); const url = `/api/studies/${studyId}/invitations/${code}${type === "reissue" ? "/reissue" : ""}`; const response = await fetch(url, { method: type === "cancel" ? "DELETE" : "POST" }); const result = await response.json(); setBusy(false); if (!result.success) return setError(result.error.message); await load(); }
  async function copy(code: string) { await navigator.clipboard.writeText(`${window.location.origin}/invite/${code}`); setError("초대 링크를 복사했어요."); }
  return <section className="mx-auto grid w-full max-w-3xl gap-6 p-6"><div><p className="text-caption text-muted">INVITATIONS</p><h1 className="mt-2 text-title">초대 링크 관리</h1></div><Button onClick={create} disabled={busy}>{busy ? "처리 중" : "초대 링크 생성"}</Button>{error && <p role="alert" className="text-caption text-danger">{error}</p>}<ul className="grid gap-3">{items.map((item) => <li key={item.code} className="rounded-card border border-outline surface p-4"><p className="font-bold break-all">/invite/{item.code}</p><p className="mt-1 text-caption text-muted">{item.status} · 만료 {new Date(item.expiresAt).toLocaleDateString("ko-KR")}</p>{item.status === "PENDING" && <div className="mt-3 flex gap-2"><Button variant="secondary" onClick={() => action(item.code, "cancel")} disabled={busy}>취소</Button><Button variant="secondary" onClick={() => action(item.code, "reissue")} disabled={busy}>재발급</Button></div>}</li>)}</ul></section>;
}
