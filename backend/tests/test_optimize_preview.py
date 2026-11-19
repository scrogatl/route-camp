# BEGIN LICENSE HEADER
# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Scott Rogers <scott@scottandrewrogers.com>
#
# Part of route-camp. Licensed under the Apache License, Version 2.0;
# see the LICENSE and NOTICE files in the repository root.
# Redistributions must retain this notice and the NOTICE file.
#
# Commit history (date time tz | author <email> | commit | message):
#   2026-11-06 10:59:13 -0500 | Scott Rogers <scott@scottandrewrogers.com> | f9b12e3 | Duplicate a route, and a route table with arrival times
#   2026-11-05 17:04:04 -0500 | Scott Rogers <scott@scottandrewrogers.com> | b1b94e3 | Preview an optimized stop order without saving it
# END LICENSE HEADER
from app.geo import haversine_m
from app.optimize import haversine_time_matrix
from app.routing import RouteResult, RoutingError
from tests.helpers import routes

# Stops on one meridian, 0.1 degree (about 11 km) apart, listed as 0, 3, 1, 2.
LAT = [34.0, 34.3, 34.1, 34.2]


class FakeGraphHopper:
    """Straight-line routing, so totals are predictable. `fail=True` simulates GraphHopper being down."""

    def __init__(self, fail: bool = False):
        self.fail = fail

    def route(self, points, profile):
        if self.fail:
            raise RoutingError("down")
        pts = [(lat, lon) for lon, lat in points]
        legs = [{"distance_m": haversine_m(a, b), "time_s": haversine_m(a, b) / 13.9} for a, b in zip(pts, pts[1:])]
        distance = sum(leg["distance_m"] for leg in legs)
        return RouteResult(geometry=points, distance_m=distance, time_s=distance / 13.9, legs=legs)

    def matrix(self, points, profile):
        if self.fail:
            raise RoutingError("down")
        return haversine_time_matrix([(lat, lon) for lon, lat in points])

    def close(self):
        pass


def _route_with_stops(client, lats):
    ids = []
    for index, lat in enumerate(lats):
        poi = client.post("/api/pois", json={"name": f"P{index}", "lat": lat, "lon": -83.5}).json()
        ids.append(poi["id"])
    route = client.post("/api/routes", json={"name": "Preview", "profile": "car", "poi_ids": ids}).json()
    return route, ids


def test_preview_proposes_an_order_and_saves_nothing(client):
    client.app.state.graphhopper = FakeGraphHopper()
    route, ids = _route_with_stops(client, LAT)

    preview = client.post(f"/api/routes/{route['id']}/optimize-preview").json()

    assert preview["source"] == "graphhopper"
    assert preview["current"]["poi_ids"] == ids
    assert preview["proposed"]["poi_ids"] == [ids[0], ids[2], ids[3], ids[1]]
    assert preview["proposed"]["distance_m"] < preview["current"]["distance_m"]
    assert preview["geometry"] is not None
    # Nothing was saved: the route keeps its order and its cached line is still empty.
    stored = client.get(f"/api/routes/{route['id']}").json()
    assert stored["poi_ids"] == ids
    assert stored["geometry"] is None


def test_preview_of_an_already_best_route_proposes_the_same_order(client):
    client.app.state.graphhopper = FakeGraphHopper()
    route, ids = _route_with_stops(client, [34.0, 34.1, 34.2])

    preview = client.post(f"/api/routes/{route['id']}/optimize-preview").json()

    assert preview["proposed"] == preview["current"]
    assert preview["geometry"] is None


def test_preview_under_three_stops_says_nothing_to_reorder(client):
    client.app.state.graphhopper = FakeGraphHopper()
    route, ids = _route_with_stops(client, [34.0, 34.1])

    preview = client.post(f"/api/routes/{route['id']}/optimize-preview").json()

    assert preview["source"] == "none"
    assert preview["proposed"]["poi_ids"] == ids


