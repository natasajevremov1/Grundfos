import { z } from "zod";

import { getStopSummary } from "@/lib/stop-summary";
import { readAllStops } from "@/lib/stops-storage";

const summaryFiltersSchema = z
  .object({
    from: z.iso.datetime({ offset: true }),
    to: z.iso.datetime({ offset: true }),
  })
  .superRefine((value, context) => {
    if (Date.parse(value.to) < Date.parse(value.from)) {
      context.addIssue({
        code: "custom",
        path: ["to"],
        message: "The end of the date range must not be before the start",
      });
    }
  });

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from") ?? undefined;
  const to = searchParams.get("to") ?? undefined;

  if (!from || !to) {
    return Response.json(
      { error: "Both from and to date parameters are required" },
      { status: 400 },
    );
  }

  const result = summaryFiltersSchema.safeParse({ from, to });

  if (!result.success) {
    const details = result.error.issues.map((issue) => {
      const field = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
      return `${field}${issue.message}`;
    });

    return Response.json(
      { error: "Invalid summary date range", details },
      { status: 400 },
    );
  }

  const stops = await readAllStops();
  const summary = getStopSummary(stops, result.data.from, result.data.to, new Date());

  return Response.json(summary);
}
