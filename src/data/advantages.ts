import type { Advantage } from "../types/Feats";
import rawAdvantages from "../JSON/advantages.json";
import { parseSpeeds, parseResistances } from "../utils/parseNamedUtils";
import { lookupActions } from "./actions";
import { parseUnlocks } from "../utils/parseUnlocks";
import { lookupTraits } from "./traits";
import { parseSpellsLearned } from "../utils/parseSpellsLearned";
import type { CharacterChoiceValueKey } from "../stores/useCharacterStore";
import { characterChoiceValueKeys } from "../constants/ChoiceValueKeys";

function isCharacterChoiceValueKey(
  value: unknown,
): value is CharacterChoiceValueKey {
  return typeof value === "string" && characterChoiceValueKeys.has(value);
}

export const advantages: Advantage[] = rawAdvantages.map((raw) => {
  const choiceValueTarget = raw.choiceValueTarget;
  if (
    choiceValueTarget !== undefined &&
    !isCharacterChoiceValueKey(choiceValueTarget)
  ) {
    throw new Error(`Invalid choice value target: ${choiceValueTarget}`);
  }

  return {
    ...raw,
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
