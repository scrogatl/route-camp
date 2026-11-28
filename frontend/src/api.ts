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
//   2026-11-06 11:34:33 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 94cc64e | Rename routes, and one toolbar for the selected route
//   2026-11-06 10:59:13 -0500 | Scott Rogers <scott@scottandrewrogers.com> | f9b12e3 | Duplicate a route, and a route table with arrival times
//   2026-11-06 06:20:07 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 108a72d | Add time at each stop: a default for all stops and a bonus's own minutes
//   2026-11-05 18:10:22 -0500 | Scott Rogers <scott@scottandrewrogers.com> | c781a84 | Bonuses table, ordered Selected list, and create a route in that order
//   2026-11-05 17:07:59 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 88bba4f | Route from a folder, optimize review, stop editing, show and plans
//   2026-11-05 16:31:41 -0500 | Scott Rogers <scott@scottandrewrogers.com> | f40e901 | Show and edit POI scores in the POI list
//   2026-11-05 16:18:11 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 24b208b | Add tag all / untag all to POI folders
//   2026-11-05 16:05:14 -0500 | Scott Rogers <scott@scottandrewrogers.com> | b6bd2fa | Group POIs and routes into tag folders; collapsible sections
//   2026-11-05 13:54:45 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 40b262d | Add plans UI, GPX track import report and replace confirmation
//   2026-11-05 13:14:25 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 6223ce0 | Add Vite + MapLibre frontend
// END LICENSE HEADER
export type Profile = "car" | "fun";
export type ItemKind = "poi" | "route" | "plan";
export type LonLat = [number, number];

export interface POI {
  id: number;
  name: string;
  lat: number;
  lon: number;
  notes: string | null;
  score: number | null;
  state: string | null; // e.g. "GA", from a rally CSV
  stop_minutes: number | null; // minutes at this stop; null means the default
  symbol: string | null; // Garmin symbol name, as in a GPX <sym> ("Gas Station"); null is the plain marker
  tags: string[];
}

// What a POI is created or updated with: everything but its id.
export type POIFields = Omit<POI, "id">;

export interface RouteLeg {
  distance_m: number;
  time_s: number; // driving time
}

export interface Route {
  id: number;
  name: string;
  notes: string | null;
  profile: Profile;
  poi_ids: number[];
  distance_m: number | null;
  time_s: number | null; // driving time
  stop_s: number; // time at the stops (not the first or last unless they have their own minutes)
  total_s: number | null; // driving plus stops; null without a driving time
  geometry: LonLat[] | null;
  geometry_source: "calculated" | "imported" | null;
  legs: RouteLeg[] | null; // one per pair of consecutive stops; null until calculated, or for a GPX track
  tags: string[];
}

export interface Plan {
  id: number;
  name: string;
  notes: string | null;
  route_ids: number[];
  tags: string[];
  distance_m: number;
  time_s: number; // driving time
  stop_s: number;
  total_s: number;
  routes_total: number;
  routes_with_distance: number;
  routes_with_time: number;
}

export interface Region {
  id: string;
  name: string;
  url: string; // an OpenStreetMap extract (.osm.pbf)
  custom: boolean; // added in the app, so it can be removed
}

// What the routing container reports while it downloads, joins and builds the chosen regions.
export interface RoutingStatus {
  state: "starting" | "downloading" | "merging" | "building" | "ready" | "error" | string;
  message: string;
  serving: string; // ids of the regions routing uses now, joined by "+"
  serving_names: string;
  wanted: string; // ids of the chosen regions, joined by "+"
  updated_at: string;
}

export interface Regions {
  regions: Region[];
  selected: string[];
  status: RoutingStatus | null;
}

export interface AppSettings {
  stop_minutes: number; // default minutes at each stop
  start_minutes: number; // rally start, minutes after midnight
}

export interface OrderSummary {
  poi_ids: number[];
  distance_m: number | null;
  time_s: number | null;
}

// A proposed stop order from the optimize preview. Nothing is saved until the user accepts it.
export interface OptimizePreview {
  source: "graphhopper" | "haversine" | "none";
  current: OrderSummary;
  proposed: OrderSummary;
  geometry: LonLat[] | null;
}

export interface Tag {
  id: number;
  name: string;
}

export interface ClientConfig {
  map_style_url: string;
  routing_profiles: Profile[];
}

export interface ImportedRoute {
  id: number;
  name: string;
  kind: "route" | "track";
  status: "created" | "matched";
}

