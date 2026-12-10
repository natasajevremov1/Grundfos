import { getStopDowntimeMilliseconds } from "./stop-duration";
import {
  PRODUCTION_LINES,
  STOP_CAUSES,
  type ProductionLine,
  type Stop,
  type StopCause,
} from "../types/stops";

export interface StopSummary {
  lineDowntimeMilliseconds: Record<ProductionLine, number>;
  causeDowntime: Array<{
    cause: StopCause;
    downtimeMilliseconds: number;
  }>;
}

export function getStopSummary(
  stops: Stop[],
  from: string,
  to: string,
  now: Date,
): StopSummary {
  const lineDowntimeMilliseconds: Record<ProductionLine, number> = {
    "Line 1": 0,
    "Line 2": 0,
    "Line 3": 0,
  };

  const causeTotals = new Map<StopCause, number>();
  for (const cause of STOP_CAUSES) {
    causeTotals.set(cause, 0);
  }

  for (const stop of stops) {
    if (!PRODUCTION_LINES.includes(stop.line)) {
      continue;
    }

    const downtime = getStopDowntimeMilliseconds(stop, from, to, now);
    lineDowntimeMilliseconds[stop.line] += downtime;
    causeTotals.set(stop.cause, (causeTotals.get(stop.cause) ?? 0) + downtime);
  }

  const causeDowntime = Array.from(causeTotals, ([cause, downtimeMilliseconds]) => ({
    cause,
    downtimeMilliseconds,
  })).sort((a, b) =>
    b.downtimeMilliseconds - a.downtimeMilliseconds ||
    STOP_CAUSES.indexOf(a.cause) - STOP_CAUSES.indexOf(b.cause)
  );

  return { lineDowntimeMilliseconds, causeDowntime };
}
