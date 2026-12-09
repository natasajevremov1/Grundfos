# Technical Assignment — Digitalization Junior Developer

## At a glance

Build a small web application called **Line Stop Log** with Next.js and TypeScript, using AI coding agents as much as you like, and send us the code together with the prompts you used.

- **Time box:** 3 to 4 hours of work. Please stop there, even if something is unfinished. An honest note on what is missing is worth more to us than extra hours.
- **Deadline:** Friday 11th of December, 14:00.
- **Submit:** A link to a Git repository (GitHub, GitLab or similar).

You do not need a paid AI subscription. Any agent or assistant is fine, including free tiers, and the choice of tool is not part of the evaluation.

## The scenario

A pump factory runs three assembly lines. When a line stops, the shift team writes the stop on a paper sheet: when it started, when it ended, and why. At the end of the week someone types the sheets into Excel to see where the time went.

The team wants a simple web app instead. Operators log stops as they happen. The team lead opens a summary and sees at once which line lost the most time and which causes are behind it.

This is a real kind of problem for our team: small, focused tools that turn what happens on the shop floor into something people can act on.

## What to build

The app has three parts. All three are required; nothing else is.

### 1. Log a stop

A form to record a stop with:

- Line (Line 1, Line 2 or Line 3)
- Start time
- End time
- Cause
- Optional comment

A stop can be logged while it is still ongoing, so the end time may be empty.

### 2. See the stops

- A list of logged stops, newest first.
- Filters by line and date range.
- An ongoing stop can be closed from the list by giving it an end time.

### 3. See the summary

For the selected date range, display:

- Total downtime per line.
- Downtime per cause, sorted from largest to smallest.

Use either a table or a chart.

### Fixed list of causes

- Mechanical failure
- Material shortage
- Changeover
- Quality issue
- Planned maintenance
- Other

## Decisions you need to make

Two things are left open on purpose, because we want to see how you decide.

### Validation

What makes a stop invalid?

- Decide the validation rules.
- Enforce them on the server.
- List them in your README.

### Ongoing stops in the summary

Decide how a stop without an end time counts toward downtime, and explain your reasoning in the README.

### Seed data

Please seed the app with around 30 realistic stops across the three lines so it is not empty when we open it.

Generating seed data with AI is fine.

## Out of scope

The following are not required:

- Login and user roles
- Deployment
- Mobile layout
- Editing or deleting stops
- Real-time updates

A clean and usable screen is enough; we are not judging visual design.

## Technical constraints

- **Stack:** Next.js (App Router), React and TypeScript. This is the stack the role works in.
- **Server side:** Data is read and written through route handlers or server actions, with validation on the server. Do not keep the data only in the browser.
- **Persistence:** Your choice: SQLite, a JSON file, or in memory. No external services or accounts should be needed to run the app.
- **Tests:** A few automated tests on the logic you consider most likely to break. We prefer three meaningful tests to thirty generated ones.
- **Running it:** `npm install` and `npm run dev` must be enough. If anything else is needed, the README says so.
- **Libraries:** Use whatever you find sensible for UI, charts, validation or data access, and be ready to say why you picked them.

## Working with AI agents

We encourage you to build this with AI coding agents such as Claude Code, Cursor, GitHub Copilot or similar. Our team works this way every day, and we want to see how you do it.

The app is small on purpose. What interests us is how you get there:

- How you break the problem down.
- What context you give the agent.
- How you check what it produces.
- What you do when it gets something wrong.

So please do not tidy up your process for us. Clumsy prompts, dead ends and corrections are useful to see, and we do not grade prompt style. A session where you caught and fixed a mistake tells us more than one that looks perfect.

**One rule:** You must understand and be able to explain everything you submit. In the follow-up conversation we will ask you to walk us through the code.

## What to submit

| Item | What we expect |
|---|---|
| **Source code** | The repository with its Git history. Commit as you go and do not squash; the history shows us the order of your work. |
| **README.md** | How to run the app and the tests, your validation rules, your decision on ongoing stops, and any assumptions you made. |
| **PROMPTS.md or a prompts/ folder** | Every prompt you gave the AI, in the order you gave them, unedited. Name the tool and model you used. |
| **Agent configuration** | Any instruction or rules files you gave the agent (for example CLAUDE.md, AGENTS.md, Cursor rules), and any plan or spec you wrote for it. |
| **NOTES.md** | Half a page at most, see below. |

### About the prompt log

If your tool can export the full session (prompts and responses), include the raw export; that is the easiest for you and the most useful for us.

If it cannot, copy your prompts into `PROMPTS.md` as you work.

Include prompts from chat assistants you used on the side, for example to plan the approach or to understand an error.