export interface ImportSummary {
  tag: string | null; // the file's name, added to every new POI; null when the import made none
  pois_created: number;
  pois_matched: number;
  routes_created: number;
  routes_matched: number;
  routes: ImportedRoute[];
}

export interface RallyImportSummary {
  tag: string | null; // the file's name, added to every new POI; null when the import made none
  rows: number; // POIs in the file
  pois_created: number;
  pois_matched: number;
  pois_updated: number;
  created: string[];
  updated: string[];
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: init.body && !(init.body instanceof FormData) ? { "Content-Type": "application/json" } : undefined,
  });
  if (!response.ok) {
    throw new ApiError(response.status, `${response.status} ${await response.text()}`);
  }
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

const send = (method: string, body?: unknown): RequestInit => ({
  method,
  body: body === undefined ? undefined : JSON.stringify(body),
});

export const api = {
  config: () => request<ClientConfig>("/config"),

  listPois: () => request<POI[]>("/pois"),
  createPoi: (poi: POIFields) => request<POI>("/pois", send("POST", poi)),
  settings: () => request<AppSettings>("/settings"),
  regions: () => request<Regions>("/regions"),
  chooseRegions: (selected: string[]) => request<Regions>("/regions", send("PUT", { selected })),
  addRegion: (name: string, url: string) => request<Regions>("/regions/custom", send("POST", { name, url })),
  removeRegion: (id: string) => request<void>(`/regions/custom/${encodeURIComponent(id)}`, send("DELETE")),
  updateSettings: (patch: Partial<AppSettings>) => request<AppSettings>("/settings", send("PATCH", patch)),
  updatePoi: (id: number, patch: Partial<POIFields>) => request<POI>(`/pois/${id}`, send("PATCH", patch)),
  deletePoi: (id: number) => request<void>(`/pois/${id}`, send("DELETE")),

  listRoutes: () => request<Route[]>("/routes"),
  createRoute: (route: { name: string; profile: Profile; poi_ids: number[] }) =>
    request<Route>("/routes", send("POST", route)),
  updateRoute: (id: number, patch: Partial<Pick<Route, "name" | "tags" | "poi_ids">>) =>
    request<Route>(`/routes/${id}`, send("PATCH", patch)),
  duplicateRoute: (id: number, name: string) => request<Route>(`/routes/${id}/duplicate`, send("POST", { name })),
  deleteRoute: (id: number) => request<void>(`/routes/${id}`, send("DELETE")),
  calculateRoute: (id: number, replaceImported: boolean) =>
    request<Route>(`/routes/${id}/calculate?replace_imported=${replaceImported}`, send("POST")),
  previewOptimize: (id: number, replaceImported: boolean) =>
    request<OptimizePreview>(`/routes/${id}/optimize-preview?replace_imported=${replaceImported}`, send("POST")),
  optimizeRoute: (id: number, replaceImported: boolean) =>
    request<{ route: Route; source: string }>(`/routes/${id}/optimize?replace_imported=${replaceImported}`, send("POST")),
  routeGpxUrl: (id: number, track = false) => `/api/routes/${id}/gpx?track=${track}`,

  listPlans: () => request<Plan[]>("/plans"),
  createPlan: (plan: { name: string; route_ids?: number[]; tags?: string[] }) =>
    request<Plan>("/plans", send("POST", plan)),
  updatePlan: (id: number, patch: Partial<Pick<Plan, "name" | "route_ids" | "tags">>) =>
    request<Plan>(`/plans/${id}`, send("PATCH", patch)),
  deletePlan: (id: number) => request<void>(`/plans/${id}`, send("DELETE")),

  listTags: () => request<Tag[]>("/tags"),
  createTag: (name: string) => request<Tag>("/tags", send("POST", { name })),
  tagItem: (tagId: number, kind: ItemKind, id: number) =>
    request<void>(`/tags/${tagId}/items`, send("POST", { kind, id })),
  untagItem: (tagId: number, kind: ItemKind, id: number) =>
    request<void>(`/tags/${tagId}/items/${kind}/${id}`, send("DELETE")),

  importGpx: (file: File) => {
    const body = new FormData();
    body.append("file", file);
    return request<ImportSummary>("/gpx/import", { method: "POST", body });
  },
  importRally: (file: File) => {
    const body = new FormData();
    body.append("file", file);
    return request<RallyImportSummary>("/rally/import", { method: "POST", body });
  },
};
