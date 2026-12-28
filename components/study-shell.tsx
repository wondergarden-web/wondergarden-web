import type { ReactNode } from "react";
import { Notebook } from "@/components/notebook";
import type { Design } from "@/features/design/design";

/** 문제 인증, 다시 풀기처럼 목록과 판으로 된 화면의 바깥 틀입니다. */
export function StudyShell({ design, children }: { design: Design; children: ReactNode }) {
  if (design !== "note") return <main className="study-page">{children}</main>;
  return (
    <main className="study-page min-[56rem]:h-(--page-height) min-[56rem]:min-h-[40rem]">
      <Notebook isSpread className="min-[56rem]:min-h-0 min-[56rem]:flex-1">
        {children}
      </Notebook>
    </main>
  );
}
