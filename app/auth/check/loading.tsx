import { AuthCard } from "@/components/auth/auth-card";

export default function CheckingAccount() {
  return (
    <AuthCard title="GitHub 계정을 확인하고 있어요" note="잠시만 기다려 주세요." isCentered>
      <p aria-hidden className="mt-7 flex justify-center gap-3">
        {[1, 0.6, 0.3].map((opacity, i) => (
          <span
            key={opacity}
            className="size-3.5 rounded-full bg-primary motion-safe:animate-pulse"
            style={{ opacity, animationDelay: `${i * 200}ms` }}
          />
        ))}
      </p>
    </AuthCard>
  );
}
