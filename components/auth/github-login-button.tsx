"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

type GitHubLoginButtonProps = { callbackUrl?: string; label?: string };

export function GitHubLoginButton({
  callbackUrl = "/auth/check",
  label = "GitHub로 시작하기",
}: GitHubLoginButtonProps) {
  return <Button onClick={() => signIn("github", { callbackUrl })}>{label}</Button>;
}
