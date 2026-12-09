import type { Stop } from "@/types/stops";

export function getStopDowntimeMilliseconds(
  stop: Stop,
  rangeStart: string,
  rangeEnd: string,
  now: Date,
): number {
  const startTimestamp = Date.parse(stop.startTime);
  const rangeStartTimestamp = Date.parse(rangeStart);
  const rangeEndTimestamp = Date.parse(rangeEnd);

  if (
    !Number.isFinite(startTimestamp) ||
    !Number.isFinite(rangeStartTimestamp) ||
    !Number.isFinite(rangeEndTimestamp)
  ) {
    return 0;
  }

  const clippedStart = Math.max(startTimestamp, rangeStartTimestamp);

  let stopEnd: number;
  if (stop.endTime) {
    stopEnd = Date.parse(stop.endTime);
  } else {
    stopEnd = Math.min(rangeEndTimestamp, now.getTime());
  }

  if (!Number.isFinite(stopEnd)) {
    return 0;
  }

  stopEnd = Math.min(stopEnd, rangeEndTimestamp);

  return Math.max(0, stopEnd - clippedStart);
}
