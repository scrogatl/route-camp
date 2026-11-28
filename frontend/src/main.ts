// BEGIN LICENSE HEADER
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Scott Rogers <scott@scottandrewrogers.com>
//
// Part of route-camp. Licensed under the Apache License, Version 2.0;
// see the LICENSE and NOTICE files in the repository root.
// Redistributions must retain this notice and the NOTICE file.
//
// Commit history (date time tz | author <email> | commit | message):
//   2026-11-06 15:54:21 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 431d1ad | Garmin trip marks on GPX export, GPX without the track, MyRoute-app Lock Route note
//   2026-11-06 11:58:35 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 0f72aa4 | Select several routes for the toolbar; scroll room in the sidebar
//   2026-11-06 11:34:33 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 94cc64e | Rename routes, and one toolbar for the selected route
//   2026-11-06 11:08:01 -0500 | Scott Rogers <scott@scottandrewrogers.com> | df9c886 | Print the route table on half a landscape letter page
//   2026-11-06 10:59:13 -0500 | Scott Rogers <scott@scottandrewrogers.com> | f9b12e3 | Duplicate a route, and a route table with arrival times
//   2026-11-06 10:24:11 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 87c7864 | Show miles and point totals on routes and plans
//   2026-11-06 06:20:07 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 108a72d | Add time at each stop: a default for all stops and a bonus's own minutes
//   2026-11-06 04:18:16 -0500 | Scott Rogers <scott@scottandrewrogers.com> | ecc61b2 | Start POI folders collapsed on every page load
//   2026-11-06 04:16:06 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 396904b | Scroll to a newly created route and open its folder
//   2026-11-06 03:48:44 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 72ce35b | Select bonuses by typing or pasting a list of codes
//   2026-11-06 03:39:13 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 90877b7 | Drag route stops into place, move by position number, tag a route's stops
//   2026-11-05 18:10:22 -0500 | Scott Rogers <scott@scottandrewrogers.com> | c781a84 | Bonuses table, ordered Selected list, and create a route in that order
//   2026-11-05 18:02:37 -0500 | Scott Rogers <scott@scottandrewrogers.com> | dfd0e74 | Adopt the rally-route-finder look: cards, header, blue/orange palette
//   2026-11-05 17:42:06 -0500 | Scott Rogers <scott@scottandrewrogers.com> | eff04e1 | Add tags and stops to existing routes
//   2026-11-05 17:36:10 -0500 | Scott Rogers <scott@scottandrewrogers.com> | dd792a2 | Show route time and stops; tick routes to tag them together
//   2026-11-05 17:27:42 -0500 | Scott Rogers <scott@scottandrewrogers.com> | a68f022 | Drag to resize the sidebar
//   2026-11-05 17:11:38 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 8b05a5a | Delete a folder's POIs (ticked ones, or all) with a confirm
//   2026-11-05 17:09:59 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 22df044 | Keep the user's stop order; recalc after reordering instead of optimizing
//   2026-11-05 17:07:59 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 88bba4f | Route from a folder, optimize review, stop editing, show and plans
//   2026-11-05 16:57:47 -0500 | Scott Rogers <scott@scottandrewrogers.com> | e84145d | Default map labels to name only
//   2026-11-05 16:36:27 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 06a9bb5 | Draw POI labels as DOM labels from zoom 9
//   2026-11-05 16:34:24 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 34d214e | Use the basemap's Noto Sans glyphs for POI labels
//   2026-11-05 16:31:47 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 3a57cfb | Larger POI markers with name and score labels
//   2026-11-05 16:31:41 -0500 | Scott Rogers <scott@scottandrewrogers.com> | f40e901 | Show and edit POI scores in the POI list
//   2026-11-05 16:31:14 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 30cb6a0 | Undo bar after untag all
//   2026-11-05 16:30:51 -0500 | Scott Rogers <scott@scottandrewrogers.com> | e4e2549 | Select / unselect all POIs in a folder
//   2026-11-05 16:18:11 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 24b208b | Add tag all / untag all to POI folders
//   2026-11-05 16:05:14 -0500 | Scott Rogers <scott@scottandrewrogers.com> | b6bd2fa | Group POIs and routes into tag folders; collapsible sections
//   2026-11-05 14:26:38 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 487ddb8 | Replace native dialogs with in-page ones; add Clear map
//   2026-11-05 13:54:45 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 40b262d | Add plans UI, GPX track import report and replace confirmation
//   2026-11-05 13:19:21 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 59d49ae | Fix frontend startup, checkbox layout and route drawing
//   2026-11-05 13:14:25 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 6223ce0 | Add Vite + MapLibre frontend
// END LICENSE HEADER
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import "./style.css";
import { findSymbol, symbolOptions } from "./symbols";
import { askConfirm, askDecision, askForm, askText, hideUndo, showMessage, showUndo, type FormField } from "./dialogs";
import {
  api,
  type ImportSummary,
  type RallyImportSummary,
  type LonLat,
  type OptimizePreview,
  type OrderSummary,
  type Plan,
  type POI,
  type POIFields,
  type Profile,
  type Regions,
  type Route,
} from "./api";

// Minimal app state. The server is the source of truth; refresh() reloads everything after each change.
const state = {
  pois: [] as POI[],
  routes: [] as Route[],
  plans: [] as Plan[],
  selected: [] as number[], // POI ids in the order they were ticked (= route order)
  selectedRoutes: [] as number[], // selected route ids: the Routes toolbar acts on these
  shownRouteId: null as number | null,
  shownPlanId: null as number | null,
};

const expandedRoutes = new Set<number>(); // routes whose stops are listed when selected
// Routes whose stops were reordered since their line was last calculated. Kept in memory only; after a
// reload a route without a line simply reads "not calculated".
const staleRoutes = new Set<number>();

function $<T extends HTMLElement = HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

// Small DOM helper so user-supplied names are set as text, never as HTML.
function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Record<string, unknown> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2), value as EventListener);
    } else if (key.startsWith("aria-") || key.startsWith("data-")) {
      node.setAttribute(key, String(value));
    } else {
      Reflect.set(node, key, value);
    }
  }
  node.append(...children);
  return node;
}

function notify(message: string): void {
  void showMessage(message);
}

async function run(action: () => Promise<void>): Promise<void> {
  hideUndo(); // any new action ends the chance to undo the previous one
  try {
    await action();
  } catch (err) {
    notify(err instanceof Error ? err.message : String(err));
  }
}

function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  return minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`;
}

const formatMiles = (metres: number): string => `${(metres / 1609.344).toFixed(1)} mi`;

const formatPoints = (points: number): string => points.toLocaleString("en-US");

// Points for a set of stops. Each POI counts once, so Rally HQ at both ends (or a POI on two routes) isn't doubled.
function pointsFor(poiIds: number[]): number {
  return [...new Set(poiIds)].reduce((sum, id) => sum + (state.pois.find((p) => p.id === id)?.score ?? 0), 0);
}

const pointsText = (poiIds: number[]): string => `${formatPoints(pointsFor(poiIds))} points`;

// Total time with the stop part, e.g. "10 h 49 min (1 h 20 min at stops)". Drive time alone when no stop time.
function formatTotal(driveSeconds: number, stopSeconds: number): string {
  if (stopSeconds <= 0) return formatDuration(driveSeconds);
  return `${formatDuration(driveSeconds + stopSeconds)} (${formatDuration(stopSeconds)} at stops)`;
}

// The longer form for a single route: "9 h 29 min driving + 1 h 20 min at 16 stops = 10 h 49 min".
function timeBreakdown(route: Route): string {
  if (route.time_s == null) return "";
  const counted = countedStops(route.poi_ids);
  if (route.stop_s <= 0) return `${formatDuration(route.time_s)} driving`;
  return `${formatDuration(route.time_s)} driving + ${formatDuration(route.stop_s)} at ${counted} stop${counted === 1 ? "" : "s"} = ${formatDuration(route.time_s + route.stop_s)}`;
}

// Default minutes at each stop (from /api/settings). A POI's own stop_minutes overrides it.
let defaultStopMinutes = 5;
// Rally start, minutes after midnight (from /api/settings), for the route table's arrival times.
let startMinutes = 8 * 60;

// Minutes at one stop, as the backend counts them (app/stop_time.py): the POI's own minutes, else the
// default, except the first and last stops (Rally HQ), which count only with their own minutes.
function stopMinutesAt(poiIds: number[], index: number): number {
  const poi = state.pois.find((p) => p.id === poiIds[index]);
  if (poi?.stop_minutes != null) return poi.stop_minutes;
  return index === 0 || index === poiIds.length - 1 ? 0 : defaultStopMinutes;
}

function countedStops(poiIds: number[]): number {
  return poiIds.filter((_, index) => stopMinutesAt(poiIds, index) > 0).length;
}

function stopSecondsFor(poiIds: number[]): number {
  return 60 * poiIds.reduce((sum, _, index) => sum + stopMinutesAt(poiIds, index), 0);
}

const formatMinutes = (minutes: number): string => `${Number.isInteger(minutes) ? minutes : minutes.toFixed(1)} min`;

// Route row summary: distance, driving time and stop count. Imported GPX tracks have no time until calculated.
function routeStats(route: Route): string {
  const stops = `${route.poi_ids.length} stop${route.poi_ids.length === 1 ? "" : "s"}`;
  if (route.distance_m == null) return `${stops} · ${pointsText(route.poi_ids)}, not calculated`;
  const time = route.time_s == null ? "no time (GPX track)" : formatTotal(route.time_s, route.stop_s);
  return `${formatMiles(route.distance_m)} · ${time} · ${stops} · ${pointsText(route.poi_ids)}`;
}

function routeSummary(route: Route): string {
  if (route.distance_m == null || !route.geometry) return `${route.name}: not calculated yet.`;
  const origin = route.geometry_source === "imported" ? "GPX track" : route.profile;
  const time = route.time_s == null ? "no time" : timeBreakdown(route);
  return `${route.name} (${origin}): ${formatMiles(route.distance_m)}, ${time}, ${pointsText(route.poi_ids)}`;
}

function orderTotals(order: OrderSummary): string {
  if (order.distance_m == null) return "no distance (GraphHopper unavailable)";
  const time = order.time_s == null ? "no time" : formatDuration(order.time_s);
  return `${formatMiles(order.distance_m)}, ${time}`;
}

// Replaces the route summary under the Routes section (text, or nodes for the plan legend).
function setSummary(...content: (Node | string)[]): void {
  $("route-summary").replaceChildren(...content);
}

function planTotals(plan: Plan): string {
  if (plan.routes_total === 0) return "no routes yet";
  const poiIds = plan.route_ids.flatMap((id) => state.routes.find((r) => r.id === id)?.poi_ids ?? []);
  const parts = [formatMiles(plan.distance_m), pointsText(poiIds)];
  if (plan.routes_with_time === 0) {
    parts.push("no time");
  } else {
    parts.push(formatTotal(plan.time_s, plan.stop_s) + (plan.routes_with_time < plan.routes_total ? " (partial)" : ""));
  }
  const missing = plan.routes_total - plan.routes_with_distance;
  if (missing > 0) parts.push(`${missing} not calculated`);
  return parts.join(" · ");
}

function importMessage(summary: ImportSummary): string {
  const names = (status: ImportSummary["routes"][number]["status"]) =>
    summary.routes
      .filter((r) => r.status === status)
      .map((r) => (r.kind === "track" ? `${r.name} (track)` : r.name));
  const created = names("created");
  const matched = names("matched");
  return [
    `POIs: ${summary.pois_created} new, ${summary.pois_matched} already there.`,
    ...newPoisFolder(summary.tag),
    `Routes: ${summary.routes_created} new${created.length ? ` (${created.join(", ")})` : ""}, ` +
      `${summary.routes_matched} already imported${matched.length ? ` (${matched.join(", ")})` : ""}.`,
  ].join("\n");
}

function rallyImportMessage(summary: RallyImportSummary): string {
  const created = summary.created.length ? ` (${summary.created.slice(0, 10).join(", ")}${summary.created.length > 10 ? ", …" : ""})` : "";
  return [
    `Rally CSV: ${summary.rows} POI${summary.rows === 1 ? "" : "s"}.`,
    `POIs: ${summary.pois_created} new${created}, ${summary.pois_matched} already there.`,
    `${summary.pois_updated} of those got new points or a state.`,
    ...newPoisFolder(summary.tag),
  ].join("\n");
}

// Every new POI from an import is tagged with the file's name, so it has a folder of its own.
function newPoisFolder(tag: string | null): string[] {
  return tag ? [`The new POIs are in the "${tag}" folder (tagged with the file's name).`] : [];
}

// Calculating or optimizing over an imported GPX track replaces it, so ask first.
async function confirmReplaceImported(route: Route, action: string): Promise<boolean> {
  if (route.geometry_source !== "imported") return true;
  return askConfirm(`"${route.name}" has an imported GPX track. ${action} replaces that track. Continue?`);
}

// Asks for comma-separated tags; null when cancelled.
async function askTags(current: string[]): Promise<string[] | null> {
  const input = await askText("Tags, comma separated?", current.join(", "));
  if (input === null) return null;
  return input.split(",").map((t) => t.trim()).filter(Boolean);
}

const emptyLine = { type: "FeatureCollection", features: [] } as { type: "FeatureCollection"; features: never[] };

// --- Collapsed state --------------------------------------------------------

// Collapsed sections and folders are remembered per browser. Storage can be unavailable (private
// window, blocked site data), in which case the state simply lasts for this page view.
const COLLAPSED_KEY = "route-camp.collapsed";

function loadCollapsed(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(COLLAPSED_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((key): key is string => typeof key === "string") : [];
  } catch {
    return [];
  }
}

const collapsed = new Set<string>(loadCollapsed());

