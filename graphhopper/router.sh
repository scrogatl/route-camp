#!/bin/bash
# BEGIN LICENSE HEADER
# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Scott Rogers <scott@scottandrewrogers.com>
#
# Part of route-camp. Licensed under the Apache License, Version 2.0;
# see the LICENSE and NOTICE files in the repository root.
# Redistributions must retain this notice and the NOTICE file.
# END LICENSE HEADER
# Keeps GraphHopper serving the road graph for the regions chosen in the UI.
#
# The backend writes the chosen regions to $ROUTING/wanted.json:
#   {"requested_at": "...", "regions": [{"id": "georgia", "name": "Georgia", "url": "https://...osm.pbf"}, ...]}
# This loop notices a new choice, downloads any region it lacks into $OSM/<id>-latest.osm.pbf, merges
# several into one extract with osmium, and builds a graph for that set in $CACHE/<ids joined by +>. The
# graph being served keeps answering until the new one is built; then the server restarts on it (about
# half a minute without routing). A set built before is reused, so switching back needs no build.
# Progress goes to $ROUTING/status.json, which the UI shows. The set being served is kept in
# $ROUTING/served.json, so after a restart routing comes back on it at once, before any pending build.
set -u

ROUTING=/data/routing
OSM=/data/osm
CACHE=/graph-cache
CONFIG=/config/config.yml
GH=/graphhopper/graphhopper.sh
WANTED=$ROUTING/wanted.json
STATUS=$ROUTING/status.json
BUILD_LOG=$ROUTING/build.log
SERVED=$ROUTING/served.json # the set last served, so a restart can serve it at once

server_pid=""
serving=""        # set key of the graph being served, e.g. "florida+georgia"
serving_names=""  # its regions' names, e.g. "Florida, Georgia"
serving_input=""  # its OSM file
failed=""         # "<key> <requested_at>" of the last failed build, so it isn't retried until applied again

mkdir -p "$ROUTING" "$OSM" "$CACHE"

# status STATE MESSAGE: writes status.json (atomically) for the backend to read.
status() {
  jq -n --arg state "$1" --arg message "$2" --arg serving "$serving" --arg serving_names "$serving_names" \
    --arg wanted "$(wanted_key)" --arg updated_at "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
    '{state: $state, message: $message, serving: $serving, serving_names: $serving_names,
      wanted: $wanted, updated_at: $updated_at}' > "$STATUS.tmp" && mv "$STATUS.tmp" "$STATUS"
  echo "## router: $1: $2"
}

