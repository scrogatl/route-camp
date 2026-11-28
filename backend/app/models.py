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
#   2026-11-06 06:20:07 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 108a72d | Add time at each stop: a default for all stops and a bonus's own minutes
#   2026-11-05 18:05:03 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 588aab5 | Import rally bonus CSVs and store a POI's state
#   2026-11-05 16:30:44 -0500 | Scott Rogers <scott@scottandrewrogers.com> | fdd43dc | Add a nullable POI score, filled from names
#   2026-11-05 13:50:25 -0500 | Scott Rogers <scott@scottandrewrogers.com> | e0f6e37 | Import GPX tracks as routes, de-duplicate re-imports, guard imported lines
#   2026-11-05 13:14:25 -0500 | Scott Rogers <scott@scottandrewrogers.com> | 575b4b0 | Add data model, settings and database wiring
# END LICENSE HEADER
"""SQLAlchemy models.

POIs, routes and plans are stored once and referenced by id. Routes hold an ordered
list of POI references (RouteStop); plans hold an ordered list of route references
(PlanRoute). Tags are many-to-many "folders" attached to any item type.
"""

from datetime import datetime, timezone

from sqlalchemy import JSON, Column, DateTime, Float, ForeignKey, Integer, String, Table, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Base(DeclarativeBase):
    pass


class Tag(Base):
    __tablename__ = "tags"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(80), unique=True)


def _tag_link(table_name: str, owner_column: str, owner_table: str) -> Table:
    return Table(
        table_name,
        Base.metadata,
        Column(owner_column, ForeignKey(f"{owner_table}.id", ondelete="CASCADE"), primary_key=True),
        Column("tag_id", ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True),
    )


poi_tags = _tag_link("poi_tags", "poi_id", "pois")
route_tags = _tag_link("route_tags", "route_id", "routes")
plan_tags = _tag_link("plan_tags", "plan_id", "plans")


class AppSetting(Base):
    """App-wide settings as key/value pairs: stop_minutes (the default minutes at each stop) and
    start_minutes (the rally start, minutes after midnight)."""

    __tablename__ = "app_settings"

    key: Mapped[str] = mapped_column(String(80), primary_key=True)
    value: Mapped[float | None] = mapped_column(Float, default=None)


class POI(Base):
    __tablename__ = "pois"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    lat: Mapped[float] = mapped_column(Float)
    lon: Mapped[float] = mapped_column(Float)
    notes: Mapped[str | None] = mapped_column(Text, default=None)
    score: Mapped[int | None] = mapped_column(Integer, default=None)
    state: Mapped[str | None] = mapped_column(String(40), default=None)  # e.g. "GA", from a rally CSV
    # Minutes spent at this stop; null means the default (AppSetting "stop_minutes").
    stop_minutes: Mapped[float | None] = mapped_column(Float, default=None)
    # Garmin symbol name ("Gas Station", "Campground", ...), as in a GPX <sym>; null is the plain marker.
    symbol: Mapped[str | None] = mapped_column(String(60), default=None)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    tags: Mapped[list[Tag]] = relationship(secondary=poi_tags, order_by=Tag.name, lazy="selectin")


class Route(Base):
    __tablename__ = "routes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    notes: Mapped[str | None] = mapped_column(Text, default=None)
    profile: Mapped[str] = mapped_column(String(20), default="car")
    # Cached line, cleared whenever the stops or profile change.
    # geometry_source is "calculated" (GraphHopper) or "imported" (a GPX track). Calculating over an imported
    # track needs an explicit replace_imported flag, so a GPX track is never lost by accident.
    distance_m: Mapped[float | None] = mapped_column(Float, default=None)
    time_s: Mapped[float | None] = mapped_column(Float, default=None)
    geometry: Mapped[list | None] = mapped_column(JSON, default=None)  # [[lon, lat], ...]
    geometry_source: Mapped[str | None] = mapped_column(String(20), default=None)
    # Driving distance and time of each leg, [{"distance_m", "time_s"}, ...], one per pair of consecutive
    # stops. Only a calculated line has them; an imported track has none.
    legs: Mapped[list | None] = mapped_column(JSON, default=None)
    calculated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), default=None)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    stops: Mapped[list["RouteStop"]] = relationship(
        back_populates="route",
        order_by="RouteStop.position",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    tags: Mapped[list[Tag]] = relationship(secondary=route_tags, order_by=Tag.name, lazy="selectin")

    def invalidate(self) -> None:
        self.distance_m = None
        self.time_s = None
        self.geometry = None
        self.geometry_source = None
        self.legs = None
        self.calculated_at = None


class RouteStop(Base):
    __tablename__ = "route_stops"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    route_id: Mapped[int] = mapped_column(ForeignKey("routes.id", ondelete="CASCADE"), index=True)
    poi_id: Mapped[int] = mapped_column(ForeignKey("pois.id", ondelete="CASCADE"), index=True)
    position: Mapped[int] = mapped_column(Integer)

    route: Mapped[Route] = relationship(back_populates="stops")
    poi: Mapped[POI] = relationship(lazy="selectin")


class Plan(Base):
    __tablename__ = "plans"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    notes: Mapped[str | None] = mapped_column(Text, default=None)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    route_links: Mapped[list["PlanRoute"]] = relationship(
        order_by="PlanRoute.position",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    tags: Mapped[list[Tag]] = relationship(secondary=plan_tags, order_by=Tag.name, lazy="selectin")


class PlanRoute(Base):
    __tablename__ = "plan_routes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    plan_id: Mapped[int] = mapped_column(ForeignKey("plans.id", ondelete="CASCADE"), index=True)
    route_id: Mapped[int] = mapped_column(ForeignKey("routes.id", ondelete="CASCADE"), index=True)
    position: Mapped[int] = mapped_column(Integer)

    route: Mapped[Route] = relationship(lazy="selectin")
