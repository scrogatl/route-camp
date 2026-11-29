# route-camp

A self-hosted replacement for the trip-planning parts of Garmin BaseCamp: a POI library, routes
on real roads, plans, and GPX to and from a Garmin. Used for motorcycle rally planning in Georgia, USA.

**Read `docs/SPEC.md` before changing anything.** It is the design reference (data model, API, every UI
behaviour and why). Update it in the same commit as any change to behaviour, and update its test count.

## Layout

- `backend/` FastAPI + SQLAlchemy + SQLite (`app/`), tests in `backend/tests` (pytest, GraphHopper faked).
- `frontend/` Vite + plain TypeScript + MapLibre, no framework. Almost all UI is `src/main.ts`;
  `src/api.ts` is the typed client, `src/dialogs.ts` the in-page dialogs, `src/style.css` the look.
- `graphhopper/` routing image (`Dockerfile`, `router.sh`), config and the `fun` custom model. The router
  builds one graph from the regions chosen in the app; it and the backend share `data/routing/` (see SPEC
  section 5). `data/` (git-ignored) holds OSM extracts, graph caches, `routing/` and the SQLite database
  `data/db/route_camp.db`.

## Commands

Everything runs in Docker; the code is baked into the images, so rebuild after a change.

```bash
docker compose up -d --build                          # rebuild and restart (or name a service: backend, frontend)
docker compose exec -T backend python -m pytest -q    # backend tests; must pass
cd frontend && npx tsc --noEmit                       # type check; must be clean
```

App: http://localhost:5173 (nginx, proxies `/api`). API: http://localhost:8080 (docs at `/docs`).
Check UI changes in the built-in browser at `http://localhost:5173/?v=<anything new>` to skip the cache.

## The user's data is real

The database holds the user's own rally POIs, routes, plans and tags.

- Before anything that changes data (a schema change, an import, a test against the live app), back up:
  `cp data/db/route_camp.db data/db/route_camp.db.bak-<what>-$(date +%Y%m%d-%H%M%S)`.
- Never delete or alter the user's POIs, routes, plans, tags or settings unless asked. Test items get a
  `zz-` prefix, and only those may be deleted afterwards.
- Report every change to user data, including settings changed and put back during a test.

## Rules learned the hard way

- **Stop order belongs to the user.** Nothing reorders or recalculates a route on its own. Optimize is a
  review the user accepts or rejects; "create route in this order" keeps exactly that order.
- **No `alert`, `confirm` or `prompt`.** The browser pane blocks them. Use `dialogs.ts`: `showMessage`,
  `askConfirm`, `askText`, `askDecision`, `showUndo`.
- **Folders are tags.** An item can be in many folders; there is no folder table.
- **Never set CSS `position` on a MapLibre marker element.** It breaks marker placement.
- **Blue and orange only, no red/green pairs** (colour blindness). Use the CSS variables in `style.css`.
- Build DOM with the `h()` helper, which sets user text as text, never HTML.
- Schema changes: only add **nullable** columns (startup adds them automatically). Anything more needs
  Alembic, which isn't set up.
- Drag and drop uses pointer events listened for on `window`; pointer capture is lost when a row moves.
- Changing a GraphHopper profile means deleting the folders in `data/graph-cache/` (root-owned, needs `sudo`).
- The routing region set is the user's choice too: if a test switches it, switch it back and delete the
  test's downloads and graphs. Rebuilding `backend` doesn't touch routing; rebuilding `graphhopper` restarts it.
- The browser pane pauses MapLibre's animations while it's hidden; show it to test map movement. The user
  may be using the app at the same time, so check the backend log before blaming a test for a data change.

## Git

- Small commits straight to `main`, with a plain message saying what changed for the user.
- **Never push without the user's go-ahead.** They say "push" when they want it.
- End commit messages with the `Co-Authored-By:` trailer the session asks for.
- **Every source file keeps its commit history in its license header**, newest first, inside the
  `BEGIN LICENSE HEADER` / `END LICENSE HEADER` block, in the file's own comment style (`#`, `//`, ` *`
  in CSS, or indented inside `<!-- -->` in HTML). Each commit adds its own line, without a hash, to every
  file it changes, in that same commit:

  ```
  # Commit history (date time tz | author <email> | message):
  #   2026-11-29 10:15:02 -0500 | Scott Rogers <scott@scottandrewrogers.com> | POI icons: choose an icon per POI
  #   2026-11-06 15:54:21 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 431d1ad | Garmin trip marks on GPX export
  ```

  The date is the time of committing (`date '+%Y-%m-%d %H:%M:%S %z'`), the author is the git user
  (`git config user.name` / `user.email`), and the message is the commit's first line. Older lines keep
  their hashes and are left as they are; files missing older lines are not backfilled. Put the heading
  line in the new form (`date time tz | author <email> | message`) when adding to a file. A new file gets
  the full header with its first line.

## Writing

The user reads the UI text, SPEC.md and replies. Keep them plain: short sentences, the user's own terms
(POI, stop, route, plan, folder; say POI, never "bonus"), and say what changed and what wasn't checked.
