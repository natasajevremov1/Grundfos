import { promises as fs } from "node:fs";
import path from "node:path";

import { z } from "zod";

import { PRODUCTION_LINES, STOP_CAUSES, type Stop } from "@/types/stops";

const dataFilePath = path.join(process.cwd(), "data", "stops.json");

const storedStopSchema = z.object({
  id: z.number().int().positive(),
  line: z.enum(PRODUCTION_LINES),
  startTime: z.iso.datetime({ offset: true }),
  endTime: z.union([z.iso.datetime({ offset: true }), z.null()]),
  cause: z.enum(STOP_CAUSES),
  comment: z.string().max(500).optional(),
});

const storedStopsSchema = z.array(storedStopSchema);

let writeQueue: Promise<void> = Promise.resolve();

export async function readAllStops(): Promise<Stop[]> {
  const contents = await fs.readFile(dataFilePath, "utf8");
  return storedStopsSchema.parse(JSON.parse(contents));
}

export async function addStop(input: Omit<Stop, "id">): Promise<Stop> {
  return mutateStops(async (stops) => {
    const nextId = stops.reduce((highest, stop) => Math.max(highest, stop.id), 0) + 1;
    const stop: Stop = { id: nextId, ...input };
    await fs.writeFile(dataFilePath, JSON.stringify([...stops, stop], null, 2), "utf8");
    return stop;
  });
}

export class StopAlreadyClosedError extends Error {
  constructor(id: number) {
    super(`Stop ${id} is already closed`);
    this.name = "StopAlreadyClosedError";
  }
}

export async function closeStop(id: number, endTime: string): Promise<Stop | null> {
  return mutateStops(async (stops) => {
    const stop = stops.find((item) => item.id === id);

    if (!stop) {
      return null;
    }

    if (stop.endTime !== null) {
      throw new StopAlreadyClosedError(id);
    }

    const closedStop: Stop = { ...stop, endTime };
    const updatedStops = stops.map((item) => item.id === id ? closedStop : item);
    await fs.writeFile(dataFilePath, JSON.stringify(updatedStops, null, 2), "utf8");
    return closedStop;
  });
}

async function mutateStops<T>(mutation: (stops: Stop[]) => Promise<T>): Promise<T> {
  const operation = writeQueue.then(async () => mutation(await readAllStops()));
  writeQueue = operation.then(() => undefined, () => undefined);
  return operation;
}