function setCollapsed(key: string, value: boolean): void {
  if (value) collapsed.add(key);
  else collapsed.delete(key);
  try {
    localStorage.setItem(COLLAPSED_KEY, JSON.stringify([...collapsed]));
  } catch {
    // Not stored; the change still applies to this page view.
  }
}

// POI folders start collapsed on every page load (there can be well over a hundred POIs); opening one lasts
// for this page view only. Other folders and the sections keep their remembered state. Keys stored by
// earlier versions for POI folders are dropped.
const openPoiFolders = new Set<string>();
const isPoiFolder = (key: string): boolean => key.startsWith("poi/");
if ([...collapsed].some(isPoiFolder)) {
  for (const key of [...collapsed].filter(isPoiFolder)) setCollapsed(key, false);
}

function isFolderCollapsed(key: string): boolean {
  return isPoiFolder(key) ? !openPoiFolders.has(key) : collapsed.has(key);
}

function setFolderCollapsed(key: string, value: boolean): void {
  if (!isPoiFolder(key)) setCollapsed(key, value);
  else if (value) openPoiFolders.delete(key);
  else openPoiFolders.add(key);
}

// POI folders hidden from the map, by tag ("" is Untagged). A POI is drawn when any of its folders is shown,
// or when it is selected or a stop of the route on the map. Remembered per browser, so a set of folders
// to work with survives a reload; a folder made later starts shown.
const HIDDEN_KEY = "route-camp.hidden-folders";
const hiddenPoiFolders = new Set<string>(loadHiddenFolders());

function loadHiddenFolders(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(HIDDEN_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((tag): tag is string => typeof tag === "string") : [];
  } catch {
    return [];
  }
}

function saveHiddenFolders(): void {
  try {
    localStorage.setItem(HIDDEN_KEY, JSON.stringify([...hiddenPoiFolders]));
  } catch {
    // Not stored; the choice still applies to this page view.
  }
}

const poiFolders = (poi: POI): string[] => (poi.tags.length ? poi.tags : [""]);

function isPoiOnMap(poi: POI, stops: Map<number, string>): boolean {
  return state.selected.includes(poi.id) || stops.has(poi.id) || poiFolders(poi).some((tag) => !hiddenPoiFolders.has(tag));
}

// Shows or hides POI folders on the map. `only` shows just these folders and hides every other.
function setFoldersShown(tags: string[], shown: boolean, only = false): void {
  if (only) {
    hiddenPoiFolders.clear();
    for (const poi of state.pois) for (const tag of poiFolders(poi)) hiddenPoiFolders.add(tag);
  }
  for (const tag of tags) {
    if (shown) hiddenPoiFolders.delete(tag);
    else hiddenPoiFolders.add(tag);
  }
  saveHiddenFolders();
  renderPois();
  renderMarkers();
}

// --- Map --------------------------------------------------------------------

const config = await api.config();
const map = new maplibregl.Map({
  container: "map",
  style: config.map_style_url,
  center: [-83.6, 32.9], // Georgia, USA; the default region
  zoom: 6,
});

// Map controls, top left (the labels box is top right): zoom in / out, a compass that shows the bearing and
// turns the map back to north up (and flat) when clicked, fit to the POIs on the map, and full screen.
// Right-drag (or ctrl-drag) rotates and tilts the map; the compass undoes it. Scale bar in miles, bottom left.
map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-left");
map.addControl(
  {
    onAdd: () =>
      h("div", { className: "maplibregl-ctrl maplibregl-ctrl-group" },
        h("button", {
          type: "button",
          className: "map-fit",
          title: "Fit the map to the POIs on it",
          "aria-label": "Fit the map to the POIs on it",
          onclick: () => {
            const stops = stopLabels();
            fitTo(state.pois.filter((poi) => isPoiOnMap(poi, stops)).map((poi): LonLat => [poi.lon, poi.lat]));
          },
        }, "⤢")),
    onRemove: () => undefined,
  },
  "top-left",
);
map.addControl(new maplibregl.FullscreenControl(), "top-left");
map.addControl(new maplibregl.ScaleControl({ unit: "imperial" }), "bottom-left");

// The route layer is added once the style is ready. Not awaited, so a slow or failing basemap
// style never blocks the sidebar and markers.
let pendingRoute: Route | null = null;

map.on("style.load", () => {
  map.addSource("route", { type: "geojson", data: emptyLine });
  map.addLayer({
    id: "route-line",
    type: "line",
    source: "route",
    layout: { "line-join": "round", "line-cap": "round" },
    paint: { "line-color": "#1f5fbf", "line-width": 4 },
  });
  map.addSource("preview", { type: "geojson", data: emptyLine });
  map.addLayer({
    id: "preview-line",
    type: "line",
    source: "preview",
    layout: { "line-join": "round", "line-cap": "round" },
    paint: { "line-color": "#e07b00", "line-width": 4, "line-dasharray": [2, 2] },
  });
  map.addSource("plan", { type: "geojson", data: emptyLine });
  map.addLayer({
    id: "plan-lines",
    type: "line",
    source: "plan",
    layout: { "line-join": "round", "line-cap": "round" },
    paint: { "line-color": ["get", "color"], "line-width": 5, "line-opacity": 0.85 },
  });
  if (pendingRoute) showRoute(pendingRoute);
});

let markers: maplibregl.Marker[] = [];

// POI labels are DOM elements shown only from LABEL_MIN_ZOOM, so the state-wide view stays uncluttered.
// (A MapLibre symbol layer was tried first; in the browser pane it stalled the basemap style.)
type LabelMode = "both" | "name" | "score" | "none";
const LABEL_KEY = "route-camp.labels";
const LABEL_MODES: LabelMode[] = ["both", "name", "score", "none"];
const LABEL_MIN_ZOOM = 9;
// Name only by default: imported rally POI names already end in their score ("TALU 669").
const DEFAULT_LABEL_MODE: LabelMode = "name";

function loadLabelMode(): LabelMode {
  try {
    const stored = localStorage.getItem(LABEL_KEY);
    return LABEL_MODES.find((mode) => mode === stored) ?? DEFAULT_LABEL_MODE;
  } catch {
    return DEFAULT_LABEL_MODE;
  }
}

let labelMode = loadLabelMode();

function labelFor(poi: POI): string {
  const showName = labelMode === "name" || labelMode === "both";
  const showScore = (labelMode === "score" || labelMode === "both") && poi.score != null;
  if (showName && showScore) return `${poi.name} · ${poi.score}`;
  if (showName) return poi.name;
  return showScore ? String(poi.score) : "";
}

function updateLabelVisibility(): void {
  $("map").classList.toggle("show-labels", map.getZoom() >= LABEL_MIN_ZOOM);
}
map.on("zoom", updateLabelVisibility);
updateLabelVisibility();

// Stops of the route on the map, numbered by position ("2" or "2,5" when the POI appears twice).
function stopLabels(): Map<number, string> {
  const positions = new Map<number, number[]>();
  const route = state.routes.find((r) => r.id === state.shownRouteId);
  route?.poi_ids.forEach((poiId, index) => positions.set(poiId, [...(positions.get(poiId) ?? []), index + 1]));
  return new Map([...positions].map(([poiId, numbers]) => [poiId, numbers.join(",")]));
}

function renderMarkers(): void {
  markers.forEach((marker) => marker.remove());
  const stops = stopLabels();
  renderPoiVisibility(); // its count changes with the selection and the shown route, as the markers do
  markers = state.pois.filter((poi) => isPoiOnMap(poi, stops)).map((poi) => {
    const stop = stops.get(poi.id);
    // A ticked POI that is not a stop of the shown route shows its place in the selection order.
    const order = state.selected.indexOf(poi.id) + 1;
    const classes = ["marker"];
    const symbol = findSymbol(poi.symbol);
    if (order) classes.push("selected");
    if (stop) classes.push("stop");
    else if (order) classes.push("numbered");
    else if (symbol) classes.push("icon"); // a number, when there is one, matters more than the icon
    const label = labelFor(poi);
    let dragged = false; // a drag ends with a click on the marker, which must not toggle the selection
    const element = h(
      "div",
      { className: "poi-pin" },
      h(
        "div",
        {
          className: classes.join(" "),
          title: stop ? `Stop ${stop}: ${poi.name}` : order ? `Selected ${order}: ${poi.name}`
            : symbol ? `${poi.name} (${symbol.label})` : poi.name,
          onclick: (event: Event) => {
            event.stopPropagation();
            if (!dragged) toggleSelected(poi.id);
          },
        },
        stop ?? (order ? String(order) : symbol?.glyph ?? ""),
      ),
      ...(label ? [h("span", { className: "poi-label" }, label)] : []),
    );
    // Drag a marker to move its POI (with a confirm). A few pixels of jiggle is still a click.
    const marker = new maplibregl.Marker({ element, draggable: true, clickTolerance: 4 }).setLngLat([poi.lon, poi.lat]);
    marker.on("dragstart", () => (dragged = true));
    marker.on("dragend", () => {
      window.setTimeout(() => (dragged = false)); // after the click that ends the drag
      void run(() => movePoi(poi, marker));
    });
    return marker.addTo(map);
  });
}

map.on("click", (event) => run(() => editPoi(null, { lat: event.lngLat.lat, lon: event.lngLat.lng })));

// Frames the map on a line. Does nothing for an empty line.
function fitTo(points: LonLat[]): void {
  if (points.length === 0) return;
  const [first, ...rest] = points;
  const bounds = rest.reduce((box, point) => box.extend(point), new maplibregl.LngLatBounds(first, first));
  map.fitBounds(bounds, { padding: 60, maxZoom: 14 }); // a single point would otherwise zoom all the way in
}

// Drawing a route also makes it the only selected route, for the Routes toolbar.
function showRoute(route: Route): void {
  state.shownRouteId = route.id;
  state.selectedRoutes = [route.id];
  state.shownPlanId = null;
  setSummary(routeSummary(route));
  renderRoutes();
  renderPlans();
  renderMarkers();
  map.getSource<maplibregl.GeoJSONSource>("plan")?.setData(emptyLine);
  const source = map.getSource("route") as maplibregl.GeoJSONSource | undefined;
  if (!source) {
    pendingRoute = route; // drawn by the style.load handler
    return;
  }
  pendingRoute = null;
  if (!route.geometry || route.geometry.length === 0) {
    source.setData(emptyLine);
    return;
  }
  source.setData({
    type: "Feature",
    properties: {},
    geometry: { type: "LineString", coordinates: route.geometry },
  });
  fitTo(route.geometry);
}

// Hides whatever is drawn (a route, its stop numbers or a plan). Nothing is deleted.
function clearShownRoute(): void {
  state.shownRouteId = null;
  state.shownPlanId = null;
  pendingRoute = null;
  setSummary();
  map.getSource<maplibregl.GeoJSONSource>("route")?.setData(emptyLine);
  map.getSource<maplibregl.GeoJSONSource>("plan")?.setData(emptyLine);
  renderRoutes();
  renderPlans();
  renderMarkers();
}

// Draws every calculated route of a plan together, each in its own colour, and fits the map to them.
// Blues and oranges only (no red/green pairs), alternating so neighbouring days stand apart.
const PLAN_COLORS = ["#1f5fbf", "#e07b00", "#0b3d91", "#ffb766", "#5b9bff", "#9a4a00"];

function showPlan(plan: Plan): void {
  state.shownPlanId = plan.id;
  state.shownRouteId = null;
  pendingRoute = null;
  map.getSource<maplibregl.GeoJSONSource>("route")?.setData(emptyLine);
  const legs = plan.route_ids
    .map((id, index) => ({ route: state.routes.find((r) => r.id === id), color: PLAN_COLORS[index % PLAN_COLORS.length] }))
    .filter((leg): leg is { route: Route; color: string } => leg.route !== undefined);
  const drawn = legs.filter(({ route }) => route.geometry && route.geometry.length > 1);
  map.getSource<maplibregl.GeoJSONSource>("plan")?.setData({
    type: "FeatureCollection",
    features: drawn.map(({ route, color }) => ({
      type: "Feature" as const,
      properties: { color },
      geometry: { type: "LineString" as const, coordinates: route.geometry as LonLat[] },
    })),
  });
  setSummary(
    h("div", {}, `${plan.name}: ${planTotals(plan)}`),
    ...legs.map(({ route, color }, index) =>
      h("div", {}, h("span", { className: "swatch", style: `background:${color}` }), ` ${index + 1}. ${route.name}${route.geometry ? "" : " (not calculated)"}`),
    ),
  );
  renderRoutes();
  renderPlans();
  renderMarkers();
  fitTo(drawn.flatMap(({ route }) => route.geometry as LonLat[]));
}

// The dashed line shown while an optimize proposal is being reviewed.
function drawPreview(geometry: LonLat[] | null): void {
  const source = map.getSource<maplibregl.GeoJSONSource>("preview");
  if (!source) return;
  if (!geometry || geometry.length < 2) {
    source.setData(emptyLine);
    return;
  }
  source.setData({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: geometry } });
  fitTo(geometry);
}

// --- Folders ----------------------------------------------------------------

const UNTAGGED = "Untagged";

