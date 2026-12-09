import { z } from "zod";

import { closeStopSchema } from "@/lib/stop-schema";
import {
  closeStop,
  readAllStops,
  StopAlreadyClosedError,
} from "@/lib/stops-storage";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id: idText } = await context.params;
  const id = Number(idText);

  if (!Number.isInteger(id) || id <= 0) {
    return Response.json({ error: "Stop id must be a positive integer" }, { status: 400 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = closeStopSchema().safeParse(body);

  if (!result.success) {
    return Response.json(
      { error: "Invalid end time", details: formatIssues(result.error.issues) },
      { status: 400 },
    );
  }

  const stops = await readAllStops();
  const stop = stops.find((item) => item.id === id);

  if (!stop) {
    return Response.json({ error: `Stop ${id} was not found` }, { status: 404 });
  }

  if (stop.endTime !== null) {
    return Response.json({ error: `Stop ${id} is already closed` }, { status: 409 });
  }

  const endTimestamp = Date.parse(result.data.endTime);
  const startTimestamp = Date.parse(stop.startTime);

  if (endTimestamp <= startTimestamp) {
    return Response.json(
      { error: "End time must be strictly after start time" },
      { status: 400 },
    );
  }

  try {
    const closedStop = await closeStop(id, result.data.endTime);
    return Response.json(closedStop);
  } catch (error) {
    if (error instanceof StopAlreadyClosedError) {
      return Response.json({ error: error.message }, { status: 409 });
    }

    throw error;
  }
}

function formatIssues(issues: z.core.$ZodIssue[]) {
  return issues.map((issue) => {
    const field = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
    return `${field}${issue.message}`;
  });
}
