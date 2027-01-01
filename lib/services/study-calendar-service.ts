import { problemRepository } from "@/lib/repositories/problem-repository";
import { studyRecordRepository } from "@/lib/repositories/study-record-repository";

function daysInMonth(year: number, month: number) { return new Date(Date.UTC(year, month, 0)).getUTCDate(); }

export async function getStudyCalendar(studyId: string, memberId: string, year: number, month: number) {
  const [problems, records] = await Promise.all([problemRepository.findByStudyId(studyId), studyRecordRepository.findByStudyId(studyId)]);
  const solved = new Set(records.filter((record) => record.memberId === memberId).map((record) => record.problemId));
  const days = daysInMonth(year, month);
  return Array.from({ length: days }, (_, index) => {
    const date = `${year}-${String(month).padStart(2, "0")}-${String(index + 1).padStart(2, "0")}`;
    const common = problems.filter((problem) => problem.isCommon && problem.date === date);
    return { date, commonProblemCount: common.length, solvedCount: common.filter((problem) => solved.has(problem.id)).length, completed: common.length > 0 && common.every((problem) => solved.has(problem.id)) };
  });
}