// Folders are tags. An item with several tags appears in each of its folders; untagged items go in
// a last "Untagged" folder. `prefix` keeps the collapsed keys of POI and route folders apart.
// `folderActions` adds buttons beside a folder's header; tag is "" for the Untagged folder.
function renderFolders<T extends { id: number; name: string; tags: string[] }>(
  container: HTMLElement,
  prefix: string,
  items: T[],
  renderItem: (item: T) => HTMLElement,
  rerender: () => void,
  folderActions: (tag: string, list: T[]) => HTMLElement[] = () => [],
  folderLead: (tag: string) => HTMLElement[] = () => [],
): void {
  const folders = new Map<string, T[]>();
  for (const item of items) {
    for (const tag of item.tags.length ? item.tags : [""]) {
      folders.set(tag, [...(folders.get(tag) ?? []), item]);
    }
  }
  const tags = [...folders.keys()].filter(Boolean).sort();
  if (folders.has("")) tags.push("");

  container.replaceChildren(
    ...tags.map((tag) => {
      const key = `${prefix}/${tag}`;
      const isCollapsed = isFolderCollapsed(key);
      const list = (folders.get(tag) ?? []).slice().sort((a, b) => a.name.localeCompare(b.name));
      return h(
        "li",
        { className: prefix === "poi" && hiddenPoiFolders.has(tag) ? "folder off-map" : "folder" },
        h(
          "div",
          { className: "folder-row" },
          ...folderLead(tag),
          h(
            "button",
            {
              className: "folder-head",
              "aria-expanded": !isCollapsed,
              onclick: () => {
                setFolderCollapsed(key, !isCollapsed);
                rerender();
              },
            },
            `${tag || UNTAGGED} (${list.length})`,
          ),
          ...folderActions(tag, list),
        ),
        ...(isCollapsed ? [] : [h("ul", { className: "folder-items" }, ...list.map(renderItem))]),
      );
    }),
  );
}

// --- Sidebar: POIs ----------------------------------------------------------

function toggleSelected(poiId: number): void {
  state.selected = state.selected.includes(poiId)
    ? state.selected.filter((id) => id !== poiId)
    : [...state.selected, poiId];
  renderSelection();
}

// Everything that shows the selection: POI list, "add selected (N)" on expanded routes, markers, the
// Selected list and the POI table. They all read state.selected, so ticking anywhere shows everywhere.
function renderSelection(): void {
  renderPois();
  renderRoutes();
  renderMarkers();
  renderSelected();
  renderPoiTable();
}

// Sets or clears a POI's score. Blank clears it; anything else must be a whole number of zero or more.
async function editScore(poi: POI): Promise<void> {
  const input = await askText(`Score for "${poi.name}" (blank clears it)?`, poi.score == null ? "" : String(poi.score));
  if (input === null) return;
  const text = input.trim();
  if (text !== "" && !/^\d+$/.test(text)) {
    notify("A score is a whole number, 0 or more.");
    return;
  }
  await api.updatePoi(poi.id, { score: text === "" ? null : Number(text) });
  await refresh();
}

// Sets a POI's own minutes at the stop, used in every route it is on. Blank goes back to the default.
async function editStopMinutes(poi: POI): Promise<void> {
  const input = await askText(
    `Minutes at "${poi.name}"? Blank uses the default (${formatMinutes(defaultStopMinutes)}).`,
    poi.stop_minutes == null ? "" : String(poi.stop_minutes),
  );
  if (input === null) return;
  const text = input.trim();
  const minutes = Number(text);
  if (text !== "" && !(Number.isFinite(minutes) && minutes >= 0 && minutes <= 1440)) {
    notify("Minutes at a stop is a number from 0 to 1440.");
    return;
  }
  await api.updatePoi(poi.id, { stop_minutes: text === "" ? null : minutes });
  await refresh();
}

// Calculated routes that stop at a POI: moving it clears their line (an imported track is kept).
const calculatedRoutesThrough = (poiId: number): Route[] =>
  state.routes.filter((route) => route.geometry_source === "calculated" && route.poi_ids.includes(poiId));

function movedMessage(name: string, poiId: number): string {
  const count = calculatedRoutesThrough(poiId).length;
  return count ? `Moved "${name}". ${count} route${count === 1 ? "" : "s"} through it need${count === 1 ? "s" : ""} calc again.` : "";
}

// "34.5, -83.5" (or with a space between) pasted into the Latitude box fills both.
const LAT_LON_PAIR = /^\s*(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)\s*$/;

// Reads the editor's text fields into what the API takes, or a message saying what is wrong.
function poiFieldsFrom(values: Record<string, string>): POIFields | string {
  const name = values.name.trim();
  if (!name) return "A POI needs a name.";
  if (name.length > 200) return "A name is at most 200 characters.";
  const pair = values.lat.match(LAT_LON_PAIR);
  const [latText, lonText] = pair ? [pair[1], pair[2]] : [values.lat.trim(), values.lon.trim()];
  const lat = Number(latText);
  const lon = Number(lonText);
  if (latText === "" || !Number.isFinite(lat) || lat < -90 || lat > 90) return "Latitude is a number from -90 to 90.";
  if (lonText === "" || !Number.isFinite(lon) || lon < -180 || lon > 180) return "Longitude is a number from -180 to 180.";
  const scoreText = values.score.trim();
  if (scoreText !== "" && !/^\d+$/.test(scoreText)) return "Points is a whole number, 0 or more (or blank).";
  const minutesText = values.stop_minutes.trim();
  const minutes = Number(minutesText);
  if (minutesText !== "" && !(Number.isFinite(minutes) && minutes >= 0 && minutes <= 1440)) {
    return "Minutes at the stop is a number from 0 to 1440 (or blank for the default).";
  }
  const stateText = values.state.trim();
  if (stateText.length > 40) return "State is at most 40 characters.";
  return {
    name,
    lat,
    lon,
    score: scoreText === "" ? null : Number(scoreText),
    state: stateText || null,
    stop_minutes: minutesText === "" ? null : minutes,
    symbol: values.symbol || null,
    tags: [...new Set(values.tags.split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean))],
    notes: values.notes.trim() || null,
  };
}

// The POI editor: every field of one POI. With no POI it makes a new one, at `at` when given
// (a click on the map). Moving a POI clears the line of calculated routes through it.
async function editPoi(poi: POI | null, at?: { lat: number; lon: number }): Promise<void> {
  const coordinate = (value: number | undefined) => (value === undefined ? "" : String(Number(value.toFixed(6))));
  const fields: FormField[] = [
    { name: "name", label: "Name", value: poi?.name ?? "" },
    { name: "symbol", label: "Icon", value: poi?.symbol ?? "", options: symbolOptions(poi?.symbol),
      hint: "shown on the map and sent to the Garmin" },
    { name: "lat", label: "Latitude", value: coordinate(poi?.lat ?? at?.lat), inputMode: "decimal",
      hint: 'or paste "lat, lon"', half: true },
    { name: "lon", label: "Longitude", value: coordinate(poi?.lon ?? at?.lon), inputMode: "decimal",
      hint: "negative = west", half: true },
    { name: "score", label: "Points", value: poi?.score == null ? "" : String(poi.score), inputMode: "numeric",
      hint: "blank for none", half: true },
    { name: "state", label: "State", value: poi?.state ?? "", hint: 'e.g. "GA"', half: true },
    { name: "stop_minutes", label: "Minutes at the stop", value: poi?.stop_minutes == null ? "" : String(poi.stop_minutes),
      inputMode: "decimal", hint: `blank uses the default (${formatMinutes(defaultStopMinutes)})` },
    { name: "tags", label: "Tags", value: poi?.tags.join(", ") ?? "", hint: "separated by commas" },
    { name: "notes", label: "Notes", value: poi?.notes ?? "", multiline: true },
  ];
  const values = await askForm(poi ? `Edit "${poi.name}"` : "New POI", fields, (input) => {
    const parsed = poiFieldsFrom(input);
    return typeof parsed === "string" ? parsed : null;
  }, poi ? "Save" : "Add POI");
  if (!values) return;
  const fieldsIn = poiFieldsFrom(values) as POIFields;
  // The boxes show 6 decimals; an imported POI may have more. Untouched boxes keep the stored position,
  // so saving other fields never "moves" it by rounding (which would clear its routes' lines).
  const positionFields = fields.filter((field) => field.name === "lat" || field.name === "lon");
  if (poi && positionFields.every((field) => values[field.name] === field.value)) {
    fieldsIn.lat = poi.lat;
    fieldsIn.lon = poi.lon;
  }
  if (!poi) {
    await api.createPoi(fieldsIn);
    await refresh();
    return;
  }
  const moved = fieldsIn.lat !== poi.lat || fieldsIn.lon !== poi.lon;
  const message = moved ? movedMessage(fieldsIn.name, poi.id) : "";
  await api.updatePoi(poi.id, fieldsIn);
  await refresh();
  if (message) notify(message);
}

async function deletePoi(poi: POI): Promise<void> {
  if (!(await askConfirm(`Delete POI "${poi.name}"? Routes that use it will lose that stop.`, "Delete"))) return;
  await api.deletePoi(poi.id);
  state.selected = state.selected.filter((id) => id !== poi.id);
  await refresh();
}

// Dragging a marker moves its POI, after a confirm; Cancel puts the marker back.
async function movePoi(poi: POI, marker: maplibregl.Marker): Promise<void> {
  const { lat, lng } = marker.getLngLat();
  const routes = calculatedRoutesThrough(poi.id).length;
  const question = `Move "${poi.name}" here (${lat.toFixed(5)}, ${lng.toFixed(5)})?` +
    (routes ? `\n${routes} route${routes === 1 ? "" : "s"} through it will need calc again.` : "");
  if (!(await askConfirm(question, "Move"))) {
    marker.setLngLat([poi.lon, poi.lat]);
    return;
  }
  try {
    await api.updatePoi(poi.id, { lat: Number(lat.toFixed(6)), lon: Number(lng.toFixed(6)) });
  } catch (err) {
    marker.setLngLat([poi.lon, poi.lat]);
    throw err;
  }
  await refresh();
}

// "⏱ 5" for a POI on the default, "⏱ 20" in bold for one with its own minutes; click to change.
function stopMinutesButton(poi: POI, minutes = poi.stop_minutes ?? defaultStopMinutes): HTMLElement {
  const own = poi.stop_minutes != null;
  return h("button", {
    className: own ? "stop-minutes own" : "stop-minutes",
    title: own
      ? `${formatMinutes(poi.stop_minutes!)} at ${poi.name} (its own). Click to change; blank goes back to the default.`
      : minutes === defaultStopMinutes
        ? `${formatMinutes(minutes)} at ${poi.name} (the default). Click to give it its own minutes.`
        : `No stop time at ${poi.name}: the first and last stops count only with their own minutes. Click to set them.`,
    onclick: () => run(() => editStopMinutes(poi)),
  }, `⏱ ${Number.isInteger(minutes) ? minutes : minutes.toFixed(1)}`);
}

// The POI's icon before its name in lists, when it has a known one.
function poiGlyph(poi: POI): HTMLElement[] {
  const symbol = findSymbol(poi.symbol);
  return symbol ? [h("span", { className: "poi-glyph", title: symbol.label, "aria-hidden": "true" }, symbol.glyph)] : [];
}

function renderPoiItem(poi: POI): HTMLElement {
  return h(
    "li",
    { className: "item" },
    h("input", {
      type: "checkbox",
      checked: state.selected.includes(poi.id),
      onchange: () => toggleSelected(poi.id),
    }),
    h(
      "span",
      {
        className: "name",
        title: poi.name,
        onclick: () => map.flyTo({ center: [poi.lon, poi.lat], zoom: 12 }),
      },
      ...poiGlyph(poi),
      poi.name,
    ),
    h("span", { className: "meta", title: "Score" }, poi.score == null ? "" : String(poi.score)),
    h("button", { title: "Set the score", onclick: () => run(() => editScore(poi)) }, "score"),
    h("button", { title: "Edit name, icon, position, points, state, minutes, tags and notes", onclick: () => run(() => editPoi(poi)) }, "edit"),
    h("button", { className: "danger", title: "Delete POI", onclick: () => run(() => deletePoi(poi)) }, "delete"),
  );
}

// One request per POI, in sequence, so a large folder doesn't flood the backend (SQLite) at once.
async function forEachPoi(pois: POI[], action: (poi: POI) => Promise<void>): Promise<void> {
  for (const poi of pois) await action(poi);
}

// "tag all" adds a tag to every POI in the folder; "untag all" takes the folder's own tag off them
// (they move to their other folders, or to Untagged). Works whether the folder is open or collapsed.
function poiFolderActions(tag: string, pois: POI[]): HTMLElement[] {
  const ids = pois.map((poi) => poi.id);
  const allTicked = ids.every((id) => state.selected.includes(id));
  // Ticks the folder's POIs in its displayed order, after any already ticked; unticks them all when every one is ticked.
  const selectAll = h("button", {
    className: "folder-action",
    title: allTicked ? "Unselect every POI in this folder" : "Select every POI in this folder",
    onclick: () => {
      state.selected = allTicked
        ? state.selected.filter((id) => !ids.includes(id))
        : [...state.selected, ...ids.filter((id) => !state.selected.includes(id))];
      renderSelection();
    },
  }, allTicked ? "unselect" : "select");
  const only = h("button", {
    className: "folder-action",
    title: "Show only this folder's POIs on the map (selected POIs and the shown route's stops stay)",
    onclick: () => setFoldersShown([tag], true, true),
  }, "only");
  const tagAll = h("button", {
    className: "folder-action",
    title: `Add a tag to all ${pois.length} POIs in this folder`,
    onclick: () =>
      run(async () => {
        const name = (await askText(`Tag all ${pois.length} POIs in "${tag || UNTAGGED}" with:`))?.trim();
        if (!name) return;
        const created = await api.createTag(name);
        await forEachPoi(pois, (poi) => api.tagItem(created.id, "poi", poi.id));
        await refresh();
      }),
  }, "tag all");
  const routeAction = h("button", {
    className: "folder-action",
    title: `Make a route from ${ticked(ids) ? "the selected POIs in" : "all"} this folder`,
    onclick: () => run(() => routeFromFolder(tag, pois)),
  }, "route");
  const deleteAction = folderDeleteButton(tag, pois);
  if (!tag) return [only, selectAll, routeAction, tagAll, deleteAction];
  const untagAll = h("button", {
    className: "folder-action",
    title: `Remove the "${tag}" tag from all ${pois.length} POIs`,
    onclick: () =>
      run(async () => {
        const message = `Remove the "${tag}" tag from all ${pois.length} POIs? The POIs are kept.`;
        if (!(await askConfirm(message, "Untag all"))) return;
        const found = (await api.listTags()).find((t) => t.name === tag);
        if (!found) return;
        const ids = pois.map((poi) => poi.id);
        await forEachPoi(pois, (poi) => api.untagItem(found.id, "poi", poi.id));
        await refresh();
        showUndo(`Removed "${tag}" from ${ids.length} POIs.`, () => run(() => retagPois(tag, ids)));
      }),
  }, "untag all");
  return [only, selectAll, routeAction, tagAll, untagAll, deleteAction];
}

