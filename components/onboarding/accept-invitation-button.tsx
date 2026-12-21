"use client";

import { useRouter } from "next/navigation";

export function AcceptInvitationButton({ code }: { code: string }) {
  const router = useRouter();
  async function accept() {
    const response = await fetch(`/api/invitations/${code}`, { method: "POST" });
    if (response.ok) router.push("/study");
  }
  return <button onClick={accept} className="mt-8 rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white">초대 수락하고 가입하기</button>;
}
