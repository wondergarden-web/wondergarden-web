"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { ApiFailure, ApiSuccess } from "@/lib/api-response";
import type { Invitation } from "@/types/study";
import { dayLabel, toKstDate } from "./date";
import { postJson } from "./post-json";

const STATUS = { PENDING: "수락 대기", ACCEPTED: "참여 완료", CANCELLED: "취소됨" };

function statusOf({ status, expiresAt }: Invitation) {
  return status === "PENDING" && new Date(expiresAt) < new Date() ? "기한 만료" : STATUS[status];
}

export function InvitationManagement({ studyId }: { studyId: string }) {
  const [items, setItems] = useState<Invitation[]>([]);
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState("");
  const url = `/api/studies/${studyId}/invitations`;

  const load = useCallback(async () => {
    try {
      const result = (await (await fetch(url)).json()) as ApiSuccess<Invitation[]> | ApiFailure;
      if (result.success) setItems(result.data);
      else setMessage(result.error.message);
    } catch {
      setMessage("초대 링크를 불러오지 못했어요. 새로고침해 주세요.");
    }
  }, [url]);

  useEffect(() => {
    void load();
  }, [load]);

  async function send(path: string, method: "POST" | "DELETE") {
    setIsBusy(true);
    const { error } = await postJson(`${url}${path}`, {}, method);
    setMessage(error ?? "");
    await load();
    setIsBusy(false);
  }

  async function copy(code: string) {
    const link = `${window.location.origin}/invite/${code}`;
    try {
      await navigator.clipboard.writeText(link);
      setMessage("초대 링크를 복사했어요.");
    } catch {
      setMessage(`복사하지 못했어요. 아래 주소를 직접 전달해 주세요: ${link}`);
    }
  }

  return (
    <div className="grid gap-5">
      <Button onClick={() => send("", "POST")} disabled={isBusy} className="w-fit">
        초대 링크 만들기
      </Button>
      {message && (
        <p role="status" className="text-caption break-words">
          {message}
        </p>
      )}
      {items.length === 0 && <p className="text-muted">아직 만든 초대 링크가 없어요.</p>}
      <ul className="grid gap-3">
        {items.map((item) => {
          const status = statusOf(item);
          return (
            <li
              key={item.code}
              className="flex flex-wrap items-center gap-3 rounded-card border-(length:--outline-width) border-outline surface px-5 py-4"
            >
              <div className="min-w-40 flex-1">
                <p className="font-bold break-all">{item.code}</p>
                <p className="text-caption text-muted">
                  {status}
                  {status === STATUS.PENDING &&
                    `, ${dayLabel(toKstDate(new Date(item.expiresAt)))}까지`}
                </p>
              </div>
              {status === STATUS.PENDING && (
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => copy(item.code)}>링크 복사</Button>
                  <Button
                    variant="secondary"
                    disabled={isBusy}
                    onClick={() => send(`/${item.code}/reissue`, "POST")}
                  >
                    새로 만들기
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={isBusy}
                    onClick={() => send(`/${item.code}`, "DELETE")}
                  >
                    취소
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
