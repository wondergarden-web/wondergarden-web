"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import type { Study } from "@/types/study";
import { apiRequest } from "@/lib/api-client";

type SettingsFormProps = { study: Study; preview?: boolean };

type FormValues = {
  name: string;
  dailyProblemCount: string;
  rules: string;
  startDate: string;
  finalGoalDate: string;
  maxMembers: string;
  retryIntervalDays: string;
};

function toValues(study: Study): FormValues {
  return {
    name: study.name,
    dailyProblemCount: String(study.dailyProblemCount),
    rules: study.rules ?? "",
    startDate: study.startDate ?? "",
    finalGoalDate: study.finalGoalDate ?? "",
    maxMembers: study.maxMembers ? String(study.maxMembers) : "",
    retryIntervalDays: String(study.retryIntervalDays ?? 3),
  };
}

export function StudySettingsForm({ study, preview = false }: SettingsFormProps) {
  const [values, setValues] = useState(() => toValues(study));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setMessage("");
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!values.name.trim()) next.name = "스터디 이름을 입력해 주세요.";

    const daily = Number(values.dailyProblemCount);
    if (!Number.isInteger(daily) || daily < 1) {
      next.dailyProblemCount = "하루 공통 문제 수는 1개 이상이어야 해요.";
    }

    if (values.startDate && values.finalGoalDate && values.finalGoalDate < values.startDate) {
      next.finalGoalDate = "종료일은 시작일보다 빠를 수 없어요.";
    }

    if (values.maxMembers) {
      const maxMembers = Number(values.maxMembers);
      if (!Number.isInteger(maxMembers) || maxMembers < 1) {
        next.maxMembers = "최대 인원은 1명 이상이어야 해요.";
      }
    }

    const retryIntervalDays = Number(values.retryIntervalDays);
    if (!Number.isInteger(retryIntervalDays) || retryIntervalDays < 1) {
      next.retryIntervalDays = "다시 풀기 간격은 1일 이상이어야 해요.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!validate()) return;
    if (preview) {
      setMessage("미리보기에서는 설정이 저장되지 않아요.");
      return;
    }

    setSaving(true);
    setMessage("");
    try {
      await apiRequest<Study>(`/api/studies/${study.id}/settings`, {
        method: "PATCH",
        body: JSON.stringify({
          name: values.name.trim(),
          dailyProblemCount: Number(values.dailyProblemCount),
          rules: values.rules.trim() || undefined,
          startDate: values.startDate || undefined,
          finalGoalDate: values.finalGoalDate || undefined,
          maxMembers: values.maxMembers ? Number(values.maxMembers) : undefined,
          retryIntervalDays: Number(values.retryIntervalDays),
        }),
      });
      setMessage("설정을 저장했어요.");
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "설정을 저장하지 못했어요.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 rounded-card border-(length:--outline-width) border-outline surface p-6 sm:p-8">
      <div>
        <p className="text-caption text-muted">스터디 운영</p>
        <h1 className="mt-2 text-title">방 설정</h1>
        <p className="mt-3 text-caption text-muted">변경한 설정은 다음 문제 등록부터 적용돼요.</p>
      </div>

      <Field label="스터디 이름" error={errors.name}>
        <Input value={values.name} onChange={(event) => update("name", event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "settings-name-error" : undefined} />
      </Field>
      <Field label="하루 공통 문제 수" error={errors.dailyProblemCount}>
        <Input type="number" min={1} value={values.dailyProblemCount} onChange={(event) => update("dailyProblemCount", event.target.value)} aria-invalid={Boolean(errors.dailyProblemCount)} aria-describedby={errors.dailyProblemCount ? "settings-daily-error" : undefined} />
      </Field>
      <Field label="운영 규칙">
        <textarea value={values.rules} onChange={(event) => update("rules", event.target.value)} rows={4} className="surface w-full rounded-control border-(length:--outline-width) border-outline p-3 text-body placeholder:text-muted" placeholder="예: 매주 일요일에 한 주를 회고해요." />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="시작일">
          <Input type="date" value={values.startDate} onChange={(event) => update("startDate", event.target.value)} />
        </Field>
        <Field label="종료 목표일" error={errors.finalGoalDate}>
          <Input type="date" value={values.finalGoalDate} onChange={(event) => update("finalGoalDate", event.target.value)} aria-invalid={Boolean(errors.finalGoalDate)} aria-describedby={errors.finalGoalDate ? "settings-final-error" : undefined} />
        </Field>
        <Field label="최대 인원 (선택)" error={errors.maxMembers}>
          <Input type="number" min={1} value={values.maxMembers} onChange={(event) => update("maxMembers", event.target.value)} placeholder="제한 없음" aria-invalid={Boolean(errors.maxMembers)} aria-describedby={errors.maxMembers ? "settings-members-error" : undefined} />
        </Field>
        <Field label="다시 풀기 간격">
          <Select value={values.retryIntervalDays} onChange={(event) => update("retryIntervalDays", event.target.value)}>
            {[1, 2, 3, 5, 7].map((days) => <option key={days} value={days}>{days}일 뒤</option>)}
          </Select>
        </Field>
      </div>

      {message && <p role="status" className="text-caption text-muted">{message}</p>}
      <Button type="submit" disabled={saving}>{saving ? "저장하는 중" : "설정 저장"}</Button>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  const id = error ? `settings-${label}-error` : undefined;
  return (
    <label className="grid gap-2 text-caption font-bold">
      {label}
      {children}
      {error && <span id={id} role="alert" className="font-normal text-danger">{error}</span>}
    </label>
  );
}
