import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getPreview } from "@/features/preview/preview-store";
import { findStudyView } from "@/lib/services/study-view-service";
import { toKstDate } from "./date";
import { applyDayPlan } from "./day-plan";
import { buildMyProgress } from "./my-progress";
import { getPeriods } from "./period";

/** 같은 요청 안에서는 한 번만 읽습니다. 로그인한 멤버의 스터디 데이터를 불러옵니다. 로그인이나 가입이 안 되어 있으면 알맞은 화면으로 보냅니다. */
export const loadStudy = cache(async () => {
  const preview = await getPreview();
  const view = preview ? loadPreview(preview) : await loadFromServer();
  const { me, study, members, records, plan } = view;
  const today = toKstDate(new Date());
  const myRecords = records.filter((record) => record.memberId === me.githubId);
  const problems = applyDayPlan(view.problems, getPeriods(study, today), plan, myRecords);
  return { me, study, members, problems, records, myRecords, plan, today };
});

/** 내 진행 상황까지 계산한 스터디 데이터. 같은 요청 안에서는 한 번만 계산합니다. */
export const loadProgress = cache(async () => {
  const data = await loadStudy();
  return { ...data, progress: buildMyProgress({ ...data, records: data.myRecords }) };
});

function loadPreview({ userId, store }: NonNullable<Awaited<ReturnType<typeof getPreview>>>) {
  const me = store.members.find((member) => member.githubId === userId)!;
  return { ...store, me, plan: store.plans[userId] ?? {} };
}

async function loadFromServer() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const view = await findStudyView(session.user.id);
  if (!view) redirect("/auth/check");
  return view;
}