// Deletes the folder's ticked POIs if any are ticked, otherwise every POI in the folder. The label says which.
function folderDeleteButton(tag: string, pois: POI[]): HTMLElement {
  const ids = pois.map((poi) => poi.id);
  const tickedCount = ids.filter((id) => state.selected.includes(id)).length;
  const scope = tickedCount ? `${tickedCount} selected` : `all ${pois.length}`;
  return h("button", {
    className: "folder-action danger",
    title: tickedCount
      ? `Delete the ${tickedCount} selected POIs in this folder (permanent)`
      : `Delete all ${pois.length} POIs in this folder (permanent)`,
    onclick: () => run(() => deleteFolderPois(tag, pois)),
  }, `delete ${scope}`);
}

// Permanent, and not undoable: a recreated POI would get a new id and its route stops would be gone. So the
// confirm spells out what goes: the count, the routes that lose stops, and POIs that also sit in other folders.
async function deleteFolderPois(tag: string, pois: POI[]): Promise<void> {
  const inFolder = new Set(pois.map((poi) => poi.id));
  const tickedIds = state.selected.filter((id) => inFolder.has(id));
  const targets = tickedIds.length ? pois.filter((poi) => tickedIds.includes(poi.id)) : pois;
  const folder = tag || UNTAGGED;
  const scope = tickedIds.length
    ? `the ${targets.length} selected POI${targets.length === 1 ? "" : "s"} in "${folder}"`
    : `all ${targets.length} POI${targets.length === 1 ? "" : "s"} in "${folder}"`;
  await deletePois(targets, scope, tag);
}

// Deletes POIs for good after one confirm that says which routes lose stops and, for a folder's POIs
// (`folderTag` set), how many also sit in other folders. Used by a folder's delete and by Delete selected.
async function deletePois(targets: POI[], scope: string, folderTag: string | null): Promise<void> {
  const targetIds = new Set(targets.map((poi) => poi.id));
  const folder = folderTag === null ? "" : folderTag || UNTAGGED;
  const hitRoutes = state.routes.filter((route) => route.poi_ids.some((id) => targetIds.has(id)));
  const shownNames = hitRoutes.slice(0, 3).map((route) => `"${route.name}"`);
  const more = hitRoutes.length > shownNames.length ? ` and ${hitRoutes.length - shownNames.length} more` : "";
  const otherTags = folderTag === null ? 0 : targets.filter((poi) => poi.tags.some((t) => t !== folderTag)).length;

  const lines = [`Permanently delete ${scope}? This cannot be undone.`];
  if (hitRoutes.length) {
    lines.push(
      `${hitRoutes.length} route${hitRoutes.length === 1 ? "" : "s"} will lose stops: ${shownNames.join(", ")}${more}.`,
    );
  }
  if (otherTags) {
    lines.push(
      `${otherTags} of them also have other tags. They are deleted everywhere, not only from "${folder}".`,
    );
  }
  if (!(await askConfirm(lines.join("\n\n"), "Delete"))) return;

  try {
    await forEachPoi(targets, (poi) => api.deletePoi(poi.id));
  } finally {
    // Even if a delete fails part way, the rows that did go leave the selection and the list is reloaded.
    state.selected = state.selected.filter((id) => !targetIds.has(id));
    await refresh();
  }
}

function ticked(ids: number[]): boolean {
  return ids.some((id) => state.selected.includes(id));
}

// A route from a folder: its ticked POIs in tick order if any are ticked, otherwise every POI in it.
// The line is calculated in that order; nothing reorders the stops.
async function routeFromFolder(tag: string, pois: POI[]): Promise<void> {
  const inFolder = new Set(pois.map((poi) => poi.id));
  const tickedIds = state.selected.filter((id) => inFolder.has(id));
  const poiIds = tickedIds.length ? tickedIds : pois.map((poi) => poi.id);
  if (poiIds.length < 2) {
    notify("A route needs at least two POIs. Select two, or put more POIs in this folder.");
    return;
  }
  const name = (await askText("Route name?", tag || "Untagged route"))?.trim();
  if (!name) return;
  const profile = (await askText("Profile: car or fun?", "car"))?.trim();
  if (profile !== "car" && profile !== "fun") {
    notify('The profile must be "car" or "fun".');
    return;
  }
  // The stops are kept in the order chosen (tick order, or the folder's displayed order). No reordering.
  const route = await api.createRoute({ name, profile, poi_ids: poiIds });
  state.selected = [];
  const calculated = await api.calculateRoute(route.id, false);
  await refresh();
  showRoute(calculated);
  revealRoute(route.id);
}

// Puts a tag back on exactly these POIs (those still in the library), recreating the tag if it was deleted.
async function retagPois(tagName: string, ids: number[]): Promise<void> {
  const tag = await api.createTag(tagName);
  const present = new Set(state.pois.map((poi) => poi.id));
  for (const id of ids) {
    if (present.has(id)) await api.tagItem(tag.id, "poi", id);
  }
  await refresh();
}

function poiFolderLead(tag: string): HTMLElement[] {
  const shown = !hiddenPoiFolders.has(tag);
  return [h("input", {
    type: "checkbox",
    className: "folder-eye",
    checked: shown,
    title: shown ? "Shown on the map; uncheck to hide this folder's POIs" : "Hidden from the map; check to show this folder's POIs",
    "aria-label": `Show "${tag || UNTAGGED}" on the map`,
    onchange: () => setFoldersShown([tag], !shown),
  })];
}

// "Map shows 45 of 139 POIs" with show all / hide all, above the POI folders.
function renderPoiVisibility(): void {
  const stops = stopLabels();
  const onMap = state.pois.filter((poi) => isPoiOnMap(poi, stops)).length;
  const allTags = [...new Set(state.pois.flatMap(poiFolders))];
  const anyHidden = allTags.some((tag) => hiddenPoiFolders.has(tag));
  $("poi-visibility").replaceChildren(
    h("span", { className: "meta" }, `Map shows ${onMap} of ${state.pois.length} POIs`),
    h("button", {
      className: "folder-action",
      title: "Show every POI folder on the map",
      disabled: !anyHidden,
      onclick: () => setFoldersShown(allTags, true),
    }, "show all"),
    h("button", {
      className: "folder-action",
      title: "Hide every POI folder from the map (selected POIs and the shown route's stops stay)",
      disabled: allTags.every((tag) => hiddenPoiFolders.has(tag)),
      onclick: () => setFoldersShown(allTags, false),
    }, "hide all"),
  );
}

// Suggestions for the Selected card's tag box: the selected POIs' tags first, then every other POI tag.
function renderTagNames(): void {
  const selectedTags = new Set(selectedPois().flatMap((poi) => poi.tags));
  const others = new Set(state.pois.flatMap((poi) => poi.tags).filter((tag) => !selectedTags.has(tag)));
  $("tag-names").replaceChildren(...[...[...selectedTags].sort(), ...[...others].sort()].map((tag) => h("option", { value: tag })));
}

function renderPois(): void {
  renderTagNames();
  renderFolders($("poi-list"), "poi", state.pois, renderPoiItem, renderPois, poiFolderActions, poiFolderLead);
}

// --- Selected: the ticked POIs, in the order the route will take -------------

function selectedPois(): POI[] {
  return state.selected
    .map((id) => state.pois.find((poi) => poi.id === id))
    .filter((poi): poi is POI => poi !== undefined);
}

function selectionTotals(): string {
  const pois = selectedPois();
  const points = pois.reduce((sum, poi) => sum + (poi.score ?? 0), 0);
  const stopSeconds = stopSecondsFor(state.selected);
  const stops = stopSeconds > 0 ? ` · ${formatDuration(stopSeconds)} at stops` : "";
  return `${pois.length} selected · ${formatPoints(points)} points${stops}`;
}

function setSelectedOrder(ids: number[]): void {
  state.selected = ids;
  renderSelection();
}

// Drag a ⠿ handle to move a row of an ordered list (the Selected card, a route's stops). Pointer events,
// so a mouse, pen or finger all work; ↑ / ↓ and the position number do the same from the keyboard. Only
// the user's moves change an order. On drop, onDrop gets the rows' data-key values in their new order.
// Listens on the window, not with pointer capture: moving the row in the DOM would drop the capture.
function startDrag(event: PointerEvent, item: HTMLElement, onDrop: (keys: string[]) => void): void {
  const list = item.parentElement as HTMLElement;
  const before = [...list.children].map((el) => (el as HTMLElement).dataset.key ?? "");
  // Near the top or bottom edge of the scrolling panel, scroll it so a row can go anywhere in a long list.
  const scroller = item.closest<HTMLElement>("#sidebar, #pois-view");
  event.preventDefault();
  item.classList.add("dragging");
  document.body.classList.add("reordering");
  const move = (e: PointerEvent) => {
    if (scroller) {
      const edges = scroller.getBoundingClientRect();
      if (e.clientY < edges.top + 40) scroller.scrollTop -= 12;
      else if (e.clientY > edges.bottom - 40) scroller.scrollTop += 12;
    }
    const target = [...list.children].find((el) => {
      if (el === item) return false;
      const box = el.getBoundingClientRect();
      return e.clientY >= box.top && e.clientY <= box.bottom;
    });
    if (!target) return;
    const box = target.getBoundingClientRect();
    const next = e.clientY < box.top + box.height / 2 ? target : target.nextSibling;
    if (next !== item && next !== item.nextSibling) list.insertBefore(item, next);
  };
  const end = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
    item.classList.remove("dragging");
    document.body.classList.remove("reordering");
    const keys = [...list.children].map((el) => (el as HTMLElement).dataset.key ?? "");
    if (keys.join() !== before.join()) onDrop(keys);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
}

// Moves one item of an ordered list to another position (1-based), keeping the rest in order.
function moveTo<T>(items: T[], from: number, to: number): T[] {
  const result = [...items];
  const [moved] = result.splice(from, 1);
  result.splice(to, 0, moved);
  return result;
}

// The position number of a row is a button: type a new position to jump there instead of pressing ↑ / ↓.
function positionButton(index: number, count: number, name: string, apply: (to: number) => void | Promise<void>): HTMLElement {
  return h("button", {
    className: "stop-number position",
    title: `Move ${name} to another position`,
    "aria-label": `Position ${index + 1} of ${count}: ${name}. Move to another position`,
    onclick: () =>
      run(async () => {
        const input = await askText(`Move "${name}" from ${index + 1} to which position (1 to ${count})?`, String(index + 1));
        if (input === null) return;
        const to = Number(input.trim());
        if (!Number.isInteger(to) || to < 1 || to > count) {
          notify(`A position is a whole number from 1 to ${count}.`);
          return;
        }
        if (to !== index + 1) await apply(to - 1);
      }),
  }, String(index + 1));
}

function renderSelected(): void {
  const pois = selectedPois();
  const last = pois.length - 1;
  $("selected-count").textContent = pois.length ? `(${pois.length})` : "";
  $("selected-total").textContent = selectionTotals();
  $("selected-list").replaceChildren(
    ...pois.map((poi, index) => {
      const move = (step: number) => {
        const ids = [...state.selected];
        [ids[index], ids[index + step]] = [ids[index + step], ids[index]];
        setSelectedOrder(ids);
      };
      const item: HTMLElement = h(
        "li",
        { className: "selected-item" },
        h("span", {
          className: "drag-handle",
          title: "Drag to move",
          "aria-hidden": "true",
          onpointerdown: (event: PointerEvent) =>
            startDrag(event, item, (keys) => setSelectedOrder(keys.map(Number))),
        }, "⠿"),
        positionButton(index, pois.length, poi.name, (to) => setSelectedOrder(moveTo(state.selected, index, to))),
        h("span", {
          className: "name",
          title: poi.name,
          onclick: () => {
            setView("map");
            map.flyTo({ center: [poi.lon, poi.lat], zoom: 12 });
          },
        }, poi.name),
        h("span", { className: "meta" }, poi.score == null ? "" : formatPoints(poi.score)),
        h("button", { title: "Move up", "aria-label": `Move ${poi.name} up`, disabled: index === 0, onclick: () => move(-1) }, "↑"),
        h("button", { title: "Move down", "aria-label": `Move ${poi.name} down`, disabled: index === last, onclick: () => move(1) }, "↓"),
        h("button", {
          title: "Remove from the selection",
          "aria-label": `Remove ${poi.name}`,
          onclick: () => setSelectedOrder(state.selected.filter((id) => id !== poi.id)),
        }, "×"),
      );
      item.dataset.key = String(poi.id);
      return item;
    }),
  );
  if (!pois.length) $("selected-list").append(h("li", { className: "hint" }, "Nothing selected yet."));

  const picker = $<HTMLSelectElement>("append-route");
  const current = picker.value;
  picker.replaceChildren(
    h("option", { value: "" }, state.routes.length ? "append to route…" : "no routes yet"),
    ...state.routes
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((route) => h("option", { value: String(route.id) }, route.name)),
  );
  if (state.routes.some((route) => String(route.id) === current)) picker.value = current;
  ($("route-create") as HTMLButtonElement).disabled = pois.length < 2;
  ($("append-selected") as HTMLButtonElement).disabled = pois.length === 0;
}

// --- Typed or pasted list -> selection ------------------------------------------

