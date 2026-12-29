import { Card } from "@/components/ui/card";
import { CastleIcon } from "@/components/ui/castle-icon";
import type { Design } from "@/features/design/design";
import { CastlePicture } from "@/features/garden/castle-picture";
import { FLOWER_COLORS } from "@/features/garden/palette";
import { AcceptInvitationButton } from "@/components/onboarding/accept-invitation-button";
import { dayLabel, daysBetween } from "@/features/study/date";
import { toPeriods } from "@/features/study/period";
import type { Study } from "@/types/study";

type JoinCardProps = {
  design: Design;
  code: string;
  study: Pick<
    Study,
    "name" | "rules" | "startDate" | "finalGoalDate" | "milestones" | "maxMembers"
  >;
  adminName: string;
  memberCount: number;
};

/** 초대받은 사람이 방장이 정한 목표와 규칙을 읽고 참여하는 화면입니다. */
export function JoinCard({ design, code, study, adminName, memberCount }: JoinCardProps) {
  const { name, rules, startDate, finalGoalDate: endDate, maxMembers } = study;
  const periods = toPeriods(study.milestones);
  const isFull = maxMembers !== undefined && memberCount >= maxMembers;
  const sum = (key: "targetCount" | "commonCount") =>
    periods.reduce((total, period) => total + period[key], 0);

  return (
    <main className="mx-auto grid min-h-(--page-height) max-w-2xl content-center px-4 py-8">
      <Card className="grid gap-6 sm:p-8">
        <div className="flex items-center gap-4 text-primary [--castle-wall:var(--color-line)]">
          {design === "base" ? (
            <CastlePicture color={FLOWER_COLORS.base[0]} width={92} />
          ) : (
            <CastleIcon size={64} />
          )}
          <div className="min-w-0 text-foreground">
            <p className="text-caption text-muted">{adminName}님이 초대했어요</p>
            <h1 className="text-[1.75rem] leading-snug font-bold break-words">{name}</h1>
          </div>
        </div>
        <dl className="grid divide-y-2 divide-line border-y-2 border-line">
          {startDate && endDate && (
            <>
              <Row label="기간">
                {dayLabel(startDate)} ~ {dayLabel(endDate)} ({daysBetween(startDate, endDate) + 1}
                일)
              </Row>
              <Row label="목표">
                {sum("targetCount")}문제
                {sum("commonCount") > 0 &&
                  sum("commonCount") < sum("targetCount") &&
                  `, 그중 공통 ${sum("commonCount")}문제`}
              </Row>
            </>
          )}
          <Row label="인원">
            {memberCount}명{maxMembers !== undefined && ` / ${maxMembers}명`}
          </Row>
        </dl>
        {rules && (
          <section aria-label="스터디 규칙" className="rounded-control bg-soft p-5">
            <p className="leading-7 whitespace-pre-line">{rules}</p>
          </section>
        )}
        {isFull ? (
          <p className="text-center text-danger">모집 인원이 모두 차서 지금은 참여할 수 없어요.</p>
        ) : (
          <AcceptInvitationButton
            code={code}
            label={rules ? "규칙을 확인하고 참여하기" : "참여하기"}
          />
        )}
      </Card>
    </main>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4 py-3">
      <dt className="text-muted">{label}</dt>
      <dd className="font-bold">{children}</dd>
    </div>
  );
}
