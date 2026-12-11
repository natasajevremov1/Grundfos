# Line Stop Log

A small web app for a pump factory with three assembly lines. Operators log line stops as they happen, and the team lead opens a summary to see which line lost the most time and which causes are behind it.

Built with Next.js (App Router), React and TypeScript. Zod for validation, Vitest for tests, data stored in a JSON file.

## Run it

Requirements: Node.js v24.16.0.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # runs the automated tests
```

No external services or accounts are needed. The app starts with 30 seeded stops in `data/stops.json`.

## What the app does

- **Log a stop** (`/`): line, start time, optional end time (empty = ongoing), cause, optional comment.
- **Stops** (`/stops`): list of stops, newest first, filter by line and date range. An ongoing stop can be closed by giving it an end time.
- **Summary** (`/summary`): for the selected date range, total downtime per line and downtime per cause, sorted from largest to smallest.

## Validation rules

All rules are enforced on the server (Zod schema in `lib/stop-schema.ts`). The forms only show the messages returned by the server.

- Line must be one of Line 1, Line 2, Line 3.
- Cause must be one of: Mechanical failure, Material shortage, Changeover, Quality issue, Planned maintenance, Other.
- Start time is required and must be a valid ISO date.
- End time is optional (`null` = ongoing). If present, it must be strictly after the start time.
- Start and end time must not be in the future.
- Comment is optional, maximum 500 characters.
- Closing a stop: the same time rules apply. A stop that is already closed cannot be closed again (HTTP 409).

## Ongoing stops in the summary

A stop without an end time counts as downtime until **the end of the selected date range or the current time, whichever is earlier**. Its start is cut to the start of the range, and time outside the range is never counted.

Why: the line is really stopped while the stop is open, so ignoring it would show a smaller loss than the real one. Counting past "now" or past the selected range would invent downtime that has not happened yet or that is outside the period being analysed.

Example: a stop open since 8 December, summary for 8 to 11 December, today is 10 December. The stop counts until now (10 December), not until 11 December. For a range that ended on 9 December, it counts only until the end of 9 December.

## Assumptions and limits

- Data is stored in `data/stops.json`. Writes are serialized, but the file is written directly (no atomic replace). Fine for a small tool, not for several servers.
- The date filter includes every stop that **overlaps** the selected range, not only stops that start inside it.
- Time zones: forms use the browser's local time and the data is stored in UTC (ISO 8601). Date filters treat a selected calendar date as a **local day**: the app sends 00:00:00.000 through 23:59:59.999 for that local date, then converts those boundaries to UTC ISO timestamps before calling the API.
- Stops on the same line are **not** checked for overlap. This is a known gap, not an oversight.
- A new stop gets id = highest existing id + 1.
- An empty comment is omitted from the create-stop request (`comment` is left undefined), so `data/stops.json` does not contain a `comment` property for that stop. The stops table displays `-` when a comment is missing.
- Out of scope, as in the brief: login and roles, editing or deleting stops, deployment, mobile layout, real-time updates.

More ideas for the next step are in `NOTES.md`.

## Project structure

```
app/          pages and API route handlers
components/   React components (StopForm, StopList, SummaryView)
lib/          validation, duration and summary logic, JSON storage
data/         stops.json (seed data)
tests/        Vitest tests
types/        shared types and constants (lines, causes)
prompts/      history from claude ai
```

## API

- `GET /api/stops?line=&from=&to=` list of stops, newest first (`from` and `to` are full ISO datetimes)
- `POST /api/stops` create a stop
- `PATCH /api/stops/{id}` close an ongoing stop
- `GET /api/summary?from=&to=` downtime per line and per cause

Routes do not open the JSON file themselves. They go through `lib/stops-storage.ts`.

## Tests

3 tests in `tests/stop-summary.test.ts` cover the logic most likely to break: clipping a stop to the selected range, ongoing stops (until range end or now, with `now` passed as a parameter), and sorting of causes.

## Libraries

- **Zod**: one schema validates input on the server and keeps the allowed values tied to the shared constants.
- **Vitest**: small and fast, pinned to 3.2.4 for compatibility with the project's Node 20 types.
- No UI or chart libraries: plain HTML tables and CSS were enough.

## Working with AI

Tool: GitHub Copilot Free (agent mode in VS Code, model: Auto). All prompts are in history, agent rules are in `AGENTS.md`, and my notes (time spent, mistakes, what I wrote by hand, what is unfinished) are in `NOTES.md`. I also used Claude (chat) on the side for planning and explanations; `prompts/claude_chat.md`