// POIs a piece of text names: an exact name (any case) first, otherwise names that start with it and a
// space, so a rally code "ABAC" finds "ABAC 510".
function poisNamed(text: string): POI[] {
  const wanted = text.toUpperCase();
  const exact = state.pois.filter((poi) => poi.name.toUpperCase() === wanted);
  return exact.length ? exact : state.pois.filter((poi) => poi.name.toUpperCase().startsWith(wanted + " "));
}

interface ListMatch {
  ids: number[]; // in the order listed, each once
  missing: string[];
  ambiguous: string[];
  repeated: string[];
}

// Reads a list in route order. Pieces are split on new lines, commas, semicolons, tabs and arrows; within
// a piece, words are matched greedily, longest first, so "Rally HQ Warner Robins ABAC BLHD" on one line
// still finds the multi-word name and the two codes.
function matchPoiList(text: string): ListMatch {
  const result: ListMatch = { ids: [], missing: [], ambiguous: [], repeated: [] };
  const add = (poi: POI, label: string) => {
    if (result.ids.includes(poi.id)) result.repeated.push(label);
    else result.ids.push(poi.id);
  };
  for (const piece of text.split(/[\n,;\t]|→|->/)) {
    const words = piece.trim().split(/\s+/).filter(Boolean);
    let i = 0;
    while (i < words.length) {
      // The longest run of words from i that names exactly one POI; a single word that doesn't is reported.
      let j = words.length;
      while (j > i + 1 && poisNamed(words.slice(i, j).join(" ")).length !== 1) j--;
      const label = words.slice(i, j).join(" ");
      const pois = poisNamed(label);
      if (pois.length === 1) add(pois[0], label);
      else (pois.length > 1 ? result.ambiguous : result.missing).push(label);
      i = j;
    }
  }
  return result;
}

function applyPoiList(replace: boolean): void {
  const textarea = $<HTMLTextAreaElement>("paste-text");
  const match = matchPoiList(textarea.value);
  if (!match.ids.length && !match.missing.length && !match.ambiguous.length) {
    notify("Type or paste some POI names first.");
    return;
  }
  const base = replace ? [] : state.selected;
  const added = match.ids.filter((id) => !base.includes(id));
  setSelectedOrder([...base, ...added]);
  const problems = [
    match.missing.length ? `Not found: ${match.missing.join(", ")}.` : "",
    match.ambiguous.length ? `More than one POI matches: ${match.ambiguous.join(", ")}. Type the full name.` : "",
    match.repeated.length ? `Listed twice (kept the first): ${match.repeated.join(", ")}.` : "",
    !replace && added.length < match.ids.length ? `${match.ids.length - added.length} were already selected.` : "",
  ].filter(Boolean);
  if (problems.length) {
    notify([`Selected ${added.length} of the listed POIs.`, ...problems].join("\n"));
  } else {
    textarea.value = ""; // everything matched; nothing left to fix
  }
}

// Brings a route's row into view in the sidebar: opens the Routes section and the route's folders if they
// were collapsed, then scrolls to it. Used after creating or appending, since a new untagged route lands
// in the last folder, far below the Selected card.
function revealRoute(routeId: number): void {
  const route = state.routes.find((r) => r.id === routeId);
  if (!route) return;
  setCollapsed("section/routes", false);
  $("routes-body").hidden = false;
  document.querySelector('.section-toggle[data-section="routes"]')?.setAttribute("aria-expanded", "true");
  for (const tag of route.tags.length ? route.tags : [""]) setCollapsed(`route/${tag}`, false);
  renderRoutes();
  const row = document.querySelector<HTMLElement>(`li.route[data-route-id="${routeId}"]`);
  if (!row) return;
  row.scrollIntoView({ block: "center", behavior: "smooth" });
  row.classList.add("just-added");
  setTimeout(() => row.classList.remove("just-added"), 2500);
}

// --- Route table: the stops with points, miles and arrival times -----------------

// "07:45", or "00:15 +1d" past midnight.
function formatClock(minutes: number): string {
  const whole = Math.round(minutes);
  const days = Math.floor(whole / 1440);
  const inDay = whole - days * 1440;
  const clock = `${String(Math.floor(inDay / 60)).padStart(2, "0")}:${String(inDay % 60).padStart(2, "0")}`;
  return days > 0 ? `${clock} +${days}d` : clock;
}

const clockValue = (minutes: number): string => formatClock(minutes % 1440);

let routeTableDialog: HTMLDialogElement | null = null;

// Opens the table for a route (by id, so a later refresh shows the current stops). Arrival at each stop is
// the start time plus the driving of the legs before it plus the minutes stopped at the stops before it.
// The leg times are saved when the route is calculated, so the table opens without GraphHopper.
function showRouteTable(routeId: number): void {
  if (!routeTableDialog) {
    routeTableDialog = document.createElement("dialog");
    routeTableDialog.id = "route-table-dialog";
    document.body.append(routeTableDialog);
  }
  renderRouteTable(routeId);
  if (!routeTableDialog.open) routeTableDialog.showModal();
}

function renderRouteTable(routeId: number): void {
  const box = routeTableDialog;
  const route = state.routes.find((r) => r.id === routeId);
  if (!box || !route) return;
  const ids = route.poi_ids;
  const legs = route.legs?.length === ids.length - 1 ? route.legs : null;
  let clock = startMinutes;
  let points = 0;
  const counted = new Set<number>();
  const rows = ids.map((id, index) => {
    const poi = state.pois.find((p) => p.id === id);
    const leg = index > 0 && legs ? legs[index - 1] : null;
    if (leg) clock += leg.time_s / 60;
    const arrive = index === 0 ? formatClock(startMinutes) : legs ? formatClock(clock) : "";
    const stop = stopMinutesAt(ids, index);
    clock += stop;
    if (poi?.score != null && !counted.has(id)) {
      counted.add(id);
      points += poi.score;
    }
    return h(
      "tr",
      {},
      h("td", { className: "num" }, String(index + 1)),
      h("td", {}, poi?.name ?? "(deleted)"),
      h("td", { className: "num" }, poi?.score == null ? "" : formatPoints(poi.score)),
      h("td", { className: "num" }, formatPoints(points)),
      h("td", { className: "num" }, leg ? (leg.distance_m / 1609.344).toFixed(1) : ""),
      h("td", { className: "num" }, arrive),
      h("td", { className: "num" }, stop > 0 ? formatMinutes(stop) : ""),
    );
  });
  const startInput = h("input", {
    type: "time",
    value: clockValue(startMinutes),
    onchange: () =>
      run(async () => {
        const [hours, minutes] = startInput.value.split(":").map(Number);
        if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return;
        startMinutes = hours * 60 + minutes;
        renderRouteTable(routeId);
        await api.updateSettings({ start_minutes: startMinutes });
      }),
  });
  const note = legs
    ? `Finish ${formatClock(clock)}. Arrival counts driving plus the minutes at earlier stops.`
    : route.geometry_source === "imported"
      ? "A GPX track has no time per leg: press calc on the route for arrival times."
      : "Not calculated: press calc on the route for miles and arrival times.";
  // Printed font size so the stops fill, but fit, the 7.8 in of a half letter page, with some to spare (title and notes ~4 lines).
  const printFont = Math.min(12, Math.max(6, (520 - 3 * (rows.length + 1)) / (1.25 * (rows.length + 5))));
  box.style.setProperty("--print-font", `${printFont.toFixed(1)}pt`);
  box.replaceChildren(
    h("h2", {}, route.name),
    h("p", { className: "meta" }, routeStats(route)),
    h("label", { className: "start-time" }, "Start ", startInput, h("span", { className: "print-only" }, formatClock(startMinutes))),
    h(
      "div",
      { className: "table-wrap" },
      h(
        "table",
        { className: "route-table" },
        h("thead", {}, h("tr", {}, ...["#", "POI", "Points", "Total", "Leg mi", "Arrive", "Stop"].map((label) => h("th", { className: label === "POI" ? "" : "num" }, label)))),
        h("tbody", {}, ...rows),
      ),
    ),
    h("p", { className: "hint" }, note),
    h(
      "div",
      { className: "dialog-buttons no-print" },
      h("button", { onclick: () => window.print() }, "Print"),
      h("button", { className: "primary", onclick: () => box.close() }, "Close"),
    ),
  );
}

// Copies a route under a new name (asked for, "<name> (copy)" by default), then shows and reveals the copy.
async function duplicate(route: Route): Promise<void> {
  const name = (await askText("Name for the copy?", `${route.name} (copy)`))?.trim();
  if (!name) return;
  const copy = await api.duplicateRoute(route.id, name);
  await refresh();
  showRoute(copy);
  revealRoute(copy.id);
}

// Creates the route through the selection in exactly its order, then calculates the line in that order.
async function createRouteFromSelection(): Promise<void> {
  const nameInput = $<HTMLInputElement>("route-name");
  const name = nameInput.value.trim();
  if (state.selected.length < 2) {
    notify("Select at least two POIs.");
    return;
  }
  if (!name) {
    notify("Name the route first.");
    nameInput.focus();
    return;
  }
  const profile = $<HTMLSelectElement>("route-profile").value as Profile;
  const route = await api.createRoute({ name, profile, poi_ids: [...state.selected] });
  nameInput.value = "";
  state.selected = [];
  setView("map");
  try {
    const calculated = await api.calculateRoute(route.id, false);
    await refresh();
    showRoute(calculated);
    revealRoute(route.id);
  } catch (err) {
    // The route is saved either way; only its line is missing, and calc retries it.
    await refresh();
    showRoute(state.routes.find((r) => r.id === route.id) ?? route);
    revealRoute(route.id);
    throw err;
  }
}

// Adds the selection to the end of an existing route, in order, skipping stops it already has.
// Like any stop change, the line is cleared until the user presses recalc.
async function appendSelectionToRoute(): Promise<void> {
  const route = state.routes.find((r) => r.id === Number($<HTMLSelectElement>("append-route").value));
  if (!route) {
    notify("Pick a route to append to.");
    return;
  }
  const added = state.selected.filter((id) => !route.poi_ids.includes(id));
  if (!added.length) {
    notify(`"${route.name}" already has every selected POI.`);
    return;
  }
  if (!(await confirmReplaceImported(route, "Adding stops"))) return;
  state.selected = [];
  expandedRoutes.add(route.id);
  setView("map");
  await setStops(route, [...route.poi_ids, ...added]);
  showRoute(state.routes.find((r) => r.id === route.id) ?? route);
  revealRoute(route.id);
}

// --- POI table ----------------------------------------------------------

type SortKey = "name" | "score" | "state" | "stop" | "tags" | "routes" | "notes";
const SORT_KEY = "route-camp.poi-sort";
const NUMERIC_SORT: SortKey[] = ["score", "stop", "routes"];
const UNTAGGED_FILTER = "\u0000untagged"; // the Tag filter's "Untagged" option; no tag can be named this

function loadSort(): { key: SortKey; descending: boolean } {
  try {
    const saved = JSON.parse(localStorage.getItem(SORT_KEY) ?? "null") as { key?: string; descending?: boolean } | null;
    const keys: SortKey[] = ["name", "score", "state", "stop", "tags", "routes", "notes"];
    const key = keys.find((k) => k === saved?.key);
    if (key) return { key, descending: Boolean(saved?.descending) };
  } catch {
    // Storage unavailable or unreadable: default sort.
  }
  return { key: "name", descending: false };
}

let poiSort = loadSort();

