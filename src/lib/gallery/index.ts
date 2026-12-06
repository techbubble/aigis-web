import type { Sample } from "../samples";
import type { Story } from "../stories";
import * as santaClaraCounty from "./santa-clara-county";
import * as sanMateoCounty from "./san-mateo-county";
import * as officeVacancyMetros from "./office-vacancy-metros";
import * as industrialMetros from "./industrial-metros";
import * as bankCreExposure from "./bank-cre-exposure";
import * as shoppingCenterMetros from "./shopping-center-metros";
import * as maricopaCounty from "./maricopa-county";
import * as losAngelesCounty from "./los-angeles-county";
import * as loudounCounty from "./loudoun-county";
import * as dallasCounty from "./dallas-county";
import * as sanFranciscoCounty from "./san-francisco-county";
import * as alamedaCounty from "./alameda-county";
import * as manhattan from "./manhattan";
import * as middlesexCounty from "./middlesex-county";
import * as kingCounty from "./king-county";

// One file per gallery story (src/lib/gallery/<id>.ts) exporting `sample`
// and `story`; register it here in gallery order: counties by region, then national.
export type GalleryEntry = { sample: Sample; story: Story };

export const ENTRIES: GalleryEntry[] = [santaClaraCounty, sanMateoCounty, sanFranciscoCounty, alamedaCounty, manhattan, middlesexCounty, loudounCounty, losAngelesCounty, kingCounty, dallasCounty, maricopaCounty, officeVacancyMetros, industrialMetros, bankCreExposure, shoppingCenterMetros];
