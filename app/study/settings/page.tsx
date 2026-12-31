import type { Metadata } from "next";
import { StudyShell } from "@/components/study-shell";
import { getPreviewUserId } from "@/features/preview/preview-store";
import { getDesign } from "@/features/design/get-design";
import { loadStudy } from "@/features/study/load-study";
import { buildMyProgress } from "@/features/study/my-progress";
import { StudySettingsForm } from "@/features/study/study-settings-form";

export const metadata: Metadata = { title: "방 설정 | WonderGarden" };

export default async function StudySettingsPage() {
  const [{ me, study, problems, myRecords, today }, design, previewUserId] = await Promise.all([
    loadStudy(),
    getDesign(),
    getPreviewUserId(),
  ]);
  const { retryCount } = buildMyProgress({ study, problems, records: myRecords, today });

  return (
    <StudyShell design={design} current="방 설정" isAdmin={me.role === "ADMIN"} retryCount={retryCount}>
      <StudySettingsForm study={study} preview={Boolean(previewUserId)} />
    </StudyShell>
  );
}