function routeCounts(): Map<number, number> {
  const counts = new Map<number, number>();
  for (const route of state.routes) {
    for (const id of new Set(route.poi_ids)) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return counts;
}

// The POIs the filter box and tag picker let through.
function shownPois(): POI[] {
  const text = $<HTMLInputElement>("poi-filter").value.trim().toLowerCase();
  const tag = $<HTMLSelectElement>("poi-tag").value;
  return state.pois.filter((poi) => {
    if (tag === UNTAGGED_FILTER ? poi.tags.length > 0 : tag && !poi.tags.includes(tag)) return false;
    if (!text) return true;
    return [poi.name, poi.state ?? "", poi.notes ?? "", ...poi.tags].some((field) => field.toLowerCase().includes(text));
  });
}

function sortValue(poi: POI, key: SortKey, counts: Map<number, number>): string | number | null {
  switch (key) {
    case "score": return poi.score;
    case "routes": return counts.get(poi.id) ?? 0;
    case "state": return poi.state || null;
    case "stop": return poi.stop_minutes;
    case "tags": return poi.tags.join(", ") || null;
    case "notes": return poi.notes || null;
    default: return poi.name;
  }
}

function sortPois(pois: POI[], counts: Map<number, number>): POI[] {
  const { key, descending } = poiSort;
  return pois.slice().sort((a, b) => {
    const x = sortValue(a, key, counts);
    const y = sortValue(b, key, counts);
    if (x === null || y === null) return Number(x === null) - Number(y === null); // blanks last
    const order = typeof x === "number" && typeof y === "number"
      ? x - y
      : String(x).localeCompare(String(y), undefined, { numeric: true, sensitivity: "base" });
    return (descending ? -order : order) || a.name.localeCompare(b.name);
  });
}

function renderTagFilter(): void {
  const picker = $<HTMLSelectElement>("poi-tag");
  const current = picker.value;
  const tags = [...new Set(state.pois.flatMap((poi) => poi.tags))].sort();
  picker.replaceChildren(
    h("option", { value: "" }, "all tags"),
    ...tags.map((tag) => h("option", { value: tag }, tag)),
    h("option", { value: UNTAGGED_FILTER }, UNTAGGED),
  );
  picker.value = tags.includes(current) || current === UNTAGGED_FILTER ? current : "";
}

function renderPoiTable(): void {
  renderTagFilter();
  const counts = routeCounts();
  const shown = sortPois(shownPois(), counts);
  $("poi-total").textContent = `${selectionTotals()} · showing ${shown.length} of ${state.pois.length}`;

  for (const th of document.querySelectorAll<HTMLElement>("#poi-table th[data-sort]")) {
    if (th.dataset.sort === poiSort.key) th.setAttribute("aria-sort", poiSort.descending ? "descending" : "ascending");
    else th.removeAttribute("aria-sort");
  }
  const shownIds = shown.map((poi) => poi.id);
  const allTicked = shownIds.length > 0 && shownIds.every((id) => state.selected.includes(id));
  const tickAll = h("input", {
    type: "checkbox",
    title: allTicked ? "Unselect every POI shown" : "Select every POI shown",
    checked: allTicked,
    onchange: () => tickShown(!allTicked),
  });
  document.querySelector("#poi-table th.tick")?.replaceChildren(tickAll);

  const body = document.querySelector("#poi-table tbody") as HTMLElement;
  body.replaceChildren(
    ...shown.map((poi) => {
      const order = state.selected.indexOf(poi.id) + 1;
      return h(
        "tr",
        { className: order ? "selected" : "" },
        h("td", { className: "tick" }, h("input", {
          type: "checkbox",
          checked: order > 0,
          "aria-label": `Select ${poi.name}`,
          onchange: () => toggleSelected(poi.id),
        })),
        h("td", {}, h("button", {
          className: "link",
          title: "Show on the map",
          onclick: () => {
            setView("map");
            map.flyTo({ center: [poi.lon, poi.lat], zoom: 12 });
          },
        }, ...poiGlyph(poi), poi.name), ...(order ? [h("span", { className: "order-badge", title: `Number ${order} in the selection` }, String(order))] : [])),
        h("td", { className: "num" }, poi.score == null ? "" : formatPoints(poi.score)),
        h("td", {}, poi.state ?? ""),
        h("td", { className: "num" }, stopMinutesButton(poi)),
        h("td", {}, ...poi.tags.map((tag) => h("span", { className: "tag-chip plain" }, tag))),
        h("td", { className: "num" }, String(counts.get(poi.id) ?? 0)),
        h("td", { className: "notes" }, poi.notes ?? ""),
        h("td", { className: "actions" },
          h("button", { title: `Edit ${poi.name}`, onclick: () => run(() => editPoi(poi)) }, "edit"),
          h("button", { className: "danger", title: `Delete ${poi.name}`, onclick: () => run(() => deletePoi(poi)) }, "delete")),
      );
    }),
  );
  if (!shown.length) {
    body.append(h("tr", {}, h("td", { colSpan: 9, className: "hint" }, state.pois.length ? "No POIs match the filter." : "No POIs yet. Add one with New POI, click the map, or import a GPX file or rally CSV.")));
  }
}

// Ticks (after the current selection, in the table's order) or unticks every POI the filter shows.
function tickShown(tick: boolean): void {
  const ids = sortPois(shownPois(), routeCounts()).map((poi) => poi.id);
  setSelectedOrder(tick
    ? [...state.selected, ...ids.filter((id) => !state.selected.includes(id))]
    : state.selected.filter((id) => !ids.includes(id)));
}

// --- Views: map or the POI table ---------------------------------------

type View = "map" | "pois";
const VIEW_KEY = "route-camp.view";

function setView(view: View): void {
  const table = view === "pois";
  $("pois-view").hidden = !table;
  for (const id of ["sidebar", "sidebar-resizer", "map-view"]) $(id).hidden = table;
  // The Selected card goes with the view: beside the table, or back in the sidebar.
  $(table ? "poi-side" : "selected-slot").append($("selected-card"));
  for (const tab of document.querySelectorAll<HTMLButtonElement>(".view-tabs button")) {
    tab.setAttribute("aria-pressed", String(tab.dataset.view === view));
  }
  if (!table) map.resize(); // the map was hidden, so its size is stale
  try {
    localStorage.setItem(VIEW_KEY, view);
  } catch {
    // Not stored; the view still applies to this page view.
  }
}

// --- Sidebar: routes --------------------------------------------------------

async function calculate(route: Route): Promise<void> {
  if (!(await confirmReplaceImported(route, "Calculating"))) return;
  const updated = await api.calculateRoute(route.id, route.geometry_source === "imported");
  staleRoutes.delete(route.id);
  await refresh();
  showRoute(updated);
}

async function optimize(route: Route): Promise<void> {
  if (!(await confirmReplaceImported(route, "Optimizing"))) return;
  const preview = await api.previewOptimize(route.id, route.geometry_source === "imported");
  if (preview.source === "none") {
    notify("Need at least three stops to reorder.");
    return;
  }
  if (preview.proposed.poi_ids.join() === preview.current.poi_ids.join()) {
    notify(`"${route.name}" is already in the best order.`);
    return;
  }
  await reviewOrder(route, preview);
}

// Nothing is saved until Accept. Accepting stores the proposed order and calculates the line again.
async function reviewOrder(route: Route, preview: OptimizePreview): Promise<void> {
  drawPreview(preview.geometry);
  const message = [
    `Current order: ${orderTotals(preview.current)}.`,
    `Proposed order: ${orderTotals(preview.proposed)}.`,
    preview.geometry
      ? "The dashed orange line is the proposed route."
      : "GraphHopper gave no line for the proposed order.",
    "Accept saves the new order and calculates the line. Reject changes nothing.",
  ].join("\n");
  let accepted: boolean;
  try {
    accepted = await askDecision(message, "Accept", "Reject");
  } finally {
    drawPreview(null);
  }
  if (!accepted) return;
  await api.updateRoute(route.id, { poi_ids: preview.proposed.poi_ids });
  const updated = await api.calculateRoute(route.id, false);
  await refresh();
  showRoute(updated);
}

// Replaces a route's stops (after a move or a removal). Changing stops clears the cached line, so the
// route is marked stale until the user presses recalc. Nothing else reorders or recalculates.
async function setStops(route: Route, poiIds: number[]): Promise<void> {
  const updated = await api.updateRoute(route.id, { poi_ids: poiIds });
  staleRoutes.add(route.id);
  await refresh();
  if (state.shownRouteId === route.id) showRoute(updated);
}

// The stops of a route, in order. Clicking a name flies the map to it.
function renderStops(route: Route): HTMLElement {
  const last = route.poi_ids.length - 1;
  const move = (index: number, step: number) => {
    const ids = [...route.poi_ids];
    [ids[index], ids[index + step]] = [ids[index + step], ids[index]];
    return setStops(route, ids);
  };
  // Rows are keyed by position, since a POI can be a stop more than once.
  const reorder = (keys: string[]) => run(() => setStops(route, keys.map((key) => route.poi_ids[Number(key)])));
  return h(
    "ol",
    { className: "route-stops" },
    ...route.poi_ids.map((poiId, index) => {
      const poi = state.pois.find((p) => p.id === poiId);
      const name = poi?.name ?? "(deleted POI)";
      const item: HTMLElement = h(
        "li",
        {},
        h("span", {
          className: "drag-handle",
          title: "Drag to move this stop",
          "aria-hidden": "true",
          onpointerdown: (event: PointerEvent) => startDrag(event, item, reorder),
        }, "⠿"),
        positionButton(index, route.poi_ids.length, name, (to) => setStops(route, moveTo(route.poi_ids, index, to))),
        poi
          ? h("span", {
              className: "name",
              title: poi.name,
              onclick: () => map.flyTo({ center: [poi.lon, poi.lat], zoom: 12 }),
            }, poi.name)
          : h("span", { className: "name meta" }, "(deleted POI)"),
        ...(poi ? [stopMinutesButton(poi, stopMinutesAt(route.poi_ids, index))] : []),
        h("button", { title: "Move stop up", disabled: index === 0, onclick: () => run(() => move(index, -1)) }, "↑"),
        h("button", { title: "Move stop down", disabled: index === last, onclick: () => run(() => move(index, 1)) }, "↓"),
        h("button", {
          title: "Remove this stop from the route",
          "aria-label": `Remove stop ${index + 1}: ${name}`,
          onclick: () => run(() => setStops(route, route.poi_ids.filter((_, i) => i !== index))),
        }, "×"),
      );
      item.dataset.key = String(index);
      return item;
    }),
  );
}

// Adds POIs to the end of an existing route: one picked from the list, or every ticked POI (in tick order,
// skipping ones already on the route). Move them with ↑ / ↓, then recalc.
function renderAddStops(route: Route): HTMLElement {
  const picker: HTMLSelectElement = h(
    "select",
    {
      className: "stop-picker",
      title: "Add a POI to the end of this route",
      onchange: () => {
        const poiId = Number(picker.value);
        picker.value = "";
        if (poiId) void run(() => setStops(route, [...route.poi_ids, poiId]));
      },
    },
    h("option", { value: "" }, "add a stop…"),
    ...state.pois
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((poi) => h("option", { value: String(poi.id) }, poi.name)),
  );
  const ticked = state.selected.filter((id) => !route.poi_ids.includes(id));
  return h(
    "div",
    { className: "add-stops" },
    picker,
    h("button", {
      title: "Add the POIs selected in the POI list to the end of this route, in the order they were selected",
      disabled: ticked.length === 0,
      onclick: () => run(() => setStops(route, [...route.poi_ids, ...ticked])),
    }, `add selected (${ticked.length})`),
  );
}

// Adds the selected routes to a plan (those it does not have yet, in list order), from the Routes toolbar.
function planPicker(routes: Route[]): HTMLElement {
  const available = state.plans.filter((plan) => routes.some((route) => !plan.route_ids.includes(route.id)));
  const select: HTMLSelectElement = h(
    "select",
    {
      className: "plan-picker",
      title: routes.length > 1 ? `Add the ${routes.length} selected routes to a plan` : "Add this route to a plan",
      disabled: routes.length === 0,
      onchange: () => {
        const plan = state.plans.find((p) => p.id === Number(select.value));
        select.value = "";
        const added = routes.map((route) => route.id).filter((id) => !plan?.route_ids.includes(id));
        if (plan) void setPlanRoutes(plan, [...plan.route_ids, ...added]);
      },
    },
    h("option", { value: "" }, !state.plans.length ? "no plans yet" : available.length ? "add to plan…" : "in every plan"),
    ...available.map((plan) => h("option", { value: String(plan.id) }, plan.name)),
  );
  return select;
}

// The selected routes, in the order of the route list.
function selectedRouteList(): Route[] {
  return state.routes.filter((route) => state.selectedRoutes.includes(route.id));
}

// One compact row per route: a check box, then the name and stats. Clicking the row selects only that
// route and draws it; the check box adds it to (or takes it out of) the selection, for acting on several
// routes at once. When one route is selected, its row lists its tags and, opened with "stops", its stops.
function renderRouteItem(route: Route): HTMLElement {
  const selected = state.selectedRoutes.includes(route.id);
  const active = selected && state.selectedRoutes.length === 1;
  const stale = staleRoutes.has(route.id);
  const classes = ["route", selected ? "active" : "", state.shownRouteId === route.id ? "shown" : ""];
  return h(
    "li",
    { className: classes.filter(Boolean).join(" "), "data-route-id": route.id },
    h(
      "div",
      { className: "route-head" },
      h("input", {
        type: "checkbox",
        className: "route-tick",
        title: "Select this route along with the others selected",
        "aria-label": `Select ${route.name}`,
        checked: selected,
        onchange: () => {
          state.selectedRoutes = selected
            ? state.selectedRoutes.filter((id) => id !== route.id)
            : [...state.selectedRoutes, route.id];
          renderRoutes();
        },
      }),
      h(
        "button",
        {
          className: "route-select",
          title: `Select only ${route.name} and show it on the map`,
          "aria-pressed": selected,
          onclick: () => showRoute(route),
        },
        h("span", { className: "name" }, `${route.name} (${route.geometry_source === "imported" ? "track" : route.profile})`),
        h("span", { className: stale ? "meta stale" : "meta" }, stale ? `order changed, recalc · ${routeStats(route)}` : routeStats(route)),
      ),
    ),
    ...(active ? [renderRouteTags(route)] : []),
    ...(active && expandedRoutes.has(route.id)
      ? [
          renderStops(route),
          renderAddStops(route),
          h("p", { className: "hint stops-hint" }, "Drag ⠿ or click a stop's number to move it. The stops stay in this order; after a change, press recalc to draw the line through them."),
        ]
      : []),
  );
}

// The actions for the selected routes, kept at the top of the Routes section. Some act on every selected
// route (calc, tag, untag, tag stops, add to plan, delete); the rest need exactly one. Unusable buttons are
// there but disabled, so the toolbar does not jump about.
function renderRouteToolbar(): void {
  const routes = selectedRouteList();
  const route = routes.length === 1 ? routes[0] : null;
  const shown = route !== null && state.shownRouteId === route.id;
  const stale = routes.some((r) => staleRoutes.has(r.id));
  const expanded = route !== null && expandedRoutes.has(route.id);
  const one = (label: string, title: string, action: (route: Route) => void, props: Record<string, unknown> = {}) =>
    h("button", { title: route ? title : `${title} (select one route)`, disabled: !route, onclick: () => route && action(route), ...props }, label);
  const all = (label: string, title: string, action: (routes: Route[]) => void, props: Record<string, unknown> = {}) =>
    h("button", { title, disabled: routes.length === 0, onclick: () => routes.length && action(routes), ...props }, label);
  const several = routes.length > 1 ? ` the ${routes.length} selected routes` : " this route";
  $("route-toolbar").replaceChildren(
    h(
      "div",
      { className: "toolbar-title" },
      route
        ? h("strong", { title: route.name }, route.name)
        : routes.length
          ? h("strong", {}, `${routes.length} routes selected`)
          : h("span", { className: "meta" }, "Select a route below to act on it; check boxes to select several."),
      ...(stale ? [h("span", { className: "stale" }, "order changed, recalc")] : []),
      ...(routes.length
        ? [h("button", {
            className: "unselect",
            title: "Unselect all routes",
            "aria-label": "Unselect all routes",
            onclick: () => {
              state.selectedRoutes = [];
              renderRoutes();
            },
          }, "×")]
        : []),
    ),
    h(
      "div",
      { className: "toolbar-buttons" },
      one(shown ? "hide" : "show", shown ? "Hide this route and its stop numbers" : "Draw this route on the map",
        (r) => (shown ? clearShownRoute() : showRoute(r)), { className: "show-route" }),
      one("stops", expanded ? "Hide the list of stops" : "List the stops, to reorder, remove or add some", (r) => {
        if (expanded) expandedRoutes.delete(r.id);
        else expandedRoutes.add(r.id);
        renderRoutes();
      }, { "aria-expanded": expanded }),
      all(stale ? "recalc" : "calc", `Calculate the line through the stops of${several}, in order`,
        (rs) => run(() => calculateRoutes(rs)), stale ? { className: "recalc-route" } : {}),
      one("optimize", "Review a shorter stop order before saving it", (r) => run(() => optimize(r))),
      one("table", "Table of the stops: POI, points, miles and arrival time, to print or keep open",
        (r) => showRouteTable(r.id)),
      route
        ? h("a", { className: "button", href: api.routeGpxUrl(route.id), download: "",
          title: "Export GPX for a GPS or MyRoute-app: the stops and shaping points, without the line" }, "GPX")
        : h("button", { disabled: true, title: "Export GPX (select one route)" }, "GPX"),
      route
        ? h("a", { className: "button", href: api.routeGpxUrl(route.id, true), download: "",
          title: "Export GPX with the line as a track too, for BaseCamp or a map. A GPS may turn the track into a trip with a stop at every point" }, "GPX + line")
        : h("button", { disabled: true, title: "Export GPX with the line (select one route)" }, "GPX + line"),
      all("tag", `Add a tag to${several}`, (rs) => run(() => tagRoutes(rs, true))),
      all("untag", `Remove a tag from${several}`, (rs) => run(() => tagRoutes(rs, false))),
      all("tag stops", `Add a tag to every POI that is a stop of${several}`, (rs) => run(() => tagRouteStops(rs))),
      planPicker(routes),
      one("rename", "Rename route", (r) =>
        run(async () => {
          const name = (await askText("Route name?", r.name))?.trim();
          if (!name || name === r.name) return;
          await api.updateRoute(r.id, { name });
          await refresh();
        })),
      one("duplicate", "Make a copy of this route (stops, tags and line) to change without losing the original",
        (r) => run(() => duplicate(r))),
      all("delete", `Delete${several}`, (rs) =>
        run(async () => {
          const what = rs.length === 1 ? `route "${rs[0].name}"` : `these ${rs.length} routes`;
          if (!(await askConfirm(`Delete ${what}?`, "Delete"))) return;
          for (const r of rs) await api.deleteRoute(r.id);
          if (rs.some((r) => r.id === state.shownRouteId)) clearShownRoute();
          await refresh();
        }), { className: "danger" }),
    ),
  );
}

// Calculates each selected route's line. One route goes through calculate() (which asks before replacing
// an imported GPX track and then shows it); with several, imported tracks are left alone and reported.
async function calculateRoutes(routes: Route[]): Promise<void> {
  if (routes.length === 1) return calculate(routes[0]);
  const tracks = routes.filter((route) => route.geometry_source === "imported");
  for (const route of routes) {
    if (route.geometry_source === "imported") continue;
    await api.calculateRoute(route.id, false);
    staleRoutes.delete(route.id);
  }
  await refresh();
  if (tracks.length) {
    notify(`Kept the GPX track of ${tracks.map((route) => `"${route.name}"`).join(", ")}; select it on its own to replace it with a calculated line.`);
  }
}

// Tags or untags the selected routes with a name asked for.
async function tagRoutes(routes: Route[], add: boolean): Promise<void> {
  const what = routes.length === 1 ? `"${routes[0].name}"` : `the ${routes.length} selected routes`;
  const name = (await askText(add ? `Tag ${what} with:` : `Remove which tag from ${what}?`))?.trim().toLowerCase();
  if (!name) return;
  if (add) {
    const tag = await api.createTag(name);
    for (const route of routes) await api.tagItem(tag.id, "route", route.id);
  } else {
    const tag = (await api.listTags()).find((t) => t.name === name);
    if (!tag) {
      notify(`There is no "${name}" tag.`);
      return;
    }
    for (const route of routes) if (route.tags.includes(name)) await api.untagItem(tag.id, "route", route.id);
  }
  await refresh();
}

// Tags every POI on the selected routes (each once, however often it is a stop). Undo takes the tag off
// only the POIs that did not already have it.
async function tagRouteStops(routes: Route[]): Promise<void> {
  const label = routes.length === 1 ? `"${routes[0].name}"` : `the ${routes.length} selected routes`;
  const pois = [...new Set(routes.flatMap((route) => route.poi_ids))]
    .map((id) => state.pois.find((poi) => poi.id === id))
    .filter((poi): poi is POI => poi !== undefined);
  if (!pois.length) {
    notify(`${label} has no stops to tag.`);
    return;
  }
  const name = (await askText(`Tag all ${pois.length} POIs on ${label} with:`, routes.length === 1 ? routes[0].name.toLowerCase() : ""))?.trim().toLowerCase();
  if (!name) return;
  const added = pois.filter((poi) => !poi.tags.includes(name));
  const tag = await api.createTag(name);
  await forEachPoi(added, (poi) => api.tagItem(tag.id, "poi", poi.id));
  await refresh();
  const already = pois.length - added.length;
  showUndo(
    `Tagged ${added.length} POI${added.length === 1 ? "" : "s"} on ${label} with "${name}"` +
      (already ? ` (${already} already had it).` : "."),
    () =>
      run(async () => {
        await forEachPoi(added, (poi) => api.untagItem(tag.id, "poi", poi.id));
        await refresh();
      }),
  );
}

// A route's tags as chips: × removes one, "+ tag" adds one (comma-separated adds several) and keeps the rest.
function renderRouteTags(route: Route): HTMLElement {
  const save = (tags: string[]) =>
    run(async () => {
      await api.updateRoute(route.id, { tags });
      await refresh();
    });
  return h(
    "div",
    { className: "tag-chips" },
    ...route.tags.map((tag) =>
      h(
        "span",
        { className: "tag-chip" },
        tag,
        h("button", {
          title: `Remove the "${tag}" tag from this route`,
          "aria-label": `Remove tag ${tag}`,
          onclick: () => save(route.tags.filter((t) => t !== tag)),
        }, "×"),
      ),
    ),
    h("button", {
      className: "add-tag",
      title: "Add a tag to this route",
      onclick: () =>
        run(async () => {
          const added = await askTags([]);
          if (!added || added.length === 0) return;
          await save([...new Set([...route.tags, ...added.map((t) => t.toLowerCase())])]);
        }),
    }, "+ tag"),
  );
}

function renderRoutes(): void {
  renderRouteToolbar();
  renderFolders($("route-list"), "route", state.routes, renderRouteItem, renderRoutes);
}

// --- Sidebar: plans ---------------------------------------------------------

const routeName = (id: number): string => state.routes.find((r) => r.id === id)?.name ?? `route ${id}`;

function setPlanRoutes(plan: Plan, routeIds: number[]): Promise<void> {
  return run(async () => {
    await api.updatePlan(plan.id, { route_ids: routeIds });
    await refresh();
  });
}

function addRouteRow(plan: Plan): HTMLElement {
  const available = state.routes.filter((r) => !plan.route_ids.includes(r.id));
  const select = h(
    "select",
    {},
    h("option", { value: "" }, available.length ? "add a route…" : "no routes to add"),
    ...available.map((r) => h("option", { value: String(r.id) }, r.name)),
  );
  const add = h("button", {
    onclick: () => {
      const id = Number(select.value);
      if (id) void setPlanRoutes(plan, [...plan.route_ids, id]);
    },
  }, "add");
  return h("div", { className: "row" }, select, add);
}

function renderPlans(): void {
  const list = $("plan-list");
  if (state.plans.length === 0) {
    list.replaceChildren(
      h(
        "li",
        { className: "hint empty-plans" },
        'No plans yet. A plan is one trip made of routes in order. For example, create "Georgia loop", then add "Day 1 north" and "Day 2 south" to it.',
      ),
    );
    return;
  }
  list.replaceChildren(
    ...state.plans.map((plan) => {
      const shown = state.shownPlanId === plan.id;
      return h(
        "li",
        { className: shown ? "plan shown" : "plan" },
        h(
          "div",
          { className: "plan-head" },
          h("span", { className: "name", title: plan.name }, plan.name),
          h("button", {
            className: "show-route",
            title: shown ? "Hide this plan's routes" : "Draw all of this plan's routes on the map together",
            onclick: () => (shown ? clearShownRoute() : showPlan(plan)),
          }, shown ? "hide" : "show"),
          h("button", {
            title: "Rename plan",
            onclick: () =>
              run(async () => {
                const name = (await askText("Plan name?", plan.name))?.trim();
                if (!name) return;
                await api.updatePlan(plan.id, { name });
                await refresh();
              }),
          }, "rename"),
          h("button", {
            title: "Edit tags",
            onclick: () =>
              run(async () => {
                const tags = await askTags(plan.tags);
                if (tags === null) return;
                await api.updatePlan(plan.id, { tags });
                await refresh();
              }),
          }, "tags"),
          h("button", {
            className: "danger",
            title: "Delete plan",
            onclick: () =>
              run(async () => {
                if (!(await askConfirm(`Delete plan "${plan.name}"? Its routes are kept.`, "Delete"))) return;
                await api.deletePlan(plan.id);
                if (state.shownPlanId === plan.id) clearShownRoute();
                await refresh();
              }),
          }, "delete"),
        ),
        h(
          "div",
          { className: "meta" },
          planTotals(plan) + (plan.tags.length ? ` · ${plan.tags.join(", ")}` : ""),
        ),
        h(
          "ol",
          { className: "plan-routes" },
          ...plan.route_ids.map((id, index) => {
            const move = (step: number) => {
              const ids = [...plan.route_ids];
              [ids[index], ids[index + step]] = [ids[index + step], ids[index]];
              return setPlanRoutes(plan, ids);
            };
            return h(
              "li",
              { className: "item" },
              h("span", { className: "name", title: routeName(id) }, routeName(id)),
              h("button", { title: "Move up", disabled: index === 0, onclick: () => move(-1) }, "↑"),
              h("button", {
                title: "Move down",
                disabled: index === plan.route_ids.length - 1,
                onclick: () => move(1),
              }, "↓"),
              h("button", {
                title: "Remove from plan",
                onclick: () => setPlanRoutes(plan, plan.route_ids.filter((_, i) => i !== index)),
              }, "remove"),
            );
          }),
        ),
        addRouteRow(plan),
      );
    }),
  );
}

// --- Data loading -----------------------------------------------------------

async function refresh(): Promise<void> {
  const [pois, routes, plans, settings] = await Promise.all([
    api.listPois(), api.listRoutes(), api.listPlans(), api.settings(),
  ]);
  defaultStopMinutes = settings.stop_minutes;
  startMinutes = settings.start_minutes;
  const stopInput = $<HTMLInputElement>("stop-minutes");
  if (document.activeElement !== stopInput) stopInput.value = String(defaultStopMinutes);
  state.pois = pois;
  state.routes = routes;
  state.plans = plans;
  state.selectedRoutes = state.selectedRoutes.filter((id) => routes.some((route) => route.id === id));
  renderPois();
  renderRoutes();
  renderPlans();
  renderMarkers();
  renderSelected();
  renderPoiTable();
}

// --- Road map regions ----------------------------------------------------------
// The regions GraphHopper routes on. Ticking and unticking is kept here (regionDraft) until Apply, because
// applying starts a download and a build of several minutes (graphhopper/router.sh does the work).

let regions: Regions = { regions: [], selected: [], status: null };
let regionDraft: string[] | null = null; // the regions listed in the card, when they differ from what's chosen
let regionPoll: number | undefined;

const BUSY_STATES = ["starting", "downloading", "merging", "building"];
const regionNames = (ids: string[]): string =>
  ids.map((id) => regions.regions.find((r) => r.id === id)?.name ?? id).join(", ");
const sameRegions = (a: string[], b: string[]): boolean =>
  a.length === b.length && [...a].sort().join("+") === [...b].sort().join("+");
const idsOf = (key: string): string[] => key.split("+").filter(Boolean);

// The router is busy while it reports so, or while it serves other regions than the chosen ones (it checks
// for a new choice every few seconds, so right after Apply it hasn't noticed yet).
function routerBusy(): boolean {
  const status = regions.status;
  if (!status) return true;
  if (BUSY_STATES.includes(status.state)) return true;
  return status.state !== "error" && !sameRegions(idsOf(status.serving), regions.selected);
}

function renderRegions(): void {
  const draft = regionDraft ?? regions.selected;
  const status = regions.status;
  const busy = routerBusy();
  const noticed = status != null && sameRegions(idsOf(status.wanted), regions.selected);
  const line = $("region-status");
  line.className = `region-status ${status?.state === "error" ? "error" : busy ? "busy" : "ready"}`;
  line.textContent = !status
    ? "The routing container hasn't reported yet."
    : busy && !noticed && status.state !== "error"
      ? `Starting on ${regionNames(regions.selected)}… Routing still uses ${status.serving_names || "nothing yet"}.`
      : status.message || `Routing uses ${status.serving_names || "no regions yet"}.`;

  $("region-chosen").replaceChildren(
    ...draft.map((id) => {
      const region = regions.regions.find((r) => r.id === id);
      return h("li", {},
        h("span", { className: "name" }, region?.name ?? id),
        ...(regions.selected.includes(id) ? [] : [h("span", { className: "meta" }, "new")]),
        h("button", {
          title: `Take ${region?.name ?? id} out (applies on Apply)`,
          "aria-label": `Remove ${region?.name ?? id}`,
          disabled: draft.length === 1,
          onclick: () => setRegionDraft(draft.filter((other) => other !== id)),
        }, "×"));
    }),
  );

  const picker = $<HTMLSelectElement>("region-add");
  const unused = regions.regions.filter((r) => !draft.includes(r.id));
  const option = (r: Regions["regions"][number]) => h("option", { value: r.id }, r.name);
  picker.replaceChildren(
    h("option", { value: "" }, "add a region…"),
    ...unused.filter((r) => !r.custom).map(option),
    ...(unused.some((r) => r.custom)
      ? [h("optgroup", { label: "Added by you" }, ...unused.filter((r) => r.custom).map(option))]
      : []),
  );

  const changed = !sameRegions(draft, regions.selected);
  const retry = !changed && status?.state === "error"; // the last build failed: offer to run it again
  const apply = $<HTMLButtonElement>("region-apply");
  apply.disabled = !changed && !retry;
  apply.textContent = retry ? "Try again" : "Apply";
  $<HTMLButtonElement>("region-reset").disabled = !changed;
  apply.title = changed || retry
    ? `Build the road map for ${regionNames(draft)}`
    : "Change the regions above first";
  renderCustomRegions();
}

// Regions added in the app and not in use can be removed, from a list under the picker.
function renderCustomRegions(): void {
  const removable = regions.regions.filter((r) => r.custom && !regions.selected.includes(r.id));
  document.getElementById("region-custom-list")?.remove();
  if (!removable.length) return;
  $("regions-body").append(h("details", { id: "region-custom-list" },
    h("summary", {}, `Regions you added (${removable.length} not in use)`),
    h("ul", { className: "region-chosen" }, ...removable.map((region) =>
      h("li", {},
        h("span", { className: "name", title: region.url }, region.name),
        h("button", {
          className: "danger",
          title: "Remove this region from the list (its downloaded file stays in data/osm)",
          onclick: () => run(async () => {
            if (!(await askConfirm(`Remove "${region.name}" from the region list?`, "Remove"))) return;
            await api.removeRegion(region.id);
            regionDraft = regionDraft?.filter((id) => id !== region.id) ?? null;
            await loadRegions();
          }),
        }, "remove"))))));
}

function setRegionDraft(ids: string[]): void {
  regionDraft = sameRegions(ids, regions.selected) ? null : ids;
  renderRegions();
}

// Reloads the regions and the router's status; polls every 5 s while a build is under way.
async function loadRegions(): Promise<void> {
  regions = await api.regions();
  renderRegions();
  window.clearTimeout(regionPoll);
  if (routerBusy()) {
    regionPoll = window.setTimeout(() => void loadRegions().catch(() => undefined), 5000);
  }
}

async function applyRegions(): Promise<void> {
  const draft = regionDraft ?? regions.selected; // the same regions again retries a failed build
  const newOnes = draft.filter((id) => !regions.selected.includes(id));
  const ok = await askConfirm(
    `Route on ${regionNames(draft)}?` +
      (newOnes.length ? ` ${regionNames(newOnes)} will be downloaded (Georgia is about 350 MB) and` : "") +
      " the road map rebuilt, a few minutes per state. Routing keeps using the current map until the new one" +
      " is ready, then stops for about half a minute while it switches.",
    "Apply",
  );
  if (!ok) return;
  regions = await api.chooseRegions(draft);
  regionDraft = null;
  await loadRegions();
}

$<HTMLSelectElement>("region-add").onchange = (event) => {
  const picker = event.target as HTMLSelectElement;
  if (picker.value) setRegionDraft([...(regionDraft ?? regions.selected), picker.value]);
};
$("region-apply").onclick = () => run(applyRegions);
$("region-reset").onclick = () => setRegionDraft(regions.selected);
$("region-custom").onclick = () =>
  run(async () => {
    const values = await askForm("Add your own region", [
      { name: "name", label: "Name", value: "", hint: "e.g. Ontario" },
      {
        name: "url", label: "Download link", value: "",
        hint: "an OpenStreetMap extract ending in .osm.pbf, e.g. from download.geofabrik.de",
      },
    ], (input) =>
      !input.name.trim() ? "Give the region a name."
        : !/^https:\/\/\S+\.osm\.pbf$/.test(input.url.trim()) ? "The link must start with https:// and end with .osm.pbf."
        : null, "Add");
    if (!values) return;
    await api.addRegion(values.name, values.url);
    await loadRegions();
    notify(`Added "${values.name.trim()}". Pick it from "add a region…" and Apply to route on it.`);
  });

// --- Wire up controls -------------------------------------------------------

const stopMinutesInput = $<HTMLInputElement>("stop-minutes");
stopMinutesInput.onchange = () =>
  run(async () => {
    const minutes = Number(stopMinutesInput.value);
    if (stopMinutesInput.value.trim() === "" || !Number.isFinite(minutes) || minutes < 0 || minutes > 1440) {
      stopMinutesInput.value = String(defaultStopMinutes);
      notify("Minutes at each stop is a number from 0 to 1440.");
      return;
    }
    await api.updateSettings({ stop_minutes: minutes });
    await refresh();
  });

const labelSelect = $<HTMLSelectElement>("label-mode");
labelSelect.value = labelMode;
labelSelect.onchange = () => {
  labelMode = LABEL_MODES.find((mode) => mode === labelSelect.value) ?? DEFAULT_LABEL_MODE;
  try {
    localStorage.setItem(LABEL_KEY, labelMode);
  } catch {
    // Not stored; the choice still applies to this page view.
  }
  renderMarkers();
};

// Sidebar width: drag the handle (or use arrow keys on it); double-click resets. Remembered per browser.
const SIDEBAR_KEY = "route-camp.sidebar-width";
const SIDEBAR_DEFAULT = 340;
const SIDEBAR_MIN = 220;
const MAP_MIN = 300; // the map always keeps at least this much width

function setSidebarWidth(width: number, save = true): void {
  const max = Math.max(SIDEBAR_MIN, window.innerWidth - MAP_MIN);
  const clamped = Math.round(Math.min(max, Math.max(SIDEBAR_MIN, width)));
  document.body.style.setProperty("--sidebar-width", `${clamped}px`);
  map.resize();
  if (!save) return;
  try {
    localStorage.setItem(SIDEBAR_KEY, String(clamped));
  } catch {
    // Not stored; the width still applies to this page view.
  }
}

try {
  const stored = Number(localStorage.getItem(SIDEBAR_KEY));
  if (stored) setSidebarWidth(stored, false);
} catch {
  // Storage unavailable: keep the default width.
}

const resizer = $("sidebar-resizer");
resizer.onpointerdown = (event: PointerEvent) => {
  event.preventDefault();
  resizer.setPointerCapture(event.pointerId);
  resizer.classList.add("dragging");
  document.body.classList.add("resizing");
};
resizer.onpointermove = (event: PointerEvent) => {
  if (resizer.hasPointerCapture(event.pointerId)) setSidebarWidth(event.clientX, false);
};
const endResize = (event: PointerEvent) => {
  if (!resizer.hasPointerCapture(event.pointerId)) return;
  resizer.releasePointerCapture(event.pointerId);
  resizer.classList.remove("dragging");
  document.body.classList.remove("resizing");
  setSidebarWidth($("sidebar").getBoundingClientRect().width);
};
resizer.onpointerup = endResize;
resizer.onpointercancel = endResize;
resizer.ondblclick = () => setSidebarWidth(SIDEBAR_DEFAULT);
resizer.onkeydown = (event: KeyboardEvent) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  const width = $("sidebar").getBoundingClientRect().width;
  setSidebarWidth(width + (event.key === "ArrowRight" ? 20 : -20));
};

