# BEGIN LICENSE HEADER
# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 Scott Rogers <scott@scottandrewrogers.com>
#
# Part of route-camp. Licensed under the Apache License, Version 2.0;
# see the LICENSE and NOTICE files in the repository root.
# Redistributions must retain this notice and the NOTICE file.
# END LICENSE HEADER
# GraphHopper plus what scripts/router.sh needs: osmium to merge several regions into one extract,
# and jq to read the chosen regions and write the status the UI shows.
FROM israelhikingmap/graphhopper:latest
RUN apt-get update \
    && apt-get install -y --no-install-recommends osmium-tool jq \
    && rm -rf /var/lib/apt/lists/*
COPY router.sh /graphhopper/router.sh
RUN chmod +x /graphhopper/router.sh
ENTRYPOINT ["/graphhopper/router.sh"]
