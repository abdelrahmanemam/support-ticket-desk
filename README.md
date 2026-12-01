# Support Ticket Desk

A single-page React + TypeScript support queue using Vite, Redux Toolkit, React Redux, and plain CSS. Built for the
React & Redux Toolkit assessment in the neighboring PDF.

## Run

Requires Node.js 20.19+ and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

```sh
npm run build
npm test
npm run preview
```

`npm test` runs Vitest once. `npm run build` checks strict TypeScript before producing `dist/`.

## Behavior

The supplied in-memory API takes about 600 ms per call and randomly fails 20% of calls. Initial tickets and agents load
concurrently. Retry appears on load failure; repeated calls are blocked while loading. Ticket status and assignee
updates are optimistic and revert on failure. Deleting requires confirmation and successful server completion. A failed
create preserves the form draft.

Filters and theme persist in localStorage; blocked storage and corrupt values are tolerated. Tickets reset on reload by
design. The summary counts the whole queue; dropdowns and debounced search determine the visible cards. The last-sync
timestamp advances after successful initial loading and successful mutations.

## Structure

- `src/app`: store, typed hooks, safe persistence, theme Context.
- `src/features`: tickets, agents, filters, selectors and Vitest tests.
- `src/components`: ticket cards, filters, create form.
- `src/api/mockApi.ts` and `src/types.ts`: starter code transcribed from the PDF.
- `ANSWERS.md`: multiple-choice answers.
- `NOTES.md`: architecture and tradeoffs.
