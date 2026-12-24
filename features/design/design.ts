export const DESIGNS = [
  { id: "base", label: "기본" },
  { id: "note", label: "노트" },
  { id: "bush", label: "풀숲" },
] as const;

export type Design = (typeof DESIGNS)[number]["id"];

export const DESIGN_COOKIE = "wg-design";
export const DEFAULT_DESIGN: Design = "base";

export function parseDesign(value: string | undefined): Design {
  return DESIGNS.find((design) => design.id === value)?.id ?? DEFAULT_DESIGN;
}
