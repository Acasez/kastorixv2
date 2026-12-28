import { PROFICIENCY_LEVELS } from "../constants/Proficiency";
import type { ProficiencyTierName } from "../constants/Proficiency";
import type { Character } from "../stores/useCharacterStore";
import type { ProficiencyCategories } from "../types/Proficiency";
import generalFeats from "../data/generalFeats";
import arcaneFeats from "../data/arcaneFeats";
import advantages from "../data/advantages";
import ancestryFeats from "../data/ancestryFeats";
import backgrounds from "../data/backgrounds";
import spells from "../data/spells";
import {
  getAffectedProficiencyTargets,
  getProficiencyIncreaseTargets,
  type PendingIncrease,
} from "./proficiencyIncreases";
import {
  getHighestSpellProficiency,
  getSpellProficiencyGroupKey,
} from "./spellProficiency";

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
const proficiencyFeats = [
  ...generalFeats,
  ...arcaneFeats,
  ...advantages,
  ...ancestryFeats,
  ...backgrounds,
];

function getSpellProfileGroupTarget(
  increase: (typeof proficiencyFeats)[number]["profIncrease"][number],
  selectedTarget: string,
): string | undefined {
  if (increase.category !== "Spells") return undefined;
  if (increase.targets.includes("Aspect")) {
    return selectedTarget === APPLY_TO_ALL_SELECTION
      ? undefined
      : getSpellProficiencyGroupKey("aspect", selectedTarget);
  }
  if (increase.targets.length !== 1) return undefined;

  const trait =
    increase.targets[0] === "Enhancement"
      ? "Enchantment"
      : increase.targets[0];
  return trait ? getSpellProficiencyGroupKey("trait", trait) : undefined;
}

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

function getSelectedProficiencyIncreaseTarget(
  character: Character,
  selectionKey: string,
  increase: (typeof proficiencyFeats)[number]["profIncrease"][number],
  index: number,
  loreSkills: string[],
): string | undefined {
  const selectedTarget =
    character.selections[`${selectionKey}:profIncrease:${index}`] ??
    (increase.targets.includes("Aspect")
      ? character.selections[`${selectionKey}:choice`]
      : undefined);
  if (selectedTarget) return selectedTarget;

  const targets = getProficiencyIncreaseTargets(increase, loreSkills, character);
  return increase.targets.length === 1 &&
    targets.length === 1 &&
    targets[0] === increase.targets[0]
    ? targets[0]
    : undefined;
}

export function getFeatGrantedLoreSkills(character: Character): string[] {
  const loreSkills = new Set<string>();

  Object.entries(character.selections).forEach(([selectionKey, featName]) => {
    if (
      selectionKey.includes(":profIncrease:") ||
      selectionKey.endsWith(":choice")
    ) {
      return;
    }

    const feat = proficiencyFeats.find(({ name }) => name === featName);
    feat?.profIncrease.forEach((increase, index) => {
      const target = getSelectedProficiencyIncreaseTarget(
        character,
        selectionKey,
        increase,
        index,
        character.loreSkills ?? [],
      );
      if (
        target &&
        /\sLore$/i.test(target) &&
        increase.category === "Skills" &&
        (increase.targets.includes(target) ||
          increase.targets.includes("Lore") ||
          increase.targets.includes("AnySkill"))
      ) {
        loreSkills.add(target);
      }
    });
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
  const groupIncreases: PendingIncrease[] = [];
  const increases: PendingIncrease[] = [];
  const pendingGroupTargets = new Set<string>();

  pendingIncreases.forEach(({ increase, target }) => {
    const groupTarget = getSpellProfileGroupTarget(increase, target);
    if (groupTarget) {
      const key = `${groupTarget}:${increase.max}`;
      if (!pendingGroupTargets.has(key)) {
        pendingGroupTargets.add(key);
        groupIncreases.push({ increase, target: groupTarget });
      }
      return;
    }

    increases.push(
      ...getAffectedProficiencyTargets(increase, target).map(
        (affectedTarget) => ({ increase, target: affectedTarget }),
      ),
    );
  });

  Object.entries(character.selections).forEach(([selectionKey, featName]) => {
    if (
      selectionKey.includes(":profIncrease:") ||
      selectionKey.endsWith(":choice") ||
      selectionKey === excludedSelectionKey
    ) {
      return;
    }

    const feat = proficiencyFeats.find(({ name }) => name === featName);
    if (!feat) return;

    feat.profIncrease.forEach((increase, index) => {
      const selectedTarget = getSelectedProficiencyIncreaseTarget(
        character,
        selectionKey,
        increase,
        index,
        loreSkills,
      );
      if (!selectedTarget) return;

      const targets = getProficiencyIncreaseTargets(
        increase,
        loreSkills,
        character,
      );
      const groupTarget = getSpellProfileGroupTarget(increase, selectedTarget);
      if (groupTarget) {
        groupIncreases.push({ increase, target: groupTarget });
      } else if (
        increase.appliesToAll &&
        selectedTarget === APPLY_TO_ALL_SELECTION
      ) {
        increases.push(...targets.map((target) => ({ increase, target })));
      } else if (!increase.appliesToAll && targets.includes(selectedTarget)) {
        increases.push(
          ...getAffectedProficiencyTargets(increase, selectedTarget).map(
            (target) => ({ increase, target }),
          ),
        );
      }
    });
  });

  const applyIncreases = (increaseList: PendingIncrease[]) => {
    increaseList.sort(
      (left, right) =>
        PROFICIENCY_LEVELS.findIndex(
          ({ fullName }) => fullName === left.increase.max,
        ) -
        PROFICIENCY_LEVELS.findIndex(
          ({ fullName }) => fullName === right.increase.max,
        ),
    );

    increaseList.forEach(({ increase, target }) => {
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
  };

  applyIncreases(groupIncreases);
  spells.forEach((spell) => {
    const highestTier = getHighestSpellProficiency(
      spell,
      proficiencies.spellProficiencies,
    );
    if (highestTier) {
      proficiencies.spellProficiencies[spell.name] = highestTier;
    }
  });
  applyIncreases(increases);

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
    proficiencies[property][target] ??
    getDefaultTier(character, category, target)
  );
}