// Each section header toggles its body; the state is remembered like the folders.
for (const toggle of document.querySelectorAll<HTMLButtonElement>(".section-toggle")) {
  const section = toggle.dataset.section ?? "";
  const key = `section/${section}`;
  const body = $(`${section}-body`);
  const apply = () => {
    const isCollapsed = collapsed.has(key);
    toggle.setAttribute("aria-expanded", String(!isCollapsed));
    body.hidden = isCollapsed;
  };
  toggle.onclick = () => {
    setCollapsed(key, !collapsed.has(key));
    apply();
  };
  apply();
}

$("tag-selected").onclick = () =>
  run(async () => {
    const input = $<HTMLInputElement>("tag-input");
    const name = input.value.trim();
    if (!name || state.selected.length === 0) {
      notify("Type a tag name and select at least one POI.");
      return;
    }
    const tag = await api.createTag(name);
    await Promise.all(state.selected.map((id) => api.tagItem(tag.id, "poi", id)));
    input.value = "";
    await refresh();
  });

$("icon-selected").onclick = () =>
  run(async () => {
    const pois = selectedPois();
    if (!pois.length) {
      notify("Select the POIs to set the icon of first.");
      return;
    }
    const shared = pois.every((poi) => poi.symbol === pois[0].symbol) ? pois[0].symbol : null;
    const values = await askForm(`Icon for ${pois.length} selected POI${pois.length === 1 ? "" : "s"}`, [
      { name: "symbol", label: "Icon", value: shared ?? "", options: symbolOptions(shared),
        hint: "shown on the map and sent to the Garmin as the POI's symbol" },
    ], () => null, "Set icon");
    if (!values) return;
    const symbol = values.symbol || null;
    await forEachPoi(pois.filter((poi) => poi.symbol !== symbol), async (poi) => { await api.updatePoi(poi.id, { symbol }); });
    await refresh();
  });

