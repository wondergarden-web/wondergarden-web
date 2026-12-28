import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import type { MyProgress } from "../my-progress";
import { recordHref } from "./garden-props";

/** 오늘 할 일 아래의 버튼. 배정된 문제가 없으면 문제를 푸는 버튼 대신 공통 문제 등록만 둡니다. */
export function GardenAction({ progress, className }: { progress: MyProgress; className: string }) {
  const { todayProblems, remaining, retryCount } = progress;
  const style = `${className} block text-center`;
  if (remaining > 0) {
    return (
      <Link href={recordHref(progress)} className={buttonClass("primary", style)}>
        다음 문제 기록하기
      </Link>
    );
  }
  if (todayProblems.length === 0) {
    return (
      <Link href="/study/problems/today?add=common" className={buttonClass("secondary", style)}>
        공통 문제 등록하기
      </Link>
    );
  }
  if (retryCount === 0) return null;
  return (
    <Link href="/study/recommendations" className={buttonClass("primary", style)}>
      다시 풀기 시작하기
    </Link>
  );
}