# The first start has no choice yet: take the region from the environment (OSM_URL / REGION_NAME).
seed_wanted() {
  [ -s "$WANTED" ] && return
  local id=${REGION_NAME:-georgia} url=${OSM_URL:-https://download.geofabrik.de/north-america/us/georgia-latest.osm.pbf}
  jq -n --arg id "$id" --arg name "${id^}" --arg url "$url" \
    '{requested_at: "initial", regions: [{id: $id, name: $name, url: $url}]}' > "$WANTED"
}

# Chosen regions as "id url name" lines, sorted by id; only safe ids and https .osm.pbf URLs.
wanted_regions() {
  jq -r '.regions[]? | "\(.id) \(.url) \(.name)"' "$WANTED" 2>/dev/null | sort -u -k1,1 \
    | grep -E '^[a-z0-9][a-z0-9-]* https://[^ ]+\.osm\.pbf ' || true
}

wanted_key() { wanted_regions | awk '{print $1}' | paste -sd+; }
wanted_names() { wanted_regions | cut -d' ' -f3- | paste -sd, | sed 's/,/, /g'; }
requested_at() { jq -r '.requested_at // ""' "$WANTED" 2>/dev/null; }

start_server() { # INPUT GRAPH
  "$GH" -i "$1" -o "$2" -c "$CONFIG" &
  server_pid=$!
}

stop_server() {
  [ -n "$server_pid" ] || return 0
  kill "$server_pid" 2>/dev/null
  wait "$server_pid" 2>/dev/null
  server_pid=""
}

# Waits up to 10 minutes for the server to answer /health.
wait_healthy() {
  for _ in $(seq 1 120); do
    curl -sf http://localhost:8989/health >/dev/null && return 0
    kill -0 "$server_pid" 2>/dev/null || return 1
    sleep 5
  done
  return 1
}

# build KEY: download, merge and build the graph for the chosen regions, then serve it.
build() {
  local key=$1 names files=() n=0 total input graph
  names=$(wanted_names)
  total=$(wanted_regions | wc -l)
  while read -r id url name; do
    n=$((n + 1))
    local file=$OSM/$id-latest.osm.pbf
    files+=("$file")
    [ -s "$file" ] && continue
    status downloading "Downloading $name ($n of $total). Routing still uses ${serving_names:-nothing yet}."
    if ! wget -q -O "$file.part" "$url"; then
      rm -f "$file.part"
      status error "Could not download $name from $url."
      return 1
    fi
    mv "$file.part" "$file"
  done < <(wanted_regions)

  if [ ${#files[@]} -eq 1 ]; then
    input=${files[0]}
  else
    input=$OSM/merged-$key.osm.pbf
    if [ ! -s "$input" ]; then
      status merging "Joining $names into one road map. Routing still uses ${serving_names:-nothing yet}."
      # Extracts downloaded on different days hold different versions of the roads on a shared border, and
      # merge keeps every version; GraphHopper then fails on the duplicate node ids. time-filter keeps only
      # the newest version of each object.
      if ! { osmium merge "${files[@]}" -o "$input.all" -f pbf --overwrite \
          && osmium time-filter -F pbf "$input.all" -o "$input.part" -f pbf --overwrite; } >"$BUILD_LOG" 2>&1; then
        rm -f "$input.all" "$input.part"
        status error "Could not join $names: $(tail -n 3 "$BUILD_LOG" | tr '\n' ' ')"
        return 1
      fi
      rm -f "$input.all"
      mv "$input.part" "$input"
    fi
  fi

  graph=$CACHE/$key
  if [ ! -d "$graph" ]; then
    status building "Building the road graph for $names. This takes a few minutes per state; routing still uses ${serving_names:-nothing yet}."
    rm -rf "$graph.part"
    if ! "$GH" --import -i "$input" -o "$graph.part" -c "$CONFIG" >"$BUILD_LOG" 2>&1; then
      rm -rf "$graph.part"
      status error "Building the road graph for $names failed: $(grep -m1 -iE 'exception|error' "$BUILD_LOG" | cut -c1-300)"
      return 1
    fi
    mv "$graph.part" "$graph"
  fi

  status starting "Switching routing to $names (about half a minute without routing)."
  local old_input=$serving_input old_key=$serving old_names=$serving_names
  stop_server
  start_server "$input" "$graph"
  if wait_healthy; then
    serving=$key serving_names=$names serving_input=$input
    save_served
    status ready "Routing uses $names."
    return 0
  fi
  stop_server
  if [ -n "$old_key" ]; then # go back to the graph that worked
    start_server "$old_input" "$CACHE/$old_key"
    wait_healthy
  fi
  status error "GraphHopper would not start on the graph for $names; routing still uses ${old_names:-nothing}."
  return 1
}

save_served() {
  jq -n --arg key "$serving" --arg names "$serving_names" --arg input "$serving_input" \
    '{key: $key, names: $names, input: $input}' > "$SERVED.tmp" && mv "$SERVED.tmp" "$SERVED"
}

# On start, serve the set that was served before (if its graph is still there) while anything newly
# chosen is built, rather than leaving routing off until that build is done.
restore_served() {
  local key names input
  key=$(jq -r '.key // ""' "$SERVED" 2>/dev/null)
  names=$(jq -r '.names // ""' "$SERVED" 2>/dev/null)
  input=$(jq -r '.input // ""' "$SERVED" 2>/dev/null)
  [ -n "$key" ] && [ -d "$CACHE/$key" ] && [ -s "$input" ] || return 0
  status starting "Starting routing on $names."
  start_server "$input" "$CACHE/$key"
  if wait_healthy; then
    serving=$key serving_names=$names serving_input=$input
    status ready "Routing uses $names."
  else
    stop_server
  fi
}

trap 'stop_server; exit 0' TERM INT

seed_wanted
status starting "Starting routing."
restore_served
while true; do
  key=$(wanted_key)
  attempt="$key $(requested_at)"
  if [ -n "$key" ] && [ "$key" != "$serving" ] && [ "$attempt" != "$failed" ]; then
    build "$key" || failed=$attempt
  elif [ -n "$serving" ] && ! kill -0 "$server_pid" 2>/dev/null; then
    status starting "GraphHopper stopped; restarting it on $serving_names."
    start_server "$serving_input" "$CACHE/$serving"
    wait_healthy && status ready "Routing uses $serving_names."
  fi
  sleep 5 &
  wait $!
done
