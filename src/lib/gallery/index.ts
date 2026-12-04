import type { Sample } from "../samples";
import type { Story } from "../stories";
import * as rentsVsPrices from "./rents-vs-prices";
import * as newSupply from "./new-supply";
import * as mortgageStress from "./mortgage-stress";
import * as migration from "./migration";
import * as insuranceRetreat from "./insurance-retreat";
import * as dataCentersGrid from "./data-centers-grid";
import * as interconnectionQueue from "./interconnection-queue";
import * as electricityPrices from "./electricity-prices";
import * as solarBattery from "./solar-battery";
import * as evCharging from "./ev-charging";
import * as factoryBoom from "./factory-boom";
import * as tariffsImports from "./tariffs-imports";
import * as portVolumes from "./port-volumes";
import * as businessFormation from "./business-formation";
import * as borderFreight from "./border-freight";
import * as aiAdoption from "./ai-adoption";
import * as stateAiLaws from "./state-ai-laws";
import * as federalAiMoney from "./federal-ai-money";
import * as aiTalent from "./ai-talent";
import * as chipExportControls from "./chip-export-controls";

// One file per gallery story (src/lib/gallery/<id>.ts) exporting `sample`
// and `story`; register it here in gallery order.
export type GalleryEntry = { sample: Sample; story: Story };

export const ENTRIES: GalleryEntry[] = [rentsVsPrices, newSupply, mortgageStress, insuranceRetreat, migration, dataCentersGrid, interconnectionQueue, electricityPrices, solarBattery, evCharging, businessFormation, factoryBoom, tariffsImports, portVolumes, borderFreight, aiAdoption, stateAiLaws, federalAiMoney, aiTalent, chipExportControls];
