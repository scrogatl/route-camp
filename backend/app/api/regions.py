# BEGIN LICENSE HEADER
# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Scott Rogers <scott@scottandrewrogers.com>
#
# Part of route-camp. Licensed under the Apache License, Version 2.0;
# see the LICENSE and NOTICE files in the repository root.
# Redistributions must retain this notice and the NOTICE file.
# END LICENSE HEADER
from fastapi import APIRouter, Depends, HTTPException, Response

from app.api.deps import get_app_settings
from app.config import Settings
from app.regions import RegionError, RegionStore
from app.schemas import CustomRegionIn, RegionOut, RegionsOut, RegionSelection, RoutingStatusOut

router = APIRouter(prefix="/regions", tags=["regions"])


def get_store(settings: Settings = Depends(get_app_settings)) -> RegionStore:
    return RegionStore(settings.routing_dir)


def _out(store: RegionStore) -> RegionsOut:
    status = store.status()
    return RegionsOut(
        regions=[RegionOut(id=r.id, name=r.name, url=r.url, custom=r.custom) for r in store.regions()],
        selected=[r.id for r in store.selected()],
        status=RoutingStatusOut(**{k: str(status.get(k) or "") for k in RoutingStatusOut.model_fields})
        if isinstance(status, dict) else None,
    )


@router.get("", response_model=RegionsOut)
def list_regions(store: RegionStore = Depends(get_store)):
    return _out(store)


@router.put("", response_model=RegionsOut)
def choose_regions(payload: RegionSelection, store: RegionStore = Depends(get_store)):
    """Chooses the regions to route on. The routing container notices and builds the new road graph."""
    try:
        store.select(payload.selected)
    except RegionError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return _out(store)


@router.post("/custom", response_model=RegionsOut, status_code=201)
def add_region(payload: CustomRegionIn, store: RegionStore = Depends(get_store)):
    try:
        store.add_custom(payload.name, payload.url)
    except RegionError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return _out(store)


@router.delete("/custom/{region_id}", status_code=204)
def remove_region(region_id: str, store: RegionStore = Depends(get_store)):
    try:
        store.remove_custom(region_id)
    except RegionError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    return Response(status_code=204)
