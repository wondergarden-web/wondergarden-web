"use client";

import { signIn } from "next-auth/react";

export function GitHubLoginButton() {
  return (
    <button
      type="button"
      onClick={() => signIn("github", { callbackUrl: "/" })}
      className="rounded-full bg-emerald-700 px-6 py-3 font-semibold text-white shadow-lg shadow-emerald-900/10 transition hover:bg-emerald-800"
    >
      GitHub로 시작하기
    </button>
  );
}
