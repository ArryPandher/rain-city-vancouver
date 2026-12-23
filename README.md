# Toronto Drive

A single-player driving and walking game for desktop Chrome with WebGL 2. Drive from a marina on Queens Quay past the CN Tower and domed stadium, race alongside the 504 on King, or explore the lit brick mills on foot. All three areas share one continuous map.

![Queens Quay](evidence/queens-quay.jpg)

## Roadside views

Press **4** for the [waterfront skyline](evidence/skyline.jpg), **5** for the [streetcar](evidence/streetcar.jpg) or **6** for [Mill No. 3](evidence/mill.jpg). Each restarts the scene with a low camera and the HUD hidden. The world keeps moving. Press W to drive away or F to step out.

These views use the playable geometry. On Queens Quay, watch the gulls over the marina and the reflections in the condo windows. On King, the 504 waits six seconds at the stop before it moves. At Mill No. 3, walk up to the café terrace and look for the lights above the sign.

The player, streetcars and nearby pedestrians cast shadows. Wet asphalt and grouted rail beds use separate reflection and wear patterns. The car reflects three precomputed district views, while wet surfaces reflect the live scene. Shop windows project photographed interiors. Contact shading, sunlight scattering and highlight rolloff run on devices with floating-point render target support.

## Play

Open **TorontoDrive.html** in Chrome. The local standalone file embeds the models, textures, fonts, code and credits. No server or network is needed. To generate that file from this branch, use Node 22.12+ and npm.

```sh
npm ci
npm run build
open -a "Google Chrome" TorontoDrive.html
```

For development, use `npm run dev` on port 5386. Add `#king` or `#mills` to the URL before loading for direct starts. Press **1**, **2** or **3** anytime, including on the pause map, to restart at the corresponding scene. This resets the current run. Cash, paint, finds and best times carry over and persist when browser storage is available.

| Start | Run | Goal |
| --- | --- | --- |
| **1** Queens Quay | Breakwater | Head east to the first gate. Follow the gold line inland and turn onto King. Brake before corners. |
| **2** [King Street](evidence/king-street.jpg) | The night negative | Stop, press F and walk right into the ring to collect the film. Return to your coupe. Open a 140 m gap on the patrol for an extra $500 on delivery. Getting boxed in for six seconds ends the run. |
| **3** [Distillery District](evidence/distillery.jpg) | Last call | Head north. Each gate at 100 km/h or more adds 4–7 seconds and restores 30% boost. A slower crossing resets the streak. |

The first gate or film pickup starts the timer. The personal records on the [pause map](evidence/map.jpg) measure time after that point, including recovery penalties. Time bonuses extend the deadline. Find six teal drops [on foot](evidence/walking.jpg) for $500 each.

| Keys | Action |
| --- | --- |
| WASD or arrows | Drive or walk. S brakes then reverses |
| Shift, Space | Boost or sprint, handbrake |
| F | Step out when stopped or re-enter nearby |
| Drag, C, Q | Look around, cycle driving cameras including [hood](evidence/hood.jpg), hold rear view |
| M or Escape | Pause and see the map, controls and personal records |
| G | Free roam or return to the contract |
| P | Respray while parked for $500 |
| R | Recover to a road with a four-second penalty on a timed run |
| Enter | Next contract after winning or retry after losing |
| H, N | Toggle HUD or audio |

## Verification and scope

`npm test` drives all three routes in simulation using steering and pedals and checks pickup, pursuit, collision, recovery, restart and speed rules. After building, `npm run smoke` uses Playwright and installed Chrome on macOS with networking disabled. It tests the standalone file, scene shortcuts and early gameplay in each mission and writes nine 1536 × 864 gameplay captures to `evidence/`.

Built from Inlet at 787329b with new procedural Toronto scenery, tram models, routes and gameplay. See [credits](CREDITS.md) for shared licensed art and software. The grid and landmarks are compressed artistic interpretations. Buildings are exteriors. Vehicles and pedestrians use fixed lanes and loops. Collision shapes are approximate and smaller props are decorative. Designed for keyboard and mouse.
