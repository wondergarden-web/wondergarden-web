import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/ui/logo";

type AuthCardProps = { title: string; note: ReactNode; isCentered?: boolean; children: ReactNode };

/** 로그인하는 동안 거치는 화면(확인 중, 실패, 이름 정하기)의 카드입니다. */
export function AuthCard({ title, note, isCentered = false, children }: AuthCardProps) {
  return (
    <main className="mx-auto grid min-h-(--page-height) max-w-xl items-center px-4 py-6">
      <Card className={`p-8 sm:p-11 ${isCentered ? "text-center" : ""}`}>
        <span
          className={`grid size-24 place-items-center rounded-full login-castle ${isCentered ? "mx-auto" : ""}`}
        >
          <Logo size={60} />
        </span>
        <h1 className="mt-6 text-[1.625rem] leading-snug font-bold text-balance">{title}</h1>
        <p className="mt-2 break-keep text-muted">{note}</p>
        {children}
      </Card>
    </main>
  );
}
