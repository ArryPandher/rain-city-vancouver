# INLET

A standalone Vancouver-inspired courier game for desktop Chrome and WebGL 2. Start on the suspension bridge, cross the inlet toward downtown, and follow the yellow markers. The clock starts at the first gate. Press G for unrestricted exploration.

## Vancouver street map

Open **Vancouver.html** for the mapped free-roam version. It starts on Water Street beside the Steam Clock. Click **1 Lions Gate**, **2 Canada Place** or **3 Gastown**, or use the same number keys. Drive with WASD, press F to walk or get back in, R to recover and M for the north-up map. The current street appears in the upper left. H hides the controls for filming.

**Film scenes** opens the original compact courier world, which has the detailed cinematic locations, contracts and camera moves. **Street map** returns to mapped free roam. Switching between worlds reloads the game and resets active runs. Travelling with the numbered buttons stays in the current world.

Press M, then select a destination or click a road to plot a drive. Follow the yellow line and next street indicator. Select Clear on the map to cancel. To drive from Gastown to Canada Place, start at 3 and choose Canada Place inside M. The top row of numbered buttons teleports.

The street version uses OpenStreetMap coordinates in metres east and south of 49.283, -123.12. It covers the downtown peninsula, West End, Stanley Park Causeway and Lions Gate. Road paths retain the vertices in the source extract. Directions and computer drivers use one-way flags and matched turn restrictions. The traffic scenario uses Wednesday at 5 pm local time for time-dependent rules. It omits temporary closures, special vehicle exceptions and complex restrictions involving multiple connecting roads. Signal cycles are simulated. The player can drive against traffic.

Building footprints and heights are simplified. Terrain uses a smoothed 12 m grid derived from City of Vancouver 2002 contours. The waterfront platform, bridge profile and north approach are approximations. Grade separation is incomplete. Rebuild elevation.json from the project root with `python3 scripts/elevation.py qa/contours.json` using the GeoJSON query and dependencies in the script. The current shoreline mask also requires vancouver.json. Widths, storefronts, the northern water extension, signal positions and landscaping are approximate. Sidewalk walkers share two base character models. These directions are for the game only.

