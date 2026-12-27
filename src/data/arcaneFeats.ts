import type { ArcaneFeat } from "../types/Feats";
import rawArcaneFeats from "../JSON/arcane_feats.json";
import { lookupActions } from "./actions";
import { parseUnlocks } from "../utils/parseUnlocks";
import { lookupTraits } from "./traits";
import { parseSpellsLearned } from "../utils/parseSpellsLearned";
import { parseProficiencyIncreases } from "../utils/proficiencyIncreases";
import { lookup, lookupOne } from "../utils/lookupTypes";

export const arcaneFeats: ArcaneFeat[] = rawArcaneFeats.map((raw) => {
  return {
    ...raw,
    profIncrease: parseProficiencyIncreases(raw.profIncrease, raw.name),
    traits: lookupTraits(raw.traits),
    unlockedActions: lookupActions(raw.unlockedActions),
    level: Number(raw.level),
    repeatable: Boolean(raw.repeatable),
    unlockedFeats: parseUnlocks(raw.unlockedFeats),
    spellsLearned: parseSpellsLearned(raw.spellsLearned),
  };
});

export default arcaneFeats;

export const arcaneFeatsByName: Record<string, ArcaneFeat> = Object.fromEntries(
  arcaneFeats.map((a) => [a.name, a]),
);

export const lookupArcaneFeats = (raw?: string | string[] | null) =>
  lookup(arcaneFeatsByName, raw);

export const lookupArcaneFeat = (name?: string | null) =>
  lookupOne(arcaneFeatsByName, name);
