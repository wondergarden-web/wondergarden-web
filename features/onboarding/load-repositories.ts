import { isPreviewingInBrowser } from "@/features/preview/preview-cookie";

/** 내 GitHub 레포 이름(owner/name) 목록을 가져옵니다. 실패하면 null입니다. */
export async function loadRepositories(): Promise<string[] | null> {
  if (process.env.NODE_ENV === "development" && isPreviewingInBrowser()) {
    return ["preview/algorithm-study", "preview/coding-forest"];
  }
  try {
    const response = await fetch("/api/github/repositories");
    const result = (await response.json()) as { data?: { fullName: string }[] };
    return response.ok && result.data ? result.data.map(({ fullName }) => fullName) : null;
  } catch {
    return null;
  }
}
