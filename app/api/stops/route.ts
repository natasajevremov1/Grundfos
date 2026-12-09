import { z } from "zod";

import { createStopSchema } from "@/lib/stop-schema";
import { addStop, readAllStops } from "@/lib/stops-storage";
import { PRODUCTION_LINES } from "@/types/stops";

const listFiltersSchema = z
  .object({
    line: z.enum(PRODUCTION_LINES).optional(),
    from: z.iso.datetime({ offset: true }).optional(),
    to: z.iso.datetime({ offset: true }).optional(),
  })
  .superRefine((value, context) => {
    if (value.from && value.to && Date.parse(value.to) < Date.parse(value.from)) {
      context.addIssue({
        code: "custom",
        path: ["to"],
        message: "The end of the date range must not be before the start",
      });
    }
  });

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const filtersResult = listFiltersSchema.safeParse({
    line: searchParams.get("line") ?? undefined,
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
  });

  if (!filtersResult.success) {
    return Response.json(
      { error: "Invalid filters", details: formatIssues(filtersResult.error.issues) },
      { status: 400 },
    );
  }

  const filters = filtersResult.data;
  const stops = await readAllStops();

  const filtered = stops.filter((stop) => {
    if (filters.line && stop.line !== filters.line) {
      return false;
    }

    if (filters.from) {
      const stopEnd = stop.endTime ? Date.parse(stop.endTime) : Number.POSITIVE_INFINITY;
      if (stopEnd < Date.parse(filters.from)) {
        return false;
      }
    }

    if (filters.to && Date.parse(stop.startTime) > Date.parse(filters.to)) {
      return false;
    }

    return true;
  });

  filtered.sort((a, b) => Date.parse(b.startTime) - Date.parse(a.startTime));

  return Response.json(filtered);
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = createStopSchema().safeParse(body);

  if (!result.success) {
    return Response.json(
      { error: "Invalid stop", details: formatIssues(result.error.issues) },
      { status: 400 },
    );
  }

  const stop = await addStop(result.data);

  return Response.json(stop, { status: 201 });
}

function formatIssues(issues: z.core.$ZodIssue[]) {
  return issues.map((issue) => {
    const field = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
    return `${field}${issue.message}`;
  });
}
