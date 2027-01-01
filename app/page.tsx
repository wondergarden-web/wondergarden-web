import { GitHubLoginButton } from "@/components/auth/github-login-button";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { auth } from "@/auth";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";

const features = [
  ["오늘의 문제", "공통 문제를 확인하고 풀이 기록을 남겨보세요."],
  ["나의 정원", "기록할 때마다 내 꽃이 더 넓게 피어납니다."],
  ["다시 풀기", "도움을 받은 문제는 3일 뒤에 다시 풀어 보세요."],
];

export default async function Home() {
  const session = await auth();
  const membership = session?.user?.id
    ? await studyMemberRepository.findActiveByGithubId(session.user.id)
    : null;

  return (
    <main className="min-h-(--page-height) px-6 py-10 sm:px-10 lg:px-20">
      <section className="mx-auto flex min-h-[70vh] max-w-6xl flex-col justify-center">
        <p className="mb-4 text-body font-semibold text-muted">WONDERGARDEN</p>
        <h1 className="max-w-3xl text-hero">
          매일의 풀이로
          <br />
          <b>나만의 정원</b>을 키워요.
        </h1>
        <p className="mt-6 max-w-xl text-[1.25rem] leading-9 text-muted">
          코딩 테스트 스터디의 문제, 풀이 기록, 재풀이와 성장을 한 곳에서 관리하는 공간입니다.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          {membership ? (
            <Link href="/study" className={buttonClass("primary")}>
              내 정원으로 가기
            </Link>
          ) : session?.user ? (
            <Link href="/onboarding/study" className={buttonClass("primary")}>
              스터디 시작하기
            </Link>
          ) : (
            <GitHubLoginButton />
          )}
          <Link href={"/preview" as never} className={buttonClass("secondary")}>
            서비스 둘러보기
          </Link>
        </div>
        <div className="mt-16 grid gap-4 sm:grid-cols-3">
          {features.map(([title, description]) => (
            <Card key={title}>
              <h2 className="text-heading">{title}</h2>
              <p className="mt-2 text-body text-muted">{description}</p>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
