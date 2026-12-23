"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function AcceptInvitationButton({ code }: { code: string }) {
  const router = useRouter();
  async function accept() {
    const response = await fetch(`/api/invitations/${code}`, { method: "POST" });
    if (response.ok) router.push("/study");
  }
  return (
    <Button onClick={accept} className="mt-8">
      초대 수락하고 가입하기
    </Button>
  );
}
