# Development Notes

## Actual Time Spent
_To be completed at the end._

## AI Mistakes and Corrections
- While testing the API manually, the validation error for an invalid line was hard to read (the message showed "Invalidoption" with no space). I first suspected the route handler, read `route.ts` and saw that it only joins the field path and the message, so it was not the cause. I then asked the agent to add custom, readable enum messages in `stop-schema.ts` (Prompt 3) and re-tested: the message now lists the allowed lines and causes.

The agent pinned Vitest to version 3.2.4 for compatibility with the project's Node 20 type definitions. I kept it, because I did not need a newer version for three simple tests.

## Manual Changes
Before involving the agent, I created the folder structure, the types in types/stops.ts and two example records in data/stops.json by hand, so the agent would build on a model I had designed and understood myself.
- I tested the API manually from the terminal (PowerShell, Invoke-RestMethod): list and filter by line, an invalid line (400), end before start (400), a valid stop (201 with the next id), and closing an already closed stop (409). I checked that invalid requests were not written to data/stops.json and restored the original data with `git checkout data/stops.json` after each round. I also checked the summary endpoint against my own calculation (e.g. 90 minutes for the closed stop on Line 1, and the ongoing stop counting until "now").
- I wrote the stop form (components/StopForm.tsx and app/page.tsx) myself. I tested it in the browser: a valid stop is saved, and server validation errors (end before start, future time) are shown under the form.

## Unfinished Work and Next Steps
Filtering by line and date is currently implemented directly within the GET route, rather than in the data layer. This is not an error—the routes do not interact with the file directly—but a cleaner structure would involve extracting this logic into a function within `lib/`.