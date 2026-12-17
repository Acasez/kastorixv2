import rawBuilds from "../JSON/builds.json";
import type { Build } from "../types/Build";
import type { StatKey } from "../types/StatKey";
import { lookupAdvantages } from "./advantages";
import { lookupArcaneFeats } from "./arcaneFeats";
import { lookupGeneralFeats } from "./generalFeats";

export const builds: Build[] = rawBuilds.map((raw) => {
  return {
    ...raw,
    keyStat: raw.keyStat as StatKey,
    secondaryStats: raw.secondaryStats as unknown as StatKey[],
    advantages: lookupAdvantages(raw.advantages),
    generalFeats: lookupGeneralFeats(raw.generalFeats),
    arcaneFeats: lookupArcaneFeats(raw.arcaneFeats),
  };
});
