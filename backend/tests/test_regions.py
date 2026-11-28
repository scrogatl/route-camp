# BEGIN LICENSE HEADER
# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Scott Rogers <scott@scottandrewrogers.com>
#
# Part of route-camp. Licensed under the Apache License, Version 2.0;
# see the LICENSE and NOTICE files in the repository root.
# Redistributions must retain this notice and the NOTICE file.
# END LICENSE HEADER
import json

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app

GA = "https://download.geofabrik.de/north-america/us/georgia-latest.osm.pbf"


@pytest.fixture
def routing(tmp_path):
    settings = Settings(database_url="sqlite://", graphhopper_url="http://127.0.0.1:1", cors_origins=[],
                        routing_dir=str(tmp_path))
    with TestClient(create_app(settings)) as client:
        yield client, tmp_path


def test_lists_us_states_before_the_router_has_started(routing):
    client, _ = routing
    body = client.get("/api/regions").json()
    by_id = {r["id"]: r for r in body["regions"]}
    assert by_id["georgia"] == {"id": "georgia", "name": "Georgia", "url": GA, "custom": False}
    assert by_id["south-carolina"]["url"].endswith("/us/south-carolina-latest.osm.pbf")
    assert body["selected"] == [] and body["status"] is None


def test_choosing_regions_writes_wanted_json_for_the_router(routing):
    client, folder = routing
    body = client.put("/api/regions", json={"selected": ["georgia", "florida", "georgia"]}).json()
    assert body["selected"] == ["georgia", "florida"]
    wanted = json.loads((folder / "wanted.json").read_text())
    assert [r["id"] for r in wanted["regions"]] == ["georgia", "florida"]
    assert wanted["regions"][1]["name"] == "Florida" and wanted["requested_at"]

    assert client.put("/api/regions", json={"selected": ["atlantis"]}).status_code == 422
    assert client.put("/api/regions", json={"selected": []}).status_code == 422
    assert client.get("/api/regions").json()["selected"] == ["georgia", "florida"]  # unchanged


def test_status_comes_from_the_router(routing):
    client, folder = routing
    (folder / "status.json").write_text(json.dumps({
        "state": "building", "message": "Building the road graph for Florida, Georgia.",
        "serving": "georgia", "serving_names": "Georgia", "wanted": "florida+georgia", "updated_at": "now",
    }))
    status = client.get("/api/regions").json()["status"]
    assert status["state"] == "building" and status["serving_names"] == "Georgia"


def test_a_region_seeded_by_the_router_is_listed(routing):
    client, folder = routing
    url = "https://download.geofabrik.de/europe/monaco-latest.osm.pbf"
    (folder / "wanted.json").write_text(json.dumps(
        {"requested_at": "initial", "regions": [{"id": "monaco", "name": "Monaco", "url": url}]}))
    body = client.get("/api/regions").json()
    assert body["selected"] == ["monaco"]
    assert {"id": "monaco", "name": "Monaco", "url": url, "custom": True} in body["regions"]


def test_add_and_remove_a_region(routing):
    client, _ = routing
    url = "https://download.geofabrik.de/north-america/canada/ontario-latest.osm.pbf"
    response = client.post("/api/regions/custom", json={"name": "Ontario", "url": url})
    assert response.status_code == 201
    assert {"id": "ontario", "name": "Ontario", "url": url, "custom": True} in response.json()["regions"]

    assert client.post("/api/regions/custom", json={"name": "Ontario", "url": url}).status_code == 422  # taken
    assert client.post("/api/regions/custom", json={"name": "Georgia", "url": url}).status_code == 422  # built in
    assert client.post("/api/regions/custom", json={"name": "X", "url": "http://x/y.osm.pbf"}).status_code == 422
    assert client.post("/api/regions/custom", json={"name": "X", "url": "https://x/y.zip"}).status_code == 422

    client.put("/api/regions", json={"selected": ["ontario"]})
    assert client.delete("/api/regions/custom/ontario").status_code == 409  # in use
    client.put("/api/regions", json={"selected": ["georgia"]})
    assert client.delete("/api/regions/custom/ontario").status_code == 204
    assert client.delete("/api/regions/custom/georgia").status_code == 409  # built in
    assert "ontario" not in {r["id"] for r in client.get("/api/regions").json()["regions"]}