def test_preview_falls_back_to_straight_line_without_graphhopper(client):
    client.app.state.graphhopper = FakeGraphHopper(fail=True)
    route, ids = _route_with_stops(client, LAT)

    preview = client.post(f"/api/routes/{route['id']}/optimize-preview").json()

    assert preview["source"] == "haversine"
    assert preview["proposed"]["poi_ids"] == [ids[0], ids[2], ids[3], ids[1]]
    assert preview["proposed"]["distance_m"] is None and preview["current"]["time_s"] is None


def test_preview_refuses_an_imported_track_without_replace_flag(client):
    client.app.state.graphhopper = FakeGraphHopper()
    route, _ = _route_with_stops(client, LAT)
    # Give the route an imported line, as a GPX track import would.
    from app.database import SessionLocal
    from app.models import Route as RouteModel

    with SessionLocal() as session:
        stored = session.get(RouteModel, route["id"])
        stored.geometry = [[-83.5, 34.0], [-83.5, 34.3]]
        stored.geometry_source = "imported"
        session.commit()

    assert client.post(f"/api/routes/{route['id']}/optimize-preview").status_code == 409
    assert client.post(f"/api/routes/{route['id']}/optimize-preview?replace_imported=true").status_code == 200


def test_apply_optimize_still_saves_the_order(client):
    client.app.state.graphhopper = FakeGraphHopper()
    route, ids = _route_with_stops(client, LAT)

    saved = client.post(f"/api/routes/{route['id']}/optimize").json()

    assert saved["route"]["poi_ids"] == [ids[0], ids[2], ids[3], ids[1]]
    assert routes(client)[0]["poi_ids"] == [ids[0], ids[2], ids[3], ids[1]]


def test_calculate_saves_each_legs_time_and_optimize_clears_them(client):
    client.app.state.graphhopper = FakeGraphHopper()
    route, _ = _route_with_stops(client, LAT)
    calculated = client.post(f"/api/routes/{route['id']}/calculate").json()
    assert len(calculated["legs"]) == len(LAT) - 1
    assert sum(leg["time_s"] for leg in calculated["legs"]) == calculated["time_s"]
    assert client.post(f"/api/routes/{route['id']}/duplicate").json()["legs"] == calculated["legs"]
    assert client.post(f"/api/routes/{route['id']}/optimize").json()["route"]["legs"] is None


def test_moving_a_poi_clears_calculated_lines_through_it(client):
    client.app.state.graphhopper = FakeGraphHopper()
    route, ids = _route_with_stops(client, LAT)
    other, _ = _route_with_stops(client, LAT)
    client.post(f"/api/routes/{route['id']}/calculate")
    client.post(f"/api/routes/{other['id']}/calculate")

    # Renaming or rescoring keeps the line; so does a "move" to the same place
    poi = client.get(f"/api/pois/{ids[1]}").json()
    client.patch(f"/api/pois/{ids[1]}", json={"name": "Renamed", "score": 5, "lat": poi["lat"]})
    assert all(r["distance_m"] is not None for r in routes(client))

    client.patch(f"/api/pois/{ids[1]}", json={"lat": 34.35})
    by_id = {r["id"]: r for r in routes(client)}
    assert by_id[route["id"]]["geometry"] is None and by_id[route["id"]]["legs"] is None
    assert by_id[other["id"]]["distance_m"] is not None  # the other route has its own POIs


def test_moving_a_poi_keeps_an_imported_track(client):
    route, ids = _route_with_stops(client, LAT)
    from app.database import SessionLocal
    from app.models import Route as RouteModel

    with SessionLocal() as session:
        stored = session.get(RouteModel, route["id"])
        stored.geometry = [[-83.5, 34.0], [-83.5, 34.3]]
        stored.geometry_source = "imported"
        session.commit()

    client.patch(f"/api/pois/{ids[0]}", json={"lon": -83.6})
    assert routes(client)[0]["geometry_source"] == "imported"
