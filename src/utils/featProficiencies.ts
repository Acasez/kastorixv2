import { PROFICIENCY_LEVELS } from "../constants/Proficiency";
import type { ProficiencyTierName } from "../constants/Proficiency";
import type { Character } from "../stores/useCharacterStore";
import type { ProficiencyCategories } from "../types/Proficiency";
import generalFeats from "../data/generalFeats";
import {
  getProficiencyIncreaseTargets,
  type PendingIncrease,
} from "./proficiencyIncreases";

type ProficiencyMaps = Pick<
  Character,
  | "skillProficiencies"
  | "saveProficiencies"
  | "spellProficiencies"
  | "weaponProficiencies"
>;

const PROPERTIES_BY_CATEGORY = {
  Skills: "skillProficiencies",
  Saves: "saveProficiencies",
  Spells: "spellProficiencies",
  WeaponGroups: "weaponProficiencies",
} as const;

function getDefaultTier(
  character: Character,
  category: ProficiencyCategories,
  target: string,
): ProficiencyTierName {
  if (category === "Skills" && character.loreSkills?.includes(target)) {
    return "Trained";
  }
  return category === "Spells" ? "Trained" : "Untrained";
}

export function getFeatGrantedLoreSkills(character: Character): string[] {
  const loreSkills = new Set<string>();

  Object.entries(character.selections).forEach(([key, target]) => {
    const match = /^(.*):profIncrease:(\d+)$/.exec(key);
    if (!match || !/\sLore$/i.test(target)) return;

    const feat = generalFeats.find(
      ({ name }) => character.selections[match[1]] === name,
    );
    const increase = feat?.profIncrease[Number(match[2])];
    if (
      increase?.category === "Skills" &&
      (increase.targets.includes(target) ||
        increase.targets.includes("Lore") ||
        increase.targets.includes("AnySkill"))
    ) {
      loreSkills.add(target);
    }
  });

  return [...loreSkills];
}

export function getCharacterLoreSkills(character: Character): string[] {
  return [
    ...new Set([
      ...(character.loreSkills ?? []),
      ...getFeatGrantedLoreSkills(character),
    ]),
  ];
}

export function getEffectiveProficiencies(
  character: Character,
  excludedSelectionKey?: string,
  pendingIncreases: PendingIncrease[] = [],
): ProficiencyMaps {
  const proficiencies: ProficiencyMaps = {
    skillProficiencies: { ...character.skillProficiencies },
    saveProficiencies: { ...character.saveProficiencies },
    spellProficiencies: { ...character.spellProficiencies },
    weaponProficiencies: { ...character.weaponProficiencies },
  };
  const loreSkills = getCharacterLoreSkills(character);
  const increases = [...pendingIncreases];

  Object.entries(character.selections).forEach(([key, target]) => {
    if (
      !key.includes(":profIncrease:") ||
      (excludedSelectionKey &&
        (key === excludedSelectionKey ||
          key.startsWith(`${excludedSelectionKey}:profIncrease:`)))
    ) {
      return;
    }

    const match = /^(.*):profIncrease:(\d+)$/.exec(key);
    if (!match) return;

    const feat = generalFeats.find(
      ({ name }) => character.selections[match[1]] === name,
    );
    const increase = feat?.profIncrease[Number(match[2])];
    if (
      increase &&
      getProficiencyIncreaseTargets(
        increase,
        loreSkills,
      ).includes(target)
    ) {
      increases.push({ increase, target });
    }
  });

  increases.sort(
    (left, right) =>
      PROFICIENCY_LEVELS.findIndex(
        ({ fullName }) => fullName === left.increase.max,
      ) -
      PROFICIENCY_LEVELS.findIndex(
        ({ fullName }) => fullName === right.increase.max,
      ),
  );

  increases.forEach(({ increase, target }) => {
    const property = PROPERTIES_BY_CATEGORY[increase.category];
    const categoryMap = proficiencies[property];
    const currentTier =
      categoryMap[target] ??
      getDefaultTier(character, increase.category, target);
    const currentIndex = PROFICIENCY_LEVELS.findIndex(
      ({ fullName }) => fullName === currentTier,
    );
    const maxIndex = PROFICIENCY_LEVELS.findIndex(
      ({ fullName }) => fullName === increase.max,
    );
    if (currentIndex < maxIndex) {
      categoryMap[target] = PROFICIENCY_LEVELS[currentIndex + 1].fullName;
    }
  });

  return proficiencies;
}

export function getEffectiveProficiencyTier(
  character: Character,
  category: ProficiencyCategories,
  target: string,
  excludedSelectionKey?: string,
  pendingIncreases: PendingIncrease[] = [],
): ProficiencyTierName {
  const property = PROPERTIES_BY_CATEGORY[category];
  const proficiencies = getEffectiveProficiencies(
    character,
    excludedSelectionKey,
    pendingIncreases,
  );
  return (
    proficiencies[property][target] ?? getDefaultTier(character, category, target)
  );
}
