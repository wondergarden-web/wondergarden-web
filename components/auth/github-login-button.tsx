"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function GitHubLoginButton({ callbackUrl = "/auth/check" }: { callbackUrl?: string }) {
  return <Button onClick={() => signIn("github", { callbackUrl })}>GitHub로 시작하기</Button>;
}
