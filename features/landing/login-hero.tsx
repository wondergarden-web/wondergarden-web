import type { ReactNode } from "react";
import { Notebook } from "@/components/notebook";
import { Logo } from "@/components/ui/logo";
import type { Design } from "@/features/design/design";
import { PLAY_SLOT_ID } from "./play-slot";

type LoginHeroProps = {
  design: Design;
  /** 화면을 가득 채우는 정원 */
  garden: ReactNode;
  /** 로그인 버튼 */
  button: ReactNode;
};

/** 첫 화면과 로그인 화면이 함께 쓰는 틀. 정원 위에 로그인 판을 올립니다. */
export function LoginHero({ design, garden, button }: LoginHeroProps) {
  if (design === "note") {
    return (
      <main className="relative -mt-(--page-top) -mb-(--switch-height) h-dvh min-h-[780px] overflow-hidden">
        {garden}
        <div className="absolute top-18 left-8 w-[min(31rem,calc(100vw-3.5rem))] stage-zoom sm:left-13 lg:top-[47%] lg:left-[4%] lg:-translate-y-1/2">
          <Notebook>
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
          <PlaySlot />
        </div>
      </main>
    );
  }

  if (design === "bush") {
    return (
      <main className="relative -mt-(--page-top) -mb-(--switch-height) h-dvh min-h-[780px] overflow-hidden">
        {garden}
        <div className="absolute top-18 right-4 w-[min(30rem,calc(100vw-2rem))] stage-zoom bush-panel lg:top-1/2 lg:right-[4%] lg:-translate-y-1/2">
          <div className="grid gap-9 rounded-card surface p-8">
            <LoginIntro>
              매일 한 문제,
              <br />한 포기씩 자라나요
            </LoginIntro>
            <div className="grid gap-4">
              {button}
              <InviteNote />
            </div>
          </div>
          <PlaySlot />
        </div>
      </main>
    );
  }

  return (
    <main className="relative -mt-(--page-top) -mb-(--switch-height) h-dvh min-h-[780px] overflow-hidden">
      {garden}
      <div className="absolute top-16 left-1/2 grid w-[min(33rem,calc(100vw-2rem))] -translate-x-1/2 stage-zoom gap-8 rounded-[2rem] border-4 border-primary bg-surface p-8 shadow-float sm:p-9 lg:top-[44%] lg:left-[6%] lg:translate-x-0 lg:-translate-y-1/2">
        <LoginIntro>
          매일 한 문제씩, 숲을 길러서
          <br />
          다른 친구들과 경쟁해요
        </LoginIntro>
        <div className="grid gap-4">
          {button}
          <InviteNote />
        </div>
        <PlaySlot />
      </div>
    </main>
  );
}

/** 로그인 판 바로 밑의 빈자리. 첫 화면의 정원(play-garden.tsx)이 안내와 게임 버튼을 여기에 넣습니다. */
function PlaySlot() {
  return <div id={PLAY_SLOT_ID} className="absolute inset-x-0 top-full mt-6 flex justify-center" />;
}

function LoginIntro({ children }: { children: ReactNode }) {
  return (
    <div>
      <span className="inline-grid size-20 place-items-center rounded-full login-castle">
        <Logo size={52} />
      </span>
      <h1 className="mt-5 text-[2.75rem] leading-tight font-bold">원더가든</h1>
      <p className="mt-4 text-[1.375rem] leading-snug font-bold break-keep sm:text-[1.625rem]">
        {children}
      </p>
      <p className="mt-4 text-muted">풀이를 기록하면 내 성 둘레가 조금씩 넓어져요.</p>
    </div>
  );
}

function InviteNote() {
  return (
    <p className="text-caption text-balance text-muted">
      초대 링크를 받으셨다면 로그인 후 바로 참여할 수 있어요.
    </p>
  );
}
