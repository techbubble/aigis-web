import type { Sample } from "../samples";
import type { Story } from "../stories";
import * as usCatastrophes from "./us-catastrophes";
import * as floridaHurricanes from "./florida-hurricanes";
import * as louisianaHurricanes from "./louisiana-hurricanes";
import * as houstonFlood from "./houston-flood";
import * as texasHail from "./texas-hail";
import * as coloradoFrontRange from "./colorado-front-range";
import * as tornadoes from "./tornadoes-oklahoma-to-kentucky";
import * as californiaWildfire from "./california-wildfire";

// One file per gallery story (src/lib/gallery/<id>.ts) exporting `sample`
// and `story`; register it here in gallery order, grouped by peril.
export type GalleryEntry = { sample: Sample; story: Story };

export const ENTRIES: GalleryEntry[] = [californiaWildfire, usCatastrophes, floridaHurricanes, louisianaHurricanes, houstonFlood, texasHail, coloradoFrontRange, tornadoes];
