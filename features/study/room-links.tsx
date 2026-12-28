import Link from "next/link";

const LINK =
  "flex min-h-11 flex-1 items-center justify-center rounded-control border-(length:--outline-width) border-outline surface px-4 font-bold whitespace-nowrap hover:bg-soft";

/** 정원에서 스터디 규칙과 방 설정으로 가는 버튼. 방 설정은 방장에게만 보입니다. */
export function RoomLinks({ isAdmin, className = "" }: { isAdmin: boolean; className?: string }) {
  return (
    <div className={`flex gap-2.5 ${className}`}>
      <Link href="/study/rules" className={LINK}>
        스터디 규칙
      </Link>
      {isAdmin && (
        <Link href="/study/settings" className={LINK}>
          방 설정
        </Link>
      )}
    </div>
  );
}
