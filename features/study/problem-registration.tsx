"use client";
import { useRouter } from "next/navigation";
import { ProblemForm } from "./problem-form";
import type { Problem } from "@/types/study";
export function ProblemRegistration({ studyId, isAdmin }: { studyId: string; isAdmin: boolean }) { const router = useRouter(); function saved(problem: Problem) { router.push(`/study/problems/today?date=${problem.date}&problem=${problem.id}`); router.refresh(); } return <section className="mx-auto w-full max-w-2xl p-6"><p className="text-caption text-muted">PROBLEM REGISTRATION</p><h1 className="mt-2 text-title">문제 등록</h1><div className="mt-6 rounded-card surface p-6"><ProblemForm studyId={studyId} canAddCommon={isAdmin} defaultCommon={isAdmin} onSaved={saved} onCancel={() => router.push("/study/problems/today")} /></div></section>; }
