import { readData } from "@/lib/github/data-repository";
import { success } from "@/lib/api-response";
import type { Member, Problem, StudyRecord } from "@/types/study";
import { requireStudyMember } from "@/lib/auth/require-study-member";

export async function GET(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const members = await readData<Member[]>("members.json", []);
  const records = await readData<StudyRecord[]>(`records/${studyId}.json`, []);
  const problems = await readData<Problem[]>(`problems/${studyId}.json`, []);
  // 프론트의 재풀이 추천 기준과 동일하게 MASTERED를 제외한 취약 학습 단계를 반환합니다.
  const ids = new Set(
    records
      .filter(
        (record) =>
          record.memberId === result.user.id &&
          ["AI_HELP", "LOW_CONFIDENCE", "NEED_MORE_PRACTICE"].includes(record.studyLevel),
      )
      .map((record) => record.problemId),
  );
  return success(problems.filter((problem) => ids.has(problem.id)));
}
