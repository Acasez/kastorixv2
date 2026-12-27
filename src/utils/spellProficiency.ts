import { PROFICIENCY_LEVELS } from "../constants/Proficiency";
import type { ProficiencyTierName } from "../constants/Proficiency";
import type { Spell } from "../types/Spells";

export type SpellProficiencyGroup = "trait" | "aspect";

export function getSpellProficiencyGroupKey(
  group: SpellProficiencyGroup,
  name: string,
): string {
  return `${group}:${name}`;
}

export function getHighestSpellProficiency(
  spell: Spell,
  proficiencies: Record<string, ProficiencyTierName>,
): ProficiencyTierName | undefined {
  const tiers = [
    proficiencies[spell.name],
    ...spell.traits.map(({ name }) =>
      proficiencies[getSpellProficiencyGroupKey("trait", name)] ?? "Trained",
    ),
    ...spell.aspects.map(({ name }) =>
      proficiencies[getSpellProficiencyGroupKey("aspect", name)] ?? "Trained",
    ),
  ].filter((tier): tier is ProficiencyTierName => tier !== undefined);

  return tiers.reduce<ProficiencyTierName | undefined>(
    (highest, tier) => {
      if (!highest) return tier;
      const currentIndex = PROFICIENCY_LEVELS.findIndex(
        ({ fullName }) => fullName === tier,
      );
      const highestIndex = PROFICIENCY_LEVELS.findIndex(
        ({ fullName }) => fullName === highest,
      );
      return currentIndex > highestIndex ? tier : highest;
    },
    undefined,
  );
}
