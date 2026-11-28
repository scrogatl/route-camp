# BEGIN LICENSE HEADER
# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Scott Rogers <scott@scottandrewrogers.com>
#
# Part of route-camp. Licensed under the Apache License, Version 2.0;
# see the LICENSE and NOTICE files in the repository root.
# Redistributions must retain this notice and the NOTICE file.
# END LICENSE HEADER
from app.services import file_tag_name
from tests.helpers import gpx


def _wpt(name: str, lat: float, lon: float) -> str:
    return f'<wpt lat="{lat}" lon="{lon}"><name>{name}</name></wpt>'


def _import(client, file_name: str, body: str) -> dict:
    response = client.post("/api/gpx/import", files={"file": (file_name, gpx(body), "application/gpx+xml")})
    assert response.status_code == 200, response.text
    return response.json()


def _tags(client) -> dict[str, list[str]]:
    return {p["name"]: p["tags"] for p in client.get("/api/pois").json()}


def test_file_tag_name():
    assert file_tag_name("SNAFU_2026.gpx") == "snafu_2026"
    assert file_tag_name("C:\\Users\\me\\Rally Points.csv") == "rally points"
    assert file_tag_name("bonus.list.gpx") == "bonus.list"
    assert file_tag_name("") is None and file_tag_name(None) is None


def test_new_gpx_pois_are_tagged_with_the_file_name(client):
    summary = _import(client, "Day One.gpx", _wpt("ABAC 510", 31.5, -83.5) + _wpt("BENH 300", 32.0, -83.0))
    assert summary["tag"] == "day one"
    assert _tags(client) == {"ABAC 510": ["day one"], "BENH 300": ["day one"]}


def test_existing_pois_keep_their_tags(client):
    client.post("/api/pois", json={"name": "ABAC 510", "lat": 31.5, "lon": -83.5, "tags": ["mine"]})
    summary = _import(client, "rally.gpx", _wpt("ABAC 510", 31.5, -83.5) + _wpt("NEW 1", 33.0, -84.0))
    assert summary["pois_matched"] == 1 and summary["tag"] == "rally"
    assert _tags(client) == {"ABAC 510": ["mine"], "NEW 1": ["rally"]}

    again = _import(client, "rally.gpx", _wpt("NEW 1", 33.0, -84.0))  # nothing new
    assert again["tag"] is None


def test_new_rally_csv_pois_are_tagged_with_the_file_name(client):
    text = "ABAC,31.5,-83.5,510,GA,,\nBENH,32.0,-83.0,300,GA,,\n"
    response = client.post("/api/rally/import", files={"file": ("SNAFU 2026.csv", text.encode(), "text/csv")})
    assert response.status_code == 200, response.text
    assert response.json()["tag"] == "snafu 2026"
    assert _tags(client) == {"ABAC": ["snafu 2026"], "BENH": ["snafu 2026"]}
