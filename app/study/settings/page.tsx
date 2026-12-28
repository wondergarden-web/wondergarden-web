import { redirect } from "next/navigation";
import { loadStudy } from "@/features/study/load-study";
import { getDesign } from "@/features/design/get-design";
import { StudyShell } from "@/components/study-shell";
import { StudySettingsForm } from "@/features/study/study-settings-form";

export default async function StudySettingsPage() {
  const [{ me, study }, design] = await Promise.all([loadStudy(), getDesign()]);
  if (me.role !== "ADMIN") redirect("/study");
  return <StudyShell design={design} current="방 설정" isAdmin retryCount={0}><StudySettingsForm study={study} /></StudyShell>;
}
