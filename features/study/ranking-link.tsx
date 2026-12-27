import Link from "next/link";

/** 정원의 "이번 달 인증" 제목 옆에서 순위 화면으로 갑니다. */
export function RankingLink() {
  return (
    <Link href="/study/ranking" className="font-bold underline underline-offset-4">
      순위 보기
    </Link>
  );
}