The derived databases are checked in as `vancouver.json` and `traffic.json` under ODbL 1.0. © OpenStreetMap contributors, see [copyright and licence](https://www.openstreetmap.org/copyright). With Shapely 2 installed, run `python3 scripts/map.py "/path/to/public/data"` on the source folder containing vancouver.json, vancouver-roads.json, vancouver-building-tags.json and vancouver-landmarks.json. Run `python3 scripts/check-streets.py "/path/to/public/data"` to compare the eleven main corridors against the source. The traffic file holds approach restrictions and signal coordinates from the Overpass query in `scripts/traffic.py`. Python is optional for playing, testing and bundling.

Run `npm test` for simulated drives and `npm run streets` after building to test both worlds in offline Chrome.

## Play

Open the generated Inlet.html directly in Chrome. Building from this independent branch takes Node 22.12+ and npm.

```sh
npm ci
npm run build
open -a "Google Chrome" Inlet.html
```

For development run `npm run dev` on localhost port 5317. The offline file bundles all required assets. Cash, paint and teal drops persist when the browser allows local storage. A reload resets the active contract.

| Input | Action |
| --- | --- |
| WASD or arrows | Drive or move on foot. S brakes then reverses |
| Shift | Boost or sprint. Release to recharge |
| Space | Handbrake |
| F | Step out when stopped or enter nearby |
| Mouse drag, C, Q | Look around, switch driving camera, hold rear view |
| M or Escape | Pause with full map and controls |
| G | Leave contract for free roam or re-enable it |
| P | Cycle paint while parked for $500 |
| R | Recover to a road with a four-second penalty during a run |
| Enter | Next contract after a win or retry after a loss |
| H, N | Toggle HUD or sound |

## Runs

1. **Last ferry** introduces the waterfront, Gastown and the downtown grid. Aim for the centre of each gate. Brake before a corner.
2. **Cold storage** starts beside a pickup. Walk into the gold ring, return to the coupe, then open a 140 m gap on the patrol for an extra $500 on delivery. Getting boxed in at low speed for six seconds ends the run.
3. **Northbound** takes both bridges and the stadium loop. The route covers about four kilometres. Save boost for long straights.

The six teal map markers are optional on-foot pickups. Earn $500 apiece.

## Verification

`npm test` drives the three routes with simulated inputs and checks failure, recovery from a failed run, pursuit, the first approach and exit restrictions. `npm run smoke` after building uses installed Chrome and Playwright on macOS, disables network access and exercises the standalone build through the first checkpoint. Screenshots are written to opening.jpg and hood.jpg.

This is a single-player vertical slice. The grid, terrain and landmarks are compressed artistic interpretations. Buildings are exterior scenery. Traffic follows fixed lanes, the patrol follows a recorded trail and pedestrians use nearby sidewalk loops. Collision covers road edges, buildings, park trunks and traffic with simplified shapes. Small props and pedestrians are decorative. No multiplayer, combat, phone controls or full city simulation.

See [credits](CREDITS.md) for art and software attribution.

## Vancouver scene shortcuts

Press **1** for the suspension bridge, **2** for Canada Place or **3** for Gastown. The same numbers work as URL fragments. These enter free roam and preserve earnings and pickups. Travel suspends a running contract. Click Resume run or press G to restore it. H hides the HUD, mission graphics and teal markers. Drag to look around. C changes cameras in the car and switches between first and third person on foot. F returns you to the coupe from either walking arrival point.

The sunset horizon uses a Vancouver photographic panorama. The nearby buildings, quay, vehicles and street furnishings are rendered in 3D. Windows use images projected onto virtual rooms. These are exterior scenes and the landmark placements are fictionalized. Occasional texture repetition, object clipping, pedestrian overlap and shader compilation pauses are possible.

### Lighting and scene study

The three stops share a continuous world. The light blends into blue hour as you approach Water Street. Walking away reverses the transition. The sky, fog, direct sun and ambient light respond together. On WebGL 2 devices with floating point render targets the camera combines depth-based contact shadows, HDR glow, highlight rolloff and fine grain. Other devices use the direct renderer.

Photo references guided the [bridge tower and signals](https://commons.wikimedia.org/wiki/File:BC99nRoad-LionsGateBridgeInterior_%2835777852312%29.jpg), [Canada Place rigging and terraces](https://commons.wikimedia.org/wiki/File:Vancouver_%28BC%2C_Canada%29%2C_Canada_Place_--_2022_--_1847.jpg) and [Steam Clock at night](https://commons.wikimedia.org/wiki/File:Gastown_Steam_Clock_at_Night.jpg). The bridge keeps the game's four lanes. The clock mechanism is decorative and animated. The launch rocks at anchor and cannot be boarded.

After building, run `npm run showcase` to exercise the scene shortcuts, cameras and vehicle re-entry offline and save all three gameplay views to `views/`.

## Filming

The number row operates both sets of shortcuts. Numpad 1–3 and the on-screen buttons also switch locations. **1–3** are playable locations. **4–6** play silent eight-second camera moves with the cursor, map, pickups and mission graphics hidden. They temporarily suspend the current run.

| Key | Camera |
| --- | --- |
| 4 | Track beside the coupe and settle behind it as it crosses Lions Gate |
| 5 | Glide past Sea Finch toward the sails at Canada Place |
| 6 | Rise from Water Street to the Steam Clock dial |

Press **Space** to hold or resume a shot. Switching windows also holds it. The final frame stays on screen until you press a shot key to replay or switch, or **Esc** to return to the game. For manual filming, use 1–3 and H to remove overlays.

For video editing, `npm run build && npm run film` renders the offline game in headless desktop Chrome and pipes individual frames to FFmpeg with libx264. This overwrites the three local 1920 × 1080, 24 fps, H.264 clips in `views/`. It also saves a 24-second reel and Video-Credits.txt with the project art attribution. Playback in the game alone does not save a recording. The camera paths repeat, while fine details such as walking cycles and wheel rotation can vary.

## Street activity

The three camera moves use the gameplay traffic lanes and pedestrian paths. The bridge camera gradually brings the downtown buildings into focus. Commuter vehicles include taxis, sedans, vans and SUVs. Pedestrians walk or jog on the outer bridge paths, pass each other on the wharf and pause by the shops and clock. The outer bridge paths and opposite wharf are scenery for the crowd.

These routes are staged for the eight-second shots. Vehicles follow lanes and pedestrians follow short loops. The character models repeat and the skyline is fictionalized. During longer free-roam sessions pedestrians and traffic can overlap, especially at intersections. The camera tests check car spacing along the two filmed roads and verify that leaving a shot restores your previous run.

### Street-level reference pass

The mapped Water and Cambie corner, Burrard entrance and bridge approach use custom geometry interpreted from street photographs. Reference views include [Gastown](https://www.vancouverplanner.com/gastown-vancouver/), [Water Street patio](https://commons.wikimedia.org/wiki/File:Sidewalk_cafe,_Gastown_Vancouver_(7802533012).jpg), [convention centre entrance](https://spie.org/conferences-and-exhibitions/medical-imaging/attend/hotel-and-travel), [Coal Harbour](https://www.destinationvancouver.com/neighbourhoods/coal-harbour), [Fairmont Pacific Rim](https://www.premiseproperties.com/featured-properties/fairmont-pacific-rim) and [Stanley Park bridge approach](https://justalittlefurther.com/just-a-little-further/2023/6/5/5v7m4gnmbhf27c5l830ykufa6c6f0c). The photos are references only. The bridge photo looks north, while the car spawns facing south. Google Street View panoramas could not be viewed. Furniture locations, outfits, facade details and pedestrian behavior are estimates.

### Vancouver LiDAR layer

Open Vancouver.html and use **V** to switch between driving and an elevated tracking shot. Drag to orbit, then release to follow. H hides the HUD. The layer is embedded and works offline.

Run `python3 scripts/scan.py` from the project root after rebuilding vancouver.json. Install NumPy, Shapely 2, affine and rasterio first. The script reads only the relevant windows of the Canadian 2016 Lower Mainland 1 m surface and terrain rasters and caches their difference under qa/. Remove the two generated *-canopy.npy caches if changing survey bounds or sources. Rebuild the HTML with `npm run build`.

survey.json indexes the exact building order of vancouver.json. It contains estimated podium and upper roof profiles and samples of the Stanley Park canopy, derived with OpenStreetMap footprints and street masks. A sample represents a patch of foliage. The game retains original heights where scan coverage or confidence is poor. Later construction may differ. Roof materials, façades, tree shapes and pedestrian appearances remain artistic interpretations. See CREDITS.md for licences.
