"use client";

import { useEffect, useState } from "react";

type NotificationItem = { id: string; title: string; message: string; isRead: boolean; createdAt: string };

export function Notifications({ studyId }: { studyId: string }) {
  const [items, setItems] = useState<NotificationItem[]>([]);
  useEffect(() => { fetch(`/api/studies/${studyId}/notifications`).then((response) => response.json()).then((result) => { if (result.success) setItems(result.data); }); }, [studyId]);
  async function markRead(id: string) { await fetch(`/api/studies/${studyId}/notifications/${id}/read`, { method: "POST" }); setItems((current) => current.map((item) => item.id === id ? { ...item, isRead: true } : item)); }
  return <section className="mx-auto w-full max-w-2xl p-6"><h1 className="text-title">알림</h1><ul className="mt-6 grid gap-3">{items.length === 0 ? <li className="rounded-card surface p-6 text-muted">새로운 알림이 없어요.</li> : items.map((item) => <li key={item.id} className={`rounded-card surface p-4 ${item.isRead ? "opacity-60" : ""}`} onClick={() => !item.isRead && markRead(item.id)}><p className="font-bold">{item.title}</p><p className="mt-1 text-caption text-muted">{item.message}</p><time className="mt-2 block text-caption text-muted">{new Date(item.createdAt).toLocaleString("ko-KR")}</time></li>)}</ul></section>;
}
