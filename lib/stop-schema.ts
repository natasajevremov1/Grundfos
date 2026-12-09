import { z } from "zod";

import { PRODUCTION_LINES, STOP_CAUSES } from "@/types/stops";

const isoDateTime = z.iso.datetime({ offset: true });

export function createStopSchema(now = new Date()) {
  return z
    .object({
      line: z.enum(
        PRODUCTION_LINES,
        `Line must be one of: ${PRODUCTION_LINES.join(", ")}`,
      ),
      startTime: isoDateTime,
      endTime: z
        .union([isoDateTime, z.null(), z.literal("")])
        .optional(),
      cause: z.enum(
        STOP_CAUSES,
        `Cause must be one of: ${STOP_CAUSES.join(", ")}`,
      ),
      comment: z.string().max(500, "Comment must be 500 characters or fewer").optional(),
    })
    .superRefine((value, context) => {
      const startTimestamp = Date.parse(value.startTime);
      const nowTimestamp = now.getTime();

      if (startTimestamp > nowTimestamp) {
        context.addIssue({
          code: "custom",
          path: ["startTime"],
          message: "Start time cannot be in the future",
        });
      }

      if (value.endTime === undefined || value.endTime === null || value.endTime === "") {
        return;
      }

      const endTimestamp = Date.parse(value.endTime);

      if (endTimestamp <= startTimestamp) {
        context.addIssue({
          code: "custom",
          path: ["endTime"],
          message: "End time must be strictly after start time",
        });
      }

      if (endTimestamp > nowTimestamp) {
        context.addIssue({
          code: "custom",
          path: ["endTime"],
          message: "End time cannot be in the future",
        });
      }
    })
    .transform((value) => ({
      ...value,
      endTime: value.endTime === "" || value.endTime === undefined
        ? null
        : value.endTime,
    }));
}

export const closeStopSchema = (now = new Date()) =>
  z.object({
    endTime: isoDateTime.refine(
      (value) => Date.parse(value) <= now.getTime(),
      "End time cannot be in the future",
    ),
  });

export type CreateStopInput = z.infer<ReturnType<typeof createStopSchema>>;
export type CloseStopInput = z.infer<ReturnType<typeof closeStopSchema>>;
