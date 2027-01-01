import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-(--page-height) items-center justify-center px-6">
      <section className="surface max-w-lg rounded-card border-(length:--outline-width) border-outline p-10 text-center">
        <p className="text-caption font-bold text-primary">404</p>
        <h1 className="mt-3 text-title">페이지를 찾을 수 없어요</h1>
        <p className="mt-3 text-muted">주소가 바뀌었거나 존재하지 않는 페이지입니다.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonClass("primary")}>
            홈으로 가기
          </Link>
          <Link href={"/preview" as never} className={buttonClass("secondary")}>
            서비스 둘러보기
          </Link>
        </div>
      </section>
    </main>
  );
}
