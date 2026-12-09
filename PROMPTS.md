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

