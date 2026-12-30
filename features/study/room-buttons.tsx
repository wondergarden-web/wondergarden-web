"use client";

import { useRef } from "react";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import type { RoomInfo } from "./room-info";

const ROOM_BUTTON =
  "card flex min-h-12 flex-1 items-center justify-center rounded-control surface px-3 text-center font-bold whitespace-nowrap hover:bg-soft";

type RoomButtonsProps = { room: RoomInfo; isAdmin: boolean; className?: string };

/** 메인 화면에서 규칙과 방 설정을 바로 봅니다. 규칙은 화면을 옮기지 않고 창으로 열립니다. */
export function RoomButtons({ room, isAdmin, className = "" }: RoomButtonsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <div className={`flex gap-3 ${className}`}>
      <button type="button" onClick={() => dialogRef.current?.showModal()} className={ROOM_BUTTON}>
        스터디 규칙
      </button>
      {isAdmin && (
        <Link href="/study/settings" className={ROOM_BUTTON}>
          방 설정
        </Link>
      )}
      <dialog
        ref={dialogRef}
        aria-labelledby="room-rules-title"
        // 창 바깥(어두운 곳)을 눌러도 닫힙니다.
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-card border-(length:--outline-width) border-outline surface backdrop:bg-black/50 open:boing-in"
      >
        {/* 규칙이 길면 글만 넘겨 보고, 버튼은 늘 아래에 있습니다. */}
        <div className="flex max-h-[min(48rem,calc(100dvh-4rem))] flex-col">
          <div className="min-h-0 overflow-y-auto p-6 pb-2 sm:p-8 sm:pb-2">
            <h2 id="room-rules-title" className="text-heading">
              스터디 규칙
            </h2>
            <dl className="mt-4 grid gap-x-6 gap-y-3 rounded-control bg-soft p-4 sm:grid-cols-2">
              {room.facts.map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-small text-muted">{label}</dt>
                  <dd className="font-bold break-keep">{value}</dd>
                </div>
              ))}
            </dl>
            <p className={`mt-5 break-words whitespace-pre-wrap ${room.rules ? "" : "text-muted"}`}>
              {room.rules || "아직 등록된 규칙이 없어요."}
            </p>
            {!isAdmin && (
              <Link
                href="/study/rules"
                className="mt-2 flex min-h-11 w-fit items-center text-caption text-muted underline underline-offset-4"
              >
                스터디 탈퇴
              </Link>
            )}
          </div>
          <div className="flex gap-3 border-t-2 border-line px-6 py-4 sm:px-8">
            <Link
              href={isAdmin ? "/study/settings" : "/study/members"}
              className={buttonClass("secondary", "flex-1 text-center")}
            >
              {isAdmin ? "설정 수정하기" : "멤버 보기"}
            </Link>
            <button type="button" onClick={close} className={buttonClass("wide", "flex-2")}>
              닫기
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
