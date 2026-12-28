import type { Background } from "../types/Feats";
import rawBackgrounds from "../JSON/backgrounds.json";
import { lookupGeneralFeat } from "./generalFeats";
import { parseProficiencyIncreases } from "../utils/proficiencyIncreases";

export const backgrounds: Background[] = rawBackgrounds.map((raw) => {
  return {
    ...raw,
    generalFeat: lookupGeneralFeat(raw.generalFeat) ?? null,
    profIncrease: parseProficiencyIncreases(raw.profIncrease, raw.name),
  };
});

export default backgrounds;
