import type { ReactNode } from "react";
import { AppNav, type AppNavProps } from "@/components/app-nav";
import { Notebook } from "@/components/notebook";
import type { Design } from "@/features/design/design";

type StudyShellProps = AppNavProps & { design: Design; children: ReactNode };

/** 문제 인증, 다시 풀기처럼 목록과 판으로 된 화면의 바깥 틀입니다. */
export function StudyShell({ design, children, ...nav }: StudyShellProps) {
  if (design === "note") {
    return (
      <main className="study-page">
        <Notebook isSpread className="min-h-[calc(var(--page-height)-9.5rem)]">
          {children}
        </Notebook>
        <AppNav {...nav} />
      </main>
    );
  }
  return (
    <main className="study-page">
      {children}
      <AppNav {...nav} />
    </main>
  );
}
