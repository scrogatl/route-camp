// BEGIN LICENSE HEADER
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Scott Rogers <scott@scottandrewrogers.com>
//
// Part of route-camp. Licensed under the Apache License, Version 2.0;
// see the LICENSE and NOTICE files in the repository root.
// Redistributions must retain this notice and the NOTICE file.
// END LICENSE HEADER
// POI icons. A POI stores a Garmin symbol name (GPX <sym>), so the icon comes in with a GPX import and goes
// out with an export; the device shows its own icon for the name. Here each name gets a glyph for the map.
// A symbol from a file that isn't in this list is kept as it is and shown as a plain marker.

export interface PoiSymbol {
  sym: string; // Garmin's name, exactly as written in GPX
  label: string;
  glyph: string;
}

export const POI_SYMBOLS: PoiSymbol[] = [
  { sym: "Flag, Blue", label: "Flag (start / finish)", glyph: "🏁" },
  { sym: "Residence", label: "Home", glyph: "🏠" },
  { sym: "Scenic Area", label: "Scenic area / photo", glyph: "📷" },
  { sym: "Gas Station", label: "Gas station", glyph: "⛽" },
  { sym: "Restaurant", label: "Restaurant", glyph: "🍴" },
  { sym: "Fast Food", label: "Fast food", glyph: "🍔" },
  { sym: "Bar", label: "Bar", glyph: "🍺" },
  { sym: "Lodging", label: "Lodging", glyph: "🛏️" },
  { sym: "Campground", label: "Campground", glyph: "⛺" },
  { sym: "Parking Area", label: "Parking", glyph: "🅿️" },
  { sym: "Restroom", label: "Restroom", glyph: "🚻" },
  { sym: "Car Repair", label: "Repair", glyph: "🔧" },
  { sym: "Bank", label: "Bank / ATM", glyph: "🏧" },
  { sym: "Medical Facility", label: "Medical", glyph: "🏥" },
  { sym: "Shopping Center", label: "Shopping", glyph: "🛒" },
  { sym: "Information", label: "Information", glyph: "ℹ️" },
  { sym: "Park", label: "Park", glyph: "🌳" },
  { sym: "Summit", label: "Summit", glyph: "⛰️" },
  { sym: "Museum", label: "Museum", glyph: "🏛️" },
  { sym: "Church", label: "Church", glyph: "⛪" },
  { sym: "Cemetery", label: "Cemetery", glyph: "🪦" },
  { sym: "Bridge", label: "Bridge", glyph: "🌉" },
  { sym: "Airport", label: "Airport", glyph: "✈️" },
  { sym: "Danger Area", label: "Caution", glyph: "⚠️" },
];

const BY_SYM = new Map(POI_SYMBOLS.map((symbol) => [symbol.sym.toLowerCase(), symbol]));

// The known symbol for a stored name (Garmin names are matched without regard to case).
export function findSymbol(sym: string | null | undefined): PoiSymbol | undefined {
  return sym ? BY_SYM.get(sym.toLowerCase()) : undefined;
}

// Choices for an Icon picker: the plain marker, every known symbol, and `current` when it came from a file
// and isn't known, so editing a POI never loses it.
export function symbolOptions(current: string | null | undefined): { value: string; label: string }[] {
  const options = [
    { value: "", label: "Plain marker" },
    ...POI_SYMBOLS.map((symbol) => ({ value: symbol.sym, label: `${symbol.glyph}  ${symbol.label}` })),
  ];
  if (current && !findSymbol(current)) options.push({ value: current, label: `${current} (from a file)` });
  return options;
}