$("delete-selected").onclick = () =>
  run(async () => {
    const pois = selectedPois();
    if (!pois.length) {
      notify("Select the POIs to delete first.");
      return;
    }
    await deletePois(pois, `the ${pois.length} selected POI${pois.length === 1 ? "" : "s"}`, null);
  });

// Takes a tag off the selected POIs that have it. No confirm: the Undo bar puts it back.
$("untag-selected").onclick = () =>
  run(async () => {
    const input = $<HTMLInputElement>("tag-input");
    const name = input.value.trim().toLowerCase();
    if (!name || state.selected.length === 0) {
      notify("Type a tag name and select at least one POI.");
      return;
    }
    const pois = selectedPois().filter((poi) => poi.tags.includes(name));
    const found = (await api.listTags()).find((t) => t.name === name);
    if (!found || pois.length === 0) {
      notify(`None of the ${state.selected.length} selected POIs has the tag "${name}".`);
      return;
    }
    const ids = pois.map((poi) => poi.id);
    await forEachPoi(pois, (poi) => api.untagItem(found.id, "poi", poi.id));
    input.value = "";
    await refresh();
    showUndo(`Removed "${name}" from ${ids.length} POI${ids.length === 1 ? "" : "s"}.`, () => run(() => retagPois(name, ids)));
  });

$("route-create").onclick = () => run(createRouteFromSelection);
$("append-selected").onclick = () => run(appendSelectionToRoute);
$("selected-clear").onclick = () => setSelectedOrder([]);
$("paste-set").onclick = () => applyPoiList(true);
$("paste-add").onclick = () => applyPoiList(false);

for (const tab of document.querySelectorAll<HTMLButtonElement>(".view-tabs button")) {
  tab.onclick = () => setView(tab.dataset.view === "pois" ? "pois" : "map");
}
$("poi-filter").oninput = renderPoiTable;
$("poi-tag").onchange = renderPoiTable;
$("poi-tick-shown").onclick = () => tickShown(true);
$("poi-untick-shown").onclick = () => tickShown(false);
$("poi-new").onclick = () => run(() => editPoi(null));

// Click a heading to sort by it; again to reverse. Numbers sort highest first, text A to Z; blanks last.
for (const th of document.querySelectorAll<HTMLElement>("#poi-table th[data-sort]")) {
  const key = th.dataset.sort as SortKey;
  const sortBy = () => {
    poiSort = poiSort.key === key
      ? { key, descending: !poiSort.descending }
      : { key, descending: NUMERIC_SORT.includes(key) };
    try {
      localStorage.setItem(SORT_KEY, JSON.stringify(poiSort));
    } catch {
      // Not stored; the sort still applies to this page view.
    }
    renderPoiTable();
  };
  th.tabIndex = 0;
  th.title = "Sort by this column";
  th.onclick = sortBy;
  th.onkeydown = (event: KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      sortBy();
    }
  };
}

try {
  if (localStorage.getItem(VIEW_KEY) === "pois") setView("pois");
} catch {
  // Storage unavailable: start on the map.
}

// Hides the drawn route and unselects POIs and routes; nothing is deleted.
$("map-clear").onclick = () => {
  clearShownRoute();
  state.selected = [];
  state.selectedRoutes = [];
  renderSelection();
  renderRoutes();
};

$("plan-create").onclick = () =>
  run(async () => {
    const input = $<HTMLInputElement>("plan-name");
    const name = input.value.trim();
    if (!name) {
      notify("Name the plan first.");
      return;
    }
    await api.createPlan({ name });
    input.value = "";
    await refresh();
  });

$("gpx-import").onclick = () =>
  run(async () => {
    const input = $<HTMLInputElement>("gpx-file");
    const file = input.files?.[0];
    if (!file) {
      notify("Choose a .gpx or rally .csv file first.");
      return;
    }
    // A .csv is a rally POI list (code, lat, lon, points, state); anything else is read as GPX.
    const rally = file.name.toLowerCase().endsWith(".csv");
    const message = rally ? rallyImportMessage(await api.importRally(file)) : importMessage(await api.importGpx(file));
    input.value = "";
    notify(message);
    await refresh();
  });

await run(refresh);
void run(loadRegions);
