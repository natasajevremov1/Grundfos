
export const PRODUCTION_LINES = [
  "Line 1",
  "Line 2",
  "Line 3",
] as const;

export type ProductionLine = (typeof PRODUCTION_LINES)[number];

export const STOP_CAUSES = [
  "Mechanical failure",
  "Material shortage",
  "Changeover",
  "Quality issue",
  "Planned maintenance",
  "Other",
] as const;

export type StopCause = (typeof STOP_CAUSES)[number];

export interface Stop {
  id: number;
  line: ProductionLine;
  startTime: string;
  endTime: string | null;
  cause: StopCause;
  comment?: string;
}
