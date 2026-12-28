import type { ReactNode } from "react";
import Link from "next/link";
import type { Route } from "next";
import { StudyShell } from "@/components/study-shell";
import { getDesign } from "@/features/design/get-design";
import { loadStudy } from "./load-study";
import { buildMyProgress } from "./my-progress";

const TABS: { label: string; href: Route; adminOnly?: boolean }[] = [
  { label: "설정", href: "/study/settings", adminOnly: true },
  { label: "규칙", href: "/study/rules" },
  { label: "멤버", href: "/study/members" },
  { label: "초대", href: "/study/invitations", adminOnly: true },
];

type RoomScreenProps = { tab: string; title: ReactNode; note?: string; children: ReactNode };

/** 방 설정, 규칙, 멤버, 초대 화면의 틀. 제목 아래 탭으로 서로 오갑니다. */
export async function RoomScreen({ tab, title, note, children }: RoomScreenProps) {
  const [{ me, myRecords, ...data }, design] = await Promise.all([loadStudy(), getDesign()]);
  const isAdmin = me.role === "ADMIN";
  const { retryCount } = buildMyProgress({ ...data, records: myRecords });
  return (
    <StudyShell
      design={design}
      current={isAdmin ? "방 설정" : "규칙"}
      isSubpage={tab !== (isAdmin ? "설정" : "규칙")}
      isAdmin={isAdmin}
      retryCount={retryCount}
    >
      <div className="workspace">
        <header className="workspace-side">
          <h1 className="text-title">{title}</h1>
          {note && <p className="mt-3 text-muted">{note}</p>}
          <nav aria-label="방 메뉴" className="mt-5 flex flex-wrap gap-2">
            {TABS.filter(({ adminOnly }) => isAdmin || !adminOnly).map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                aria-current={label === tab ? "page" : undefined}
                className="flex min-h-11 items-center rounded-full border-(length:--outline-width) border-outline surface px-5 font-bold hover:bg-soft aria-[current]:border-primary aria-[current]:bg-primary aria-[current]:text-on-primary"
              >
                {label}
              </Link>
            ))}
          </nav>
        </header>
        <section
          aria-label={tab}
          className="workspace-sheet workspace-below min-w-0 rounded-card surface p-5 shadow-float sm:p-8"
        >
          {children}
        </section>
      </div>
    </StudyShell>
  );
}
