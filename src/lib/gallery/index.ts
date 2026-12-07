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
import * as orangeCounty from "./orange-county";
import * as travisCounty from "./travis-county";
import * as miamiDadeCounty from "./miami-dade-county";
import * as sanDiegoCounty from "./san-diego-county";
import * as cookCounty from "./cook-county";
import * as harrisCounty from "./harris-county";
import * as fultonCounty from "./fulton-county";
import * as washingtonDc from "./washington-dc";

// One file per gallery story (src/lib/gallery/<id>.ts) exporting `sample`
// and `story`; register it here in gallery order: counties by region, then national.
export type GalleryEntry = { sample: Sample; story: Story };

export const ENTRIES: GalleryEntry[] = [santaClaraCounty, sanMateoCounty, sanFranciscoCounty, alamedaCounty, manhattan, middlesexCounty, loudounCounty, washingtonDc, cookCounty, losAngelesCounty, orangeCounty, sanDiegoCounty, kingCounty, dallasCounty, harrisCounty, maricopaCounty, travisCounty, fultonCounty, miamiDadeCounty, officeVacancyMetros, industrialMetros, bankCreExposure, shoppingCenterMetros];
