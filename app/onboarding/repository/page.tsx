"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Repository = { id: number; name: string; fullName: string; private: boolean };

export default function RepositoryOnboardingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const studyId = searchParams.get("studyId");
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [selected, setSelected] = useState("");

  useEffect(() => { fetch("/api/github/repositories").then((response) => response.json()).then((result) => setRepositories(result.data ?? [])); }, []);

  async function connect() {
    const repository = repositories.find((item) => String(item.id) === selected);
    if (!repository || !studyId) return;
    await fetch(`/api/studies/${studyId}/repository`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ owner: repository.fullName.split("/")[0], name: repository.name, branch: "main" }) });
    router.push(`/study?studyId=${studyId}`);
  }

  return <main className="mx-auto flex min-h-screen max-w-lg items-center px-6"><section className="w-full rounded-3xl bg-white p-8 shadow-sm"><p className="text-sm font-semibold text-emerald-700">DATA REPOSITORY</p><h1 className="mt-3 text-3xl font-bold">데이터 Repository를 선택하세요</h1><p className="mt-3 text-sm text-slate-600">스터디 운영 데이터만 저장할 Repository를 선택합니다.</p><select value={selected} onChange={(event) => setSelected(event.target.value)} className="mt-8 w-full rounded-xl border p-3"><option value="">Repository 선택</option>{repositories.map((repository) => <option key={repository.id} value={repository.id}>{repository.fullName}</option>)}</select><button onClick={connect} className="mt-5 w-full rounded-xl bg-emerald-700 p-3 font-semibold text-white">연결하고 시작하기</button></section></main>;
}
