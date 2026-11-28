# BEGIN LICENSE HEADER
# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Scott Rogers <scott@scottandrewrogers.com>
#
# Part of route-camp. Licensed under the Apache License, Version 2.0;
# see the LICENSE and NOTICE files in the repository root.
# Redistributions must retain this notice and the NOTICE file.
# END LICENSE HEADER
"""Road map regions: the OpenStreetMap extracts GraphHopper routes on.

The routing container (graphhopper/router.sh) builds one road graph from the chosen regions, merged. The
backend and the router share a folder (Settings.routing_dir) and talk through three JSON files:

- wanted.json, written here: the chosen regions, ``{"requested_at", "regions": [{"id", "name", "url"}]}``.
  The router seeds it from OSM_URL / REGION_NAME on its first start.
- custom.json, written here: regions added in the app, ``[{"id", "name", "url"}]``.
- status.json, written by the router: ``{"state", "message", "serving", "serving_names", "wanted", "updated_at"}``.

Built-in regions are the US states (and DC and Puerto Rico) from Geofabrik.
"""

import json
import os
import re
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path

GEOFABRIK_US = "https://download.geofabrik.de/north-america/us/{}-latest.osm.pbf"

US_STATES = [
    "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware",
    "District of Columbia", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas",
    "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi",
    "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York",
    "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Puerto Rico",
    "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia",
    "Washington", "West Virginia", "Wisconsin", "Wyoming",
]

# The router accepts only these, so nothing odd reaches a file name or a download.
ID_PATTERN = re.compile(r"^[a-z0-9][a-z0-9-]{0,59}$")
URL_PATTERN = re.compile(r"^https://[^\s]+\.osm\.pbf$")


class RegionError(ValueError):
    """A bad region choice or a region that can't be added or removed; the message is for the user."""


@dataclass
class Region:
    id: str
    name: str
    url: str
    custom: bool = False


def slug(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:60]


BUILT_IN = [Region(slug(name), name, GEOFABRIK_US.format(slug(name))) for name in US_STATES]


class RegionStore:
    def __init__(self, folder: str | Path):
        self.folder = Path(folder)

    def _read(self, name: str, default):
        try:
            return json.loads((self.folder / name).read_text())
        except (OSError, ValueError):
            return default

    def _write(self, name: str, data) -> None:
        self.folder.mkdir(parents=True, exist_ok=True)
        tmp = self.folder / f".{name}.tmp"
        tmp.write_text(json.dumps(data, indent=2))
        os.replace(tmp, self.folder / name)  # the router never sees a half-written file

    def custom(self) -> list[Region]:
        return [Region(r["id"], r["name"], r["url"], True) for r in self._read("custom.json", []) if _valid(r)]

    def selected(self) -> list[Region]:
        wanted = self._read("wanted.json", {})
        return [Region(r["id"], r["name"], r["url"]) for r in wanted.get("regions", []) if _valid(r)]

    def regions(self) -> list[Region]:
        """Built-in and added regions, plus any chosen region in neither (e.g. seeded from OSM_URL)."""
        known = BUILT_IN + self.custom()
        ids = {r.id for r in known}
        extra = [Region(r.id, r.name, r.url, True) for r in self.selected() if r.id not in ids]
        return known + extra

    def status(self) -> dict | None:
        return self._read("status.json", None)

    def select(self, ids: list[str]) -> list[Region]:
        by_id = {r.id: r for r in self.regions()}
        unknown = [i for i in ids if i not in by_id]
        if unknown:
            raise RegionError(f"Unknown region: {', '.join(unknown)}")
        chosen = [by_id[i] for i in dict.fromkeys(ids)]
        if not chosen:
            raise RegionError("Choose at least one region.")
        self._write("wanted.json", {
            "requested_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "regions": [{"id": r.id, "name": r.name, "url": r.url} for r in chosen],
        })
        return chosen

    def add_custom(self, name: str, url: str) -> Region:
        name, url = name.strip(), url.strip()
        region_id = slug(name)
        if not region_id or not ID_PATTERN.match(region_id):
            raise RegionError("Give the region a name with letters or numbers.")
        if not URL_PATTERN.match(url):
            raise RegionError("The link must start with https:// and end with .osm.pbf, like Geofabrik's downloads.")
        if region_id in {r.id for r in self.regions()}:
            raise RegionError(f'There is already a region called "{name}".')
        added = Region(region_id, name, url, True)
        self._write("custom.json", [_plain(r) for r in self.custom()] + [_plain(added)])
        return added

    def remove_custom(self, region_id: str) -> None:
        custom = self.custom()
        if region_id not in {r.id for r in custom}:
            raise RegionError("Only regions added in the app can be removed.")
        if region_id in {r.id for r in self.selected()}:
            raise RegionError("That region is in use for routing; untick it and apply first.")
        self._write("custom.json", [_plain(r) for r in custom if r.id != region_id])


def _valid(r) -> bool:
    return (
        isinstance(r, dict)
        and isinstance(r.get("id"), str) and bool(ID_PATTERN.match(r["id"]))
        and isinstance(r.get("url"), str) and bool(URL_PATTERN.match(r["url"]))
        and isinstance(r.get("name"), str)
    )


def _plain(region: Region) -> dict:
    data = asdict(region)
    data.pop("custom")
    return data
