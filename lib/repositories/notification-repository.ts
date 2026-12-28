import { prisma } from "@/lib/prisma";

export const notificationRepository = {
  async syncForMember(studyId: string, recipientId: string) {
    const [study, members, problems, records, recommendations] = await Promise.all([
      prisma.study.findUnique({ where: { id: studyId }, select: { name: true, finalGoalDate: true } }),
      prisma.studyMember.findMany({ where: { studyId, status: "ACTIVE" }, select: { githubId: true } }),
      prisma.problem.findMany({ where: { studyId }, select: { id: true, title: true, date: true, isCommon: true } }),
      prisma.studyRecord.findMany({ where: { studyId }, select: { id: true, memberId: true, problemId: true, solvedDate: true } }),
      prisma.recommendationDeferral.findMany({ where: { studyId, memberId: recipientId } }),
    ]);
    if (!study) return;
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
    const rows: Array<{ id: string; studyId: string; recipientId: string; type: "MEMBER_SOLVED_PROBLEM" | "TODAY_COMMON_PROBLEM" | "TODAY_RECOMMENDED_PROBLEM" | "FINAL_GOAL_EVE" | "FINAL_GOAL_DAY"; title: string; message: string; referenceId?: string; dedupeKey: string }> = [];
    for (const record of records.filter((item) => item.memberId !== recipientId)) rows.push({ id: crypto.randomUUID(), studyId, recipientId, type: "MEMBER_SOLVED_PROBLEM", title: "새 풀이 기록", message: "스터디 멤버가 문제를 풀었어요.", referenceId: record.id, dedupeKey: `record:${record.id}` });
    const common = problems.filter((problem) => problem.isCommon && problem.date === today);
    if (common.length) rows.push({ id: crypto.randomUUID(), studyId, recipientId, type: "TODAY_COMMON_PROBLEM", title: "오늘의 공통 문제", message: `${common.length}개의 공통 문제가 등록됐어요.`, dedupeKey: `common:${today}` });
    const solvedIds = new Set(records.filter((item) => item.memberId === recipientId).map((item) => item.problemId));
    const deferredIds = new Set(recommendations.filter((item) => item.deferredUntil > today).map((item) => item.problemId));
    const recommended = problems.some((problem) => solvedIds.has(problem.id) && !problem.isCommon && !deferredIds.has(problem.id));
    if (recommended) rows.push({ id: crypto.randomUUID(), studyId, recipientId, type: "TODAY_RECOMMENDED_PROBLEM", title: "오늘의 추천 문제", message: "오늘 다시 풀 추천 문제가 있어요.", dedupeKey: `recommendation:${today}` });
    if (study.finalGoalDate) {
      const diff = Math.round((Date.parse(study.finalGoalDate) - Date.parse(today)) / 86400000);
      if (diff === 1) rows.push({ id: crypto.randomUUID(), studyId, recipientId, type: "FINAL_GOAL_EVE", title: "최종 목표일 안내", message: "최종 목표일이 하루 남았어요.", dedupeKey: `goal-eve:${today}` });
      if (diff === 0) rows.push({ id: crypto.randomUUID(), studyId, recipientId, type: "FINAL_GOAL_DAY", title: "최종 목표일", message: "오늘은 최종 목표일이에요.", dedupeKey: `goal-day:${today}` });
    }
    if (rows.length) await prisma.notification.createMany({ data: rows, skipDuplicates: true });
  },
  findForMember(studyId: string, recipientId: string, limit: number) {
    return prisma.notification.findMany({
      where: { studyId, recipientId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },
  countUnread(studyId: string, recipientId: string) {
    return prisma.notification.count({ where: { studyId, recipientId, readAt: null } });
  },
  markRead(studyId: string, id: string, recipientId: string) {
    return prisma.notification.updateMany({ where: { id, studyId, recipientId, readAt: null }, data: { readAt: new Date() } });
  },
};
