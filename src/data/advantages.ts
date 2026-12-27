import type { Advantage } from "../types/Feats";
import rawAdvantages from "../JSON/advantages.json";
import { parseSpeeds, parseResistances } from "../utils/parseNamedUtils";
import { lookupActions } from "./actions";
import { parseUnlocks } from "../utils/parseUnlocks";
import { lookupTraits } from "./traits";
import { parseSpellsLearned } from "../utils/parseSpellsLearned";
import { parseProficiencyIncreases } from "../utils/proficiencyIncreases";
import type { CharacterChoiceValueKey } from "../stores/useCharacterStore";
import { characterChoiceValueKeys } from "../constants/ChoiceValueKeys";
import { lookup, lookupOne } from "../utils/lookupTypes";

function isCharacterChoiceValueKey(
  value: unknown,
): value is CharacterChoiceValueKey {
  return typeof value === "string" && characterChoiceValueKeys.has(value);
}

export const advantages: Advantage[] = rawAdvantages.map((raw) => {
  const rawChoiceValueTarget = raw.choiceValueTarget;
  if (
    rawChoiceValueTarget !== "" &&
    !isCharacterChoiceValueKey(rawChoiceValueTarget)
  ) {
    throw new Error(`Invalid choice value target: ${rawChoiceValueTarget}`);
  }
  const choiceValueTarget =
    rawChoiceValueTarget === "" ? undefined : rawChoiceValueTarget;

  return {
    ...raw,
    profIncrease: parseProficiencyIncreases(raw.profIncrease, raw.name),
    choiceValueTarget,
    traits: lookupTraits(raw.traits),
    unlockedActions: lookupActions(raw.unlockedActions),
    level: Number(raw.level),
    speeds: parseSpeeds(raw.speeds),
    resistances: parseResistances(raw.speeds),
    unlockedFeats: parseUnlocks(raw.unlockedFeats),
    spellsLearned: parseSpellsLearned(raw.spellsLearned),
  };
});

export default advantages;

export const advantagesByName: Record<string, Advantage> = Object.fromEntries(
  advantages.map((a) => [a.name, a]),
);

export const lookupAdvantages = (raw?: string | string[] | null) =>
  lookup(advantagesByName, raw);

export const lookupAdvantage = (name?: string | null) =>
  lookupOne(advantagesByName, name);
