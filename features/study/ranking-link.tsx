import Link from "next/link";
import type { Route } from "next";

/** 순위 화면에서 이 멤버의 기록을 펼친 주소 */
export const rankingHref = (memberId: string) =>
  `/study/ranking?member=${encodeURIComponent(memberId)}` as Route;

/** 정원의 "이번 달 인증" 제목 옆에서 순위 화면으로 갑니다. */
export function RankingLink() {
  return (
    <Link
      href="/study/ranking"
      className="inline-flex min-h-11 items-center font-bold underline underline-offset-4"
    >
      순위 보기
    </Link>
  );
}
