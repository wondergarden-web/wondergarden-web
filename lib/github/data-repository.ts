import { getGitHubClient } from "@/lib/github/client";

const owner = process.env.GITHUB_DATA_OWNER;
const repo = process.env.GITHUB_DATA_REPOSITORY;
const branch = process.env.GITHUB_DATA_BRANCH ?? "main";

function assertConfigured() {
  if (!owner || !repo) throw new Error("GitHub data repository is not configured");
}

export async function readJson<T>(path: string, fallback: T): Promise<T> {
  assertConfigured();
  try {
    const response = await getGitHubClient().rest.repos.getContent({ owner: owner!, repo: repo!, path, ref: branch });
    if (Array.isArray(response.data) || !("content" in response.data)) return fallback;
    return JSON.parse(Buffer.from(response.data.content, "base64").toString("utf8")) as T;
  } catch (error: unknown) {
    const status = (error as { status?: number }).status;
    if (status === 404) return fallback;
    throw error;
  }
}

export async function writeJson(path: string, value: unknown, message: string) {
  assertConfigured();
  const client = getGitHubClient();
  let sha: string | undefined;
  try {
    const current = await client.rest.repos.getContent({ owner: owner!, repo: repo!, path, ref: branch });
    if (!Array.isArray(current.data) && "sha" in current.data) sha = current.data.sha;
  } catch (error: unknown) {
    if ((error as { status?: number }).status !== 404) throw error;
  }
  return client.rest.repos.createOrUpdateFileContents({
    owner: owner!, repo: repo!, path, branch, sha,
    message,
    content: Buffer.from(`${JSON.stringify(value, null, 2)}\n`).toString("base64"),
  });
}
