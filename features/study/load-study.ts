import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getPreviewStore, getPreviewUserId } from "@/features/preview/preview-store";
import { findStudyView } from "@/lib/services/study-view-service";
import { toKstDate } from "./date";

/** 같은 요청 안에서는 한 번만 읽습니다. 로그인한 멤버의 스터디 데이터를 불러옵니다. 로그인이나 가입이 안 되어 있으면 알맞은 화면으로 보냅니다. */
export const loadStudy = cache(async () => {
  const previewId = await getPreviewUserId();
  const { me, study, members, problems, records } = previewId
    ? loadPreview(previewId)
    : await loadFromServer();
  const myRecords = records.filter((record) => record.memberId === me.githubId);
  return { me, study, members, problems, records, myRecords, today: toKstDate(new Date()) };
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
