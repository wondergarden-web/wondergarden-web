import { applyDayPlan } from "@/features/study/day-plan";
import { buildMyProgress } from "@/features/study/my-progress";
import { buildNotifications, type Notification } from "@/features/study/notifications";
import { getPeriods } from "@/features/study/period";
import { kstToday } from "@/lib/date";
import { notificationRepository } from "@/lib/repositories/notification-repository";
import { findStudyView } from "@/lib/services/study-view-service";

const TYPES = {
  member: "MEMBER_SOLVED_PROBLEM",
  problem: "TODAY_COMMON_PROBLEM",
  retry: "TODAY_RECOMMENDED_PROBLEM",
  goalEve: "FINAL_GOAL_EVE",
  goalDay: "FINAL_GOAL_DAY",
} as const;

/** 알림 화면과 같은 기준으로 알림을 만들어 저장합니다. GitHub로 보낼 때 이 목록을 씁니다. */
async function syncNotifications(studyId: string, recipientId: string) {
  const view = await findStudyView(recipientId);
  if (!view || view.study.id !== studyId) return;
  const { me, study, members, records, plan } = view;
  const today = kstToday();
  const myRecords = records.filter((record) => record.memberId === recipientId);
  const problems = applyDayPlan(view.problems, getPeriods(study, today), plan, myRecords);
  const progress = buildMyProgress({ study, problems, records: myRecords, today, plan });
  const { todo, news } = buildNotifications({
    study,
    members,
    problems,
    records,
    today,
    myId: me.githubId,
    progress,
  });

  const typeOf = ({ kind }: Notification) =>
    kind === "goal" ? TYPES[study.finalGoalDate === today ? "goalDay" : "goalEve"] : TYPES[kind];
  const rows = [...todo, ...news].map((item) => ({
    id: crypto.randomUUID(),
    studyId,
    recipientId,
    type: typeOf(item),
    title: item.title,
    message: item.detail,
    referenceId: item.kind === "member" ? item.id : null,
    dedupeKey: item.id,
  }));
  if (rows.length > 0) await notificationRepository.createMany(rows);
}

export async function getNotifications(studyId: string, recipientId: string, limit = 20) {
  await syncNotifications(studyId, recipientId);
  const notifications = await notificationRepository.findForMember(studyId, recipientId, limit);
  return notifications.map((notification) => ({
    id: notification.id,
    type: notification.type,
    title: notification.title,
    message: notification.message,
    referenceId: notification.referenceId,
    isRead: notification.readAt !== null,
    createdAt: notification.createdAt.toISOString(),
  }));
}

export async function getUnreadNotificationCount(studyId: string, recipientId: string) {
  await syncNotifications(studyId, recipientId);
  return notificationRepository.countUnread(studyId, recipientId);
}
