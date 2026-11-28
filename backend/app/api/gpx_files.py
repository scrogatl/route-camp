# BEGIN LICENSE HEADER
# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Scott Rogers <scott@scottandrewrogers.com>
#
# Part of route-camp. Licensed under the Apache License, Version 2.0;
# see the LICENSE and NOTICE files in the repository root.
# Redistributions must retain this notice and the NOTICE file.
#
# Commit history (date time tz | author <email> | commit | message):
#   2026-11-06 15:54:21 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 431d1ad | Garmin trip marks on GPX export, GPX without the track, MyRoute-app Lock Route note
#   2026-11-05 18:05:03 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 588aab5 | Import rally bonus CSVs and store a POI's state
#   2026-11-05 15:57:09 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 5f93c30 | Export Garmin shaping points along the route line
#   2026-11-05 13:50:25 -0500 | Scott Rogers <scott@scottandrewrogers.com> | e0f6e37 | Import GPX tracks as routes, de-duplicate re-imports, guard imported lines
#   2026-11-05 13:14:25 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 42f2690 | Add REST API, GraphHopper routing and stop optimization
# END LICENSE HEADER
import re

from fastapi import APIRouter, Depends, HTTPException, Response, UploadFile
from sqlalchemy.orm import Session

from app.api.deps import get_app_settings, get_or_404
from app.config import Settings
from app.database import get_session
from app.gpx import parse_gpx
from app.models import Route
from app.rally import RallyCsvError, parse_rally_csv
from app.schemas import ImportedRouteOut, ImportSummaryOut, RallyImportOut
from app.services import ImportSummary, export_route_gpx, import_gpx, import_rally_pois, tag_new_pois

router = APIRouter(tags=["gpx"])


@router.post("/gpx/import", response_model=ImportSummaryOut)
async def import_gpx_file(file: UploadFile, session: Session = Depends(get_session)):
    # TODO: move to a threadpool (plain def) if large files make the event loop stall.
    data = await file.read()
    try:
        parsed = parse_gpx(data)
    except Exception as exc:  # gpxpy raises several types for malformed XML
        raise HTTPException(status_code=422, detail=f"Invalid GPX: {exc}") from exc
    summary = import_gpx(session, parsed)
    tag = tag_new_pois(session, summary.new_pois, file.filename)
    session.commit()
    return _summary_out(summary, tag)


@router.post("/rally/import", response_model=RallyImportOut, tags=["rally"])
async def import_rally_csv(file: UploadFile, session: Session = Depends(get_session)):
    """Rally POI CSV (code, lat, lon, points, state). Matches existing POIs; reports created vs matched."""
    data = await file.read()
    try:
        rows = parse_rally_csv(data.decode("utf-8-sig"))
    except (UnicodeDecodeError, RallyCsvError) as exc:
        raise HTTPException(status_code=422, detail=f"Invalid rally CSV: {exc}") from exc
    summary = import_rally_pois(session, rows)
    tag = tag_new_pois(session, summary.new_pois, file.filename)
    session.commit()
    return RallyImportOut(
        tag=tag,
        rows=summary.rows,
        pois_created=len(summary.created),
        pois_matched=summary.matched,
        pois_updated=len(summary.updated),
        created=summary.created,
        updated=summary.updated,
    )


def _summary_out(summary: ImportSummary, tag: str | None) -> ImportSummaryOut:
    return ImportSummaryOut(
        tag=tag,
        pois_created=summary.pois_created,
        pois_matched=summary.pois_matched,
        routes_created=sum(r.status == "created" for r in summary.routes),
        routes_matched=sum(r.status == "matched" for r in summary.routes),
        routes=[ImportedRouteOut(**vars(r)) for r in summary.routes],
    )


@router.get("/routes/{route_id}/gpx")
def export_route(
    route_id: int,
    shaping_km: float | None = None,
    track: bool = True,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_app_settings),
):
    """shaping_km overrides the configured shaping-point spacing for this download; 0 leaves them out.
    track=false leaves out the cached line, for a GPS."""
    route = get_or_404(session, Route, route_id)
    spacing_km = settings.shaping_spacing_km if shaping_km is None else shaping_km
    filename = re.sub(r"[^A-Za-z0-9_-]+", "-", route.name).strip("-") or "route"
    return Response(
        content=export_route_gpx(route, spacing_km * 1000, settings.max_route_points, track),
        media_type="application/gpx+xml",
        headers={"Content-Disposition": f'attachment; filename="{filename}.gpx"'},
    )
