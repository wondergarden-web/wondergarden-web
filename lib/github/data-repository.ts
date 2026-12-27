import { prisma } from "@/lib/prisma";
import type { Invitation, Member, Problem, Study, StudyRecord } from "@/types/study";

export async function readData<T>(path: string, fallback: T): Promise<T> {
  return readFromDatabase(path, fallback);
}

export async function writeData(path: string, value: unknown, _message: string) {
  return writeToDatabase(path, value);
}

async function readFromDatabase<T>(path: string, fallback: T): Promise<T> {
  if (path === "members.json") {
    const rows = await prisma.studyMember.findMany({ include: { user: true } });
    return rows.map((row) => ({ githubId: row.githubId, githubLogin: row.user.githubLogin, studyId: row.studyId, displayName: row.displayName, role: row.role, status: row.status, color: row.color ?? undefined, joinedAt: row.joinedAt.toISOString() })) as T;
  }
  if (path === "invitations.json") {
    const rows = await prisma.invitation.findMany();
    return rows.map((row) => ({ code: row.code, studyId: row.studyId, createdBy: row.createdBy, expiresAt: row.expiresAt.toISOString(), status: row.status, acceptedBy: row.acceptedBy ?? undefined })) as T;
  }
  const studyMatch = path.match(/^studies\/(.+)\.json$/);
  if (studyMatch) {
    const row = await prisma.study.findUnique({ where: { id: studyMatch[1] } });
    if (!row) return fallback;
    return { id: row.id, name: row.name, dailyProblemCount: row.dailyProblemCount, weeklyProblemCount: row.weeklyProblemCount, status: row.status, ...(row.repositoryOwner && row.repositoryName ? { repository: { owner: row.repositoryOwner, name: row.repositoryName, branch: row.repositoryBranch ?? "main" } } : {}) } as T;
  }
  const problemsMatch = path.match(/^problems\/(.+)\.json$/);
  if (problemsMatch) {
    const rows = await prisma.problem.findMany({ where: { studyId: problemsMatch[1] } });
    return rows.map((row) => ({ id: row.id, title: row.title, url: row.url, normalizedUrl: row.normalizedUrl, platform: row.platform ?? undefined, algorithmTypes: row.algorithmTypes, difficulty: row.difficulty ?? undefined, isCommon: row.isCommon, createdBy: row.createdBy, date: row.date })) as T;
  }
  const recordsMatch = path.match(/^records\/(.+)\.json$/);
  if (recordsMatch) {
    const rows = await prisma.studyRecord.findMany({ where: { studyId: recordsMatch[1] } });
    return rows.map((row) => ({ id: row.id, memberId: row.memberId, problemId: row.problemId, studyLevel: row.studyLevel, solutionUrl: row.solutionUrl ?? undefined, codePath: row.codePath ?? undefined, recordedAt: row.recordedAt.toISOString(), isRetry: row.isRetry })) as T;
  }
  return fallback;
}

async function writeToDatabase(path: string, value: unknown) {
  if (path === "members.json") return replaceMembers(value as Member[]);
  if (path === "invitations.json") return replaceInvitations(value as Invitation[]);
  const studyMatch = path.match(/^studies\/(.+)\.json$/);
  if (studyMatch) return upsertStudy(studyMatch[1], value as Study);
  const problemsMatch = path.match(/^problems\/(.+)\.json$/);
  if (problemsMatch) return replaceProblems(problemsMatch[1], value as Problem[]);
  const recordsMatch = path.match(/^records\/(.+)\.json$/);
  if (recordsMatch) return replaceRecords(recordsMatch[1], value as StudyRecord[]);
}

async function replaceMembers(members: Member[]) {
  await prisma.$transaction(async (tx) => {
    for (const member of members) {
      await tx.user.upsert({ where: { githubId: member.githubId }, update: { githubLogin: member.githubLogin, name: member.displayName }, create: { githubId: member.githubId, githubLogin: member.githubLogin, name: member.displayName } });
      await tx.studyMember.upsert({ where: { githubId_studyId: { githubId: member.githubId, studyId: member.studyId } }, update: { displayName: member.displayName, role: member.role, status: member.status, color: member.color, joinedAt: new Date(member.joinedAt) }, create: { githubId: member.githubId, studyId: member.studyId, displayName: member.displayName, role: member.role, status: member.status, color: member.color, joinedAt: new Date(member.joinedAt) } });
      if (member.role === "ADMIN") await tx.study.updateMany({ where: { id: member.studyId }, data: { adminId: member.githubId } });
    }
  });
}

async function replaceInvitations(invitations: Invitation[]) {
  await prisma.$transaction(async (tx) => {
    for (const invitation of invitations) await tx.invitation.upsert({ where: { code: invitation.code }, update: { studyId: invitation.studyId, createdBy: invitation.createdBy, expiresAt: new Date(invitation.expiresAt), status: invitation.status, acceptedBy: invitation.acceptedBy }, create: { code: invitation.code, studyId: invitation.studyId, createdBy: invitation.createdBy, expiresAt: new Date(invitation.expiresAt), status: invitation.status, acceptedBy: invitation.acceptedBy } });
  });
}

async function upsertStudy(id: string, study: Study) {
  return prisma.study.upsert({ where: { id }, update: { name: study.name, dailyProblemCount: study.dailyProblemCount, weeklyProblemCount: study.weeklyProblemCount, status: study.status, repositoryOwner: study.repository?.owner, repositoryName: study.repository?.name, repositoryBranch: study.repository?.branch }, create: { id, name: study.name, dailyProblemCount: study.dailyProblemCount, weeklyProblemCount: study.weeklyProblemCount, status: study.status, repositoryOwner: study.repository?.owner, repositoryName: study.repository?.name, repositoryBranch: study.repository?.branch } });
}

async function replaceProblems(studyId: string, problems: Problem[]) {
  await prisma.$transaction(async (tx) => {
    for (const problem of problems) await tx.problem.upsert({ where: { id: problem.id }, update: { title: problem.title, url: problem.url, normalizedUrl: problem.normalizedUrl, platform: problem.platform, algorithmTypes: problem.algorithmTypes, difficulty: problem.difficulty, isCommon: problem.isCommon, createdBy: problem.createdBy, date: problem.date }, create: { id: problem.id, studyId, title: problem.title, url: problem.url, normalizedUrl: problem.normalizedUrl, platform: problem.platform, algorithmTypes: problem.algorithmTypes, difficulty: problem.difficulty, isCommon: problem.isCommon, createdBy: problem.createdBy, date: problem.date } });
  });
}

async function replaceRecords(studyId: string, records: StudyRecord[]) {
  await prisma.$transaction(async (tx) => {
    for (const record of records) await tx.studyRecord.upsert({ where: { id: record.id }, update: { memberId: record.memberId, problemId: record.problemId, studyLevel: record.studyLevel, solutionUrl: record.solutionUrl, codePath: record.codePath, recordedAt: new Date(record.recordedAt), isRetry: record.isRetry }, create: { id: record.id, studyId, memberId: record.memberId, problemId: record.problemId, studyLevel: record.studyLevel, solutionUrl: record.solutionUrl, codePath: record.codePath, recordedAt: new Date(record.recordedAt), isRetry: record.isRetry } });
  });
}
