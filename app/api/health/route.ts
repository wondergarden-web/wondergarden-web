import { success } from "@/lib/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  return success({ service: "wondergarden-web", status: "ok", timestamp: new Date().toISOString() });
}
