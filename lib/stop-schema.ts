import { z } from "zod";

import { PRODUCTION_LINES, STOP_CAUSES } from "@/types/stops";

export const createStopSchema = z.object({
  line: z.enum(PRODUCTION_LINES),
  startTime: z.string(),
  endTime: z.string().nullable(),
  cause: z.enum(STOP_CAUSES),
  comment: z.string().optional(),
});

export type CreateStopInput = z.infer<typeof createStopSchema>;
