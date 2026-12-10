import { describe, expect, it } from "vitest";

import { getStopSummary } from "../lib/stop-summary";
import type { Stop } from "../types/stops";

const now = new Date("2026-12-10T12:00:00.000Z");

describe("stop summary", () => {
  it("cuts a closed stop to the selected date range", () => {
    const stops: Stop[] = [{
      id: 1,
      line: "Line 1",
      startTime: "2026-12-10T07:00:00.000Z",
      endTime: "2026-12-10T10:30:00.000Z",
      cause: "Mechanical failure",
    }];

    const summary = getStopSummary(
      stops,
      "2026-12-10T08:00:00.000Z",
      "2026-12-10T10:00:00.000Z",
      now,
    );

    expect(summary.lineDowntimeMilliseconds["Line 1"]).toBe(2 * 60 * 60 * 1000);
  });

  it("counts an ongoing stop until the range end or now, whichever is earlier", () => {
    const stops: Stop[] = [{
      id: 2,
      line: "Line 2",
      startTime: "2026-12-10T08:00:00.000Z",
      endTime: null,
      cause: "Material shortage",
    }];

    const rangeEndCase = getStopSummary(
      stops,
      "2026-12-10T08:00:00.000Z",
      "2026-12-10T11:00:00.000Z",
      new Date("2026-12-10T12:00:00.000Z"),
    );

    const nowCase = getStopSummary(
      stops,
      "2026-12-10T08:00:00.000Z",
      "2026-12-10T13:00:00.000Z",
      new Date("2026-12-10T11:30:00.000Z"),
    );

    expect(rangeEndCase.lineDowntimeMilliseconds["Line 2"])
      .toBe(3 * 60 * 60 * 1000);
    expect(nowCase.lineDowntimeMilliseconds["Line 2"])
      .toBe(3.5 * 60 * 60 * 1000);
  });

  it("sorts cause downtime from largest to smallest", () => {
    const stops: Stop[] = [
      {
        id: 3,
        line: "Line 1",
        startTime: "2026-12-10T08:00:00.000Z",
        endTime: "2026-12-10T09:30:00.000Z",
        cause: "Mechanical failure",
      },
      {
        id: 4,
        line: "Line 3",
        startTime: "2026-12-10T08:00:00.000Z",
        endTime: "2026-12-10T11:00:00.000Z",
        cause: "Material shortage",
      },
    ];

    const summary = getStopSummary(
      stops,
      "2026-12-10T08:00:00.000Z",
      "2026-12-10T12:00:00.000Z",
      now,
    );

    expect(summary.causeDowntime.slice(0, 2).map((item) => item.cause)).toEqual([
      "Material shortage",
      "Mechanical failure",
    ]);
  });
});
