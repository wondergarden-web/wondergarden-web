import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getPreviewStore, getPreviewUserId } from "@/features/preview/preview-store";
import { findStudyView } from "@/lib/services/study-view-service";
import { toKstDate } from "./date";
import { applyDayPlan, DAY_PLAN_COOKIE, parseDayPlan } from "./day-plan";
import { getPeriods } from "./period";

/** 같은 요청 안에서는 한 번만 읽습니다. 로그인한 멤버의 스터디 데이터를 불러옵니다. 로그인이나 가입이 안 되어 있으면 알맞은 화면으로 보냅니다. */
export const loadStudy = cache(async () => {
  const previewId = await getPreviewUserId();
  const view = previewId ? loadPreview(previewId) : await loadFromServer();
  const { me, study, members, records } = view;
  const today = toKstDate(new Date());
  const plan = parseDayPlan((await cookies()).get(DAY_PLAN_COOKIE)?.value);
  const problems = applyDayPlan(view.problems, getPeriods(study, today), plan);
  const myRecords = records.filter((record) => record.memberId === me.githubId);
  return { me, study, members, problems, records, myRecords, today };
});

function loadPreview(userId: string) {
  const store = getPreviewStore();
  const me = store.members.find((member) => member.githubId === userId)!;
  return { ...store, me };
}

async function loadFromServer() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const view = await findStudyView(session.user.id);
  if (!view) redirect("/auth/check");
  return view;
}
