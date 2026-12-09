# AGENTS.md

## Project
Line Stop Log: a small web app for logging and summarizing production line stops in a pump factory.
Full requirements are in PROJECT_REQUIREMENTS.md. Read it before starting any task.

## Stack
- Next.js (App Router), React, TypeScript (strict)
- Zod for validation, Vitest for tests
- Persistence: JSON file. No external services or accounts. `npm install && npm run dev` must be enough to run the app.

## Domain
- Lines: Line 1, Line 2, Line 3
- Causes: Mechanical failure, Material shortage, Changeover, Quality issue, Planned maintenance, Other
- A stop has: line, start time, optional end time (empty = ongoing), cause, optional comment.

## Rules
- All reads and writes go through route handlers; the browser never touches the data file.
- Validate every input on the server with Zod. Client-side checks are only for convenience.
- Keep to the scope in PROJECT_REQUIREMENTS.md. Do not add login, edit/delete, real-time updates or other extras.
- Keep the code simple, typed and readable. No unnecessary libraries or abstractions.
- Business logic (duration, summary, validation) lives in separate pure functions so it can be tested.
- Write only a few meaningful tests, not many generated ones.

## Project structure
- app/: pages, UI and route handlers (API)
- components/: reusable React components
- lib/: business logic, validation and calculations (pure functions)
- data/: JSON file storage (data/stops.json)
- tests/: automated tests
- types/: shared TypeScript types and constants (types/stops.ts)

## Data model
- Types, lines and causes are already defined in types/stops.ts. Reuse them; do not redefine them elsewhere.
- Stop: id (number), line, startTime and endTime as ISO 8601 UTC strings, endTime = null means the stop is ongoing, cause, optional comment.
- data/stops.json holds the stops as an array; see the existing two examples for the format.

## Way of working
- Do only the step I ask for. Do not build other parts in advance.
- If a requirement is unclear or a decision is open (validation rules, ongoing stops in the summary), propose options with trade-offs and wait for my decision.
- Briefly explain what you created and why, so I can explain it myself later.
- Run the tests or the app after a change and report the result honestly, including failures.
- If you are unsure or made a mistake, say so.