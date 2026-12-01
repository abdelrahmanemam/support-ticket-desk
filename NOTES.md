# Design notes

## 1. Where state lives

Redux holds tickets, agents, filters, request status, errors, and the last successful sync time. These values are shared
across the workspace. Tickets use an entity adapter so updating one entity preserves other ticket references. Filters
are persisted, but server tickets are always fetched again after reload.

The theme lives in Context because it is a small app-wide presentation preference. Form drafts, touched fields, delete
confirmation, the search input before its debounce, and the clock tick live in component state because they belong to a
specific interaction. The generic debounce hook clears its timeout when its value changes or it unmounts.

## 2. Optimistic updates and rollback

When an update starts, the pending reducer stores the ticket's previous value and the request ID, then applies the
requested status or assignee immediately. Both controls and deletion are disabled for that ticket while its request is
pending. A thunk condition also blocks duplicate requests, including calls made before React has repainted.

Success replaces the entity with the server result and records the sync time. Failure restores the saved ticket and
displays a dismissible message. The request ID check prevents an old response from rolling back a newer update. Other
tickets can still be edited concurrently. Delete waits for confirmation and server success before removing an entity;
create keeps the draft if saving fails.

## 3. Memoized selectors

The filter selector reads the entity adapter's stable ticket list and the filter slice. It only recomputes when those
inputs change. Search compares normalized text against both title and description. A separate selector counts all
tickets per status, so the summary consistently describes the entire queue.

Without memoization, filtering would allocate a new array after unrelated state changes and cause unnecessary list
renders. Each memoized card receives just a stable string ID and subscribes to its own entity and request state, so
changing a different ticket preserves its props and selected references.

## 4. With more time

I would add browser-level tests for keyboard navigation, form validation, persistence, and failed optimistic updates.
The current unit tests cover reducer rollback, reference stability, filtering, concurrent initialization,
duplicate-request prevention, and retry recovery. I would also work with the API owner on server-side version checks
before supporting simultaneous edits from multiple users.
