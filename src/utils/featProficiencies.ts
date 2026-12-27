import { PROFICIENCY_LEVELS } from "../constants/Proficiency";
import type { ProficiencyTierName } from "../constants/Proficiency";
import type { Character } from "../stores/useCharacterStore";
import type { ProficiencyCategories } from "../types/Proficiency";
import generalFeats from "../data/generalFeats";
import arcaneFeats from "../data/arcaneFeats";
import advantages from "../data/advantages";
import spells from "../data/spells";
import {
  getAffectedProficiencyTargets,
  getProficiencyIncreaseTargets,
  type PendingIncrease,
} from "./proficiencyIncreases";
import { getHighestSpellProficiency } from "./spellProficiency";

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

const APPLY_TO_ALL_SELECTION = "*";
const proficiencyFeats = [...generalFeats, ...arcaneFeats, ...advantages];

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

    const feat = proficiencyFeats.find(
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
  spells.forEach((spell) => {
    const highestTier = getHighestSpellProficiency(
      spell,
      character.spellProficiencies,
    );
    if (highestTier) {
      proficiencies.spellProficiencies[spell.name] = highestTier;
    }
  });
  const loreSkills = getCharacterLoreSkills(character);
  const increases = pendingIncreases.flatMap(({ increase, target }) =>
    getAffectedProficiencyTargets(increase, target).map(
      (affectedTarget) => ({ increase, target: affectedTarget }),
    ),
  );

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

    const feat = proficiencyFeats.find(
      ({ name }) => character.selections[match[1]] === name,
    );
    const increase = feat?.profIncrease[Number(match[2])];
    if (!increase) return;

    const targets = getProficiencyIncreaseTargets(
      increase,
      loreSkills,
      character,
    );
    if (increase.appliesToAll && target === APPLY_TO_ALL_SELECTION) {
      increases.push(
        ...targets.map((increaseTarget) => ({
          increase,
          target: increaseTarget,
        })),
      );
    } else if (!increase.appliesToAll && targets.includes(target)) {
      increases.push(
        ...getAffectedProficiencyTargets(increase, target).map(
          (affectedTarget) => ({ increase, target: affectedTarget }),
        ),
      );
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
      categoryMap[target] = increase.minimum
        ? PROFICIENCY_LEVELS[maxIndex].fullName
        : PROFICIENCY_LEVELS[currentIndex + 1].fullName;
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
