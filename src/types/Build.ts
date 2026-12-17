import type { Advantage, ArcaneFeat, GeneralFeat } from "./Feats";
import type { StatKey } from "./StatKey";

export type Build = {
  name: string;
  desc: string;
  keyStat: StatKey;
  secondaryStats: StatKey[];
  advantages: Advantage[];
  arcaneFeats: ArcaneFeat[];
  generalFeats: GeneralFeat[];
};
