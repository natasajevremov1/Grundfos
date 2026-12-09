# AI Prompt Log

This file contains the prompts used during development, in chronological order.

For every AI interaction, record:
- Date/time
- Tool and model
- Exact prompt, without editing

Include prompts used with ChatGPT, GitHub Copilot and any other AI assistant.


## Tools used
- GitHub Copilot (agent mode in VS Code), model: Auto

## Prompt 1

- Tool: GitHub Copilot (agent mode, VS Code)
- Model: Auto (model selected automatically by GitHub Copilot Free)
- Date: 2026-12-09
- Prompt:

> Read AGENTS.md and PROJECT_REQUIREMENTS.md. Look at types/stops.ts and data/stops.json. Do only this step: install zod, and create a Zod schema in lib/ for creating a stop (line, startTime, endTime nullable, cause, optional comment), based on the constants already in types/stops.ts so the schema and the types cannot drift apart. Do not implement the validation rules yet, we will decide those next. Explain briefly what you created and why.

- Result: Zod installed as a dependency; created `stop-schema.ts` using `PRODUCTION_LINES` and `STOP_CAUSES` from `stops.ts`, plus a `CreateStopInput` type. `npm run lint` passed. Validation rules not added yet, as requested.

## Prompt 2

- Tool: GitHub Copilot Free (agent mode, VS Code)
- Model: Auto (model selected automatically by GitHub Copilot Free)
- Date: 2026-12-09
- Prompt:

> Read AGENTS.md and PROJECT_REQUIREMENTS.md. This prompt covers two steps, please do them in order and do not build any UI or tests yet.
>
> Step 1, validation and duration logic. Extend the Zod schema in lib/ with these rules, enforced on the server: line must be one of the three lines; startTime is required and must be a valid ISO date; endTime is optional (null = ongoing) but if present must be strictly after startTime; startTime and endTime must not be in the future; cause must be from the fixed list; comment is optional, max 500 characters. Also add a pure function in lib/ that computes the downtime of a stop within a date range: a stop without endTime counts until the end of the selected range or the current time, whichever is earlier, its start is clipped to the start of the range, and the result is never negative. Make "now" a parameter so it can be tested.
>
> Step 2, storage and API. Add a simple typed JSON-file storage layer for data/stops.json (read all stops, add a stop with the next id = highest existing id + 1, close a stop). Then add route handlers in app/api: create a stop (validated on the server), list stops newest first with optional filters by line and date range, and close an ongoing stop by giving an end time (same rules: after startTime, not in the future; a stop that is already closed cannot be closed again). Return clear error messages and proper HTTP status codes. I decided not to implement overlap checks between stops on the same line, so do not add them.
>
> When finished, run lint and `npx tsc --noEmit`, report the result honestly, explain briefly what you created in each step, and flag anything in my rules that is unclear or missing.

- Result: Extended `stop-schema.ts` with the validation rules and a close-stop schema; added `stop-duration.ts` (clipped downtime, `now` as a parameter); added `stops-storage.ts` (JSON read, add with next id, close stop, serialized writes); added route handlers GET/POST `/api/stops` and PATCH `/api/stops/{id}`. Lint and `tsc --noEmit` passed. No UI or tests yet. The agent noted that the date filter includes stops overlapping the range, timezone offsets are accepted, and file writes are simple (no atomic replacement). I tested the API manually with PowerShell (400 on invalid line and on end before start, 201 on a valid stop, 409 when closing an already closed stop).

## Prompt 3

- Tool: GitHub Copilot Free (agent mode, VS Code)
- Model: Auto (model selected automatically by GitHub Copilot Free)
- Date: 2026-12-10
- Prompt:

> In lib/stop-schema.ts, add custom error messages for the line and cause enums, so the API returns a readable message listing the allowed values.

- Result: Added readable enum errors in `stop-schema.ts`: the line message lists Line 1, Line 2 and Line 3, the cause message lists all causes. Both are derived from `PRODUCTION_LINES` and `STOP_CAUSES`. Lint and `tsc --noEmit` passed. Reason for the prompt: while testing, the API error message for an invalid line was hard to read.