"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Select } from "@/components/ui/field";

type Repository = { id: number; name: string; fullName: string; private: boolean };

// useSearchParams를 쓰는 화면은 Suspense로 감싸야 빌드됩니다.
export default function RepositoryOnboardingPage() {
  return (
    <Suspense>
      <RepositoryOnboarding />
    </Suspense>
  );
}

function RepositoryOnboarding() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const studyId = searchParams.get("studyId");
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    fetch("/api/github/repositories")
      .then((response) => response.json())
      .then((result) => setRepositories(result.data ?? []));
  }, []);

  async function connect() {
    const repository = repositories.find((item) => String(item.id) === selected);
    if (!repository || !studyId) return;
    await fetch(`/api/studies/${studyId}/repository`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        owner: repository.fullName.split("/")[0],
        name: repository.name,
        branch: "main",
      }),
    });
    router.push(`/study?studyId=${studyId}`);
  }

  return (
    <main className="mx-auto flex min-h-(--page-height) max-w-lg items-center px-6">
      <Card className="w-full p-8">
        <Eyebrow>DATA REPOSITORY</Eyebrow>
        <h1 className="mt-3 text-title">데이터 Repository를 선택하세요</h1>
        <p className="mt-3 text-caption text-muted">
          스터디 운영 데이터만 저장할 Repository를 선택합니다.
        </p>
        <Select
          aria-label="데이터 Repository"
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
          className="mt-8"
        >
          <option value="">Repository 선택</option>
          {repositories.map((repository) => (
            <option key={repository.id} value={repository.id}>
              {repository.fullName}
            </option>
          ))}
        </Select>
        <Button variant="wide" onClick={connect} className="mt-5 w-full">
          연결하고 시작하기
        </Button>
      </Card>
    </main>
  );
}
