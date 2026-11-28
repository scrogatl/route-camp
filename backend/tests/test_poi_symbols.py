# BEGIN LICENSE HEADER
# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Scott Rogers <scott@scottandrewrogers.com>
#
# Part of route-camp. Licensed under the Apache License, Version 2.0;
# see the LICENSE and NOTICE files in the repository root.
# Redistributions must retain this notice and the NOTICE file.
# END LICENSE HEADER
from app.gpx import parse_gpx
from tests.helpers import gpx, import_gpx_bytes


def _poi(client, name: str, lat: float, **extra) -> dict:
    response = client.post("/api/pois", json={"name": name, "lat": lat, "lon": -83.5, **extra})
    assert response.status_code == 201, response.text
    return response.json()


def test_set_and_clear_a_symbol(client):
    poi = _poi(client, "Fuel", 31.5, symbol="Gas Station")
    assert poi["symbol"] == "Gas Station"
    assert client.patch(f"/api/pois/{poi['id']}", json={"symbol": "Restaurant"}).json()["symbol"] == "Restaurant"
    assert client.patch(f"/api/pois/{poi['id']}", json={"name": "Fuel stop"}).json()["symbol"] == "Restaurant"
    assert client.patch(f"/api/pois/{poi['id']}", json={"symbol": None}).json()["symbol"] is None
    assert _poi(client, "Plain", 31.6)["symbol"] is None


def test_gpx_import_reads_sym_for_new_pois_only(client):
    client.post("/api/pois", json={"name": "Old", "lat": 31.0, "lon": -83.0, "symbol": "Residence"})
    body = (
        '<wpt lat="31.0" lon="-83.0"><name>Old</name><sym>Flag, Blue</sym></wpt>'
        '<wpt lat="32.0" lon="-83.0"><name>Camp</name><sym>Campground</sym></wpt>'
        '<rte><name>R</name><rtept lat="33.0" lon="-83.0"><name>Lunch</name><sym>Restaurant</sym></rtept>'
        '<rtept lat="32.0" lon="-83.0"><name>Camp</name></rtept></rte>'
    )
    import_gpx_bytes(client, gpx(body))
    symbols = {p["name"]: p["symbol"] for p in client.get("/api/pois").json()}
    assert symbols == {"Old": "Residence", "Camp": "Campground", "Lunch": "Restaurant"}


def test_gpx_export_writes_sym(client):
    fuel = _poi(client, "Fuel", 31.5, symbol="Gas Station")
    plain = _poi(client, "Plain", 31.6)
    route = client.post("/api/routes", json={"name": "R", "poi_ids": [fuel["id"], plain["id"]]}).json()
    parsed = parse_gpx(client.get(f"/api/routes/{route['id']}/gpx").content)
    assert {w.name: w.sym for w in parsed.waypoints} == {"Fuel": "Gas Station", "Plain": None}
    assert [(p.name, p.sym) for p in parsed.routes[0].points] == [("Fuel", "Gas Station"), ("Plain", None)]
