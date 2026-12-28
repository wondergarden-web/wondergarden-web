import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { likeRepository } from "@/lib/repositories/like-repository";
import { prisma } from "@/lib/prisma";

async function context(studyId: string, recordId: string) {
  const auth = await requireStudyMember(studyId);
  if ("error" in auth) return auth;
  const record = await prisma.studyRecord.findFirst({ where: { id: recordId, studyId } });
  if (!record) return { error: failure(API_ERRORS.NOT_FOUND, "풀이 기록을 찾을 수 없습니다.") };
  return { user: auth.user, record };
}

export async function GET(_: Request, { params }: { params: Promise<{ studyId: string; recordId: string }> }) {
  const { studyId, recordId } = await params;
  const result = await context(studyId, recordId);
  if ("error" in result) return result.error;
  return success({ count: await likeRepository.count(recordId), likedByMe: Boolean(await likeRepository.find(recordId, result.user.id)) });
}

export async function POST(_: Request, { params }: { params: Promise<{ studyId: string; recordId: string }> }) {
  const { studyId, recordId } = await params;
  const result = await context(studyId, recordId);
  if ("error" in result) return result.error;
  const like = await likeRepository.create(recordId, result.user.id).catch(() => null);
  if (like && result.record.memberId !== result.user.id) {
    await prisma.notification.create({ data: { id: crypto.randomUUID(), studyId, recipientId: result.record.memberId, type: "RECORD_LIKED", title: "풀이 기록에 좋아요", message: "작성한 풀이 기록에 좋아요가 남겨졌어요.", referenceId: result.record.id, dedupeKey: `like:${like.id}` } });
  }
  return success({ count: await likeRepository.count(recordId), likedByMe: true }, { status: 201 });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ studyId: string; recordId: string }> }) {
  const { studyId, recordId } = await params;
  const result = await context(studyId, recordId);
  if ("error" in result) return result.error;
  await likeRepository.delete(recordId, result.user.id).catch(() => null);
  return success({ count: await likeRepository.count(recordId), likedByMe: false });
}
