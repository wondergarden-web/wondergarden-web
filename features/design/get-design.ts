import { cookies } from "next/headers";
import { DESIGN_COOKIE, parseDesign } from "./design";

/** 이 브라우저에서 고른 디자인 버전입니다. 서버 컴포넌트에서 씁니다. */
export async function getDesign() {
  return parseDesign((await cookies()).get(DESIGN_COOKIE)?.value);
}
