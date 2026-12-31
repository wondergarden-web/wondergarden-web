export async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error(result.error?.message ?? "요청에 실패했습니다.");
  return result.data as T;
}
