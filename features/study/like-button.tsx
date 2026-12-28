"use client";

import { useEffect, useState } from "react";
import type { ApiFailure, ApiSuccess } from "@/lib/api-response";

type Likes = { count: number; likedByMe: boolean };

/** 풀이 기록에 남기는 좋아요. 수를 불러오기 전에는 보이지 않습니다. */
export function LikeButton({ studyId, recordId }: { studyId: string; recordId: string }) {
  const [likes, setLikes] = useState<Likes | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const url = `/api/studies/${studyId}/records/${recordId}/likes`;

  useEffect(() => {
    let isOpen = true;
    void request(url, "GET").then((next) => isOpen && next && setLikes(next));
    return () => {
      isOpen = false;
    };
  }, [url]);

  if (!likes) return null;

  async function toggle() {
    setIsSaving(true);
    const next = await request(url, likes?.likedByMe ? "DELETE" : "POST");
    if (next) setLikes(next);
    setIsSaving(false);
  }

  return (
    <button
      type="button"
      aria-pressed={likes.likedByMe}
      aria-label={`좋아요 ${likes.count}개`}
      disabled={isSaving}
      onClick={toggle}
      className="flex min-h-11 w-fit items-center gap-2 rounded-full border-(length:--outline-width) border-outline surface px-4 font-bold hover:bg-soft aria-pressed:border-pick aria-pressed:bg-soft"
    >
      <svg width="1.25rem" height="1.25rem" viewBox="0 0 24 24" aria-hidden>
        <path
          d="M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11.2-8.5 11.2Z"
          fill={likes.likedByMe ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
      좋아요 {likes.count}
    </button>
  );
}

async function request(url: string, method: "GET" | "POST" | "DELETE"): Promise<Likes | null> {
  try {
    const response = await fetch(url, { method });
    const result = (await response.json()) as ApiSuccess<Likes> | ApiFailure;
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
