import { GitHubLoginButton } from "@/components/auth/github-login-button";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="w-full max-w-md rounded-3xl border border-emerald-900/10 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-semibold tracking-[0.3em] text-emerald-700">WONDERGARDEN</p>
        <h1 className="mt-5 text-3xl font-bold">스터디에 로그인하세요</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          GitHub 계정으로 로그인하고 오늘의 문제 풀이를 기록해보세요.
        </p>
        <div className="mt-8">
          <GitHubLoginButton />
        </div>
      </section>
    </main>
  );
}
