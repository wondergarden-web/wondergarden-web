import type { ReactNode } from "react";
import { GitHubLoginButton } from "@/components/auth/github-login-button";
import { Notebook } from "@/components/notebook";
import { CastleIcon } from "@/components/ui/castle-icon";
import { getDesign } from "@/features/design/get-design";
import { GardenHero } from "@/features/garden/garden-hero";
import { safeCallbackUrl } from "@/lib/safe-callback-url";

type LoginPageProps = { searchParams: Promise<{ callbackUrl?: string | string[] }> };

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [{ callbackUrl }, design] = await Promise.all([searchParams, getDesign()]);
  const button = <GitHubLoginButton callbackUrl={safeCallbackUrl(callbackUrl)} />;

  if (design === "note") {
    return (
      <main className="relative h-(--page-height) min-h-[680px] overflow-hidden">
        <GardenHero key={design} design={design} />
        <Notebook className="absolute top-2 left-8 w-[min(29rem,calc(100vw-3.5rem))] sm:left-13 lg:inset-y-4">
          <div className="grid h-full content-between gap-10 py-6 pr-4 lg:py-9">
            <LoginIntro>
              매일 한 문제,
              <br />한 송이씩 피어나요
            </LoginIntro>
            <div className="grid gap-4">
              {button}
              <InviteNote />
            </div>
          </div>
        </Notebook>
      </main>
    );
  }

  if (design === "bush") {
    return (
      <main className="relative h-(--page-height) min-h-[680px] overflow-hidden">
        <GardenHero key={design} design={design} />
        <div className="absolute top-4 right-4 w-[min(27rem,calc(100vw-2rem))] bush-panel lg:top-1/2 lg:right-14 lg:-translate-y-1/2">
          <div className="grid gap-9 rounded-card surface p-8 [--castle-roof:#d8452f] [--castle-wall:#f1e2b4]">
            <LoginIntro>
              매일 한 문제,
              <br />한 포기씩 자라나요
            </LoginIntro>
            <div className="grid gap-4">
              {button}
              <InviteNote />
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative -mt-(--page-top) -mb-(--switch-height) h-dvh min-h-[720px] overflow-hidden">
      <GardenHero key={design} design={design} />
      <div className="absolute top-16 left-1/2 grid w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 gap-8 rounded-[2rem] p-8 sign [--castle-roof:#e45f62] [--castle-wall:#f6b2ad] lg:top-1/2 lg:left-16 lg:translate-x-0 lg:-translate-y-1/2">
        <LoginIntro>
          매일 한 문제,
          <br />내 숲이 몽글몽글 자라요
        </LoginIntro>
        <div className="grid gap-4">
          {button}
          <InviteNote />
        </div>
      </div>
    </main>
  );
}

function LoginIntro({ children }: { children: ReactNode }) {
  return (
    <div>
      <span className="inline-grid size-20 place-items-center rounded-full login-castle">
        <CastleIcon size={58} />
      </span>
      <h1 className="mt-5 text-[2.75rem] leading-tight font-bold">원더가든</h1>
      <p className="mt-4 text-[1.625rem] leading-snug font-bold">{children}</p>
      <p className="mt-4 text-muted">풀이를 기록하면 내 성 둘레가 조금씩 넓어져요.</p>
    </div>
  );
}

function InviteNote() {
  return <p className="text-caption text-muted">초대 링크를 받았다면 로그인한 뒤 바로 참여돼요.</p>;
}
