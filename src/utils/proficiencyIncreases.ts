import { PROFICIENCY_LEVELS } from "../constants/Proficiency";
import type { ProficiencyTierName } from "../constants/Proficiency";
import { WEAPON_PROFICIENCY_GROUPS } from "../constants/Weapons";
import type {
  ProficiencyCategories,
  ProficiencyIncrease,
} from "../types/Proficiency";
import skills from "../data/skills";
import spells from "../data/spells";

const SAVES = ["Fortitude", "Reflex", "Will"];
const ANY_SKILL = "AnySkill";
const ANY_SAVE = "AnySave";
const ANY_SPELL = "AnySpell";
const WEAPON_GROUP = "Weapon Group";

export type PendingIncrease = {
  increase: ProficiencyIncrease;
  target: string;
};

function getCategory(
  targets: string[],
  featName: string,
): ProficiencyCategories {
  if (
    targets.every((target) => target === ANY_SAVE || SAVES.includes(target))
  ) {
    return "Saves";
  }
  if (
    targets.every(
      (target) =>
        target === WEAPON_GROUP || WEAPON_PROFICIENCY_GROUPS.includes(target),
    )
  ) {
    return "WeaponGroups";
  }
  if (
    targets.every(
      (target) =>
        target === ANY_SPELL || spells.some((spell) => spell.name === target),
    )
  ) {
    return "Spells";
  }
  if (
    targets.every(
      (target) =>
        target === ANY_SKILL ||
        target === "Lore" ||
        skills.some((skill) => skill.name === target) ||
        / Lore$/i.test(target),
    )
  ) {
    return "Skills";
  }

  throw new Error(
    `Cannot determine proficiency category for "${featName}" targets: ${targets.join(", ")}`,
  );
}

export function parseProficiencyIncreases(
  value: string | undefined,
  featName: string,
): ProficiencyIncrease[] {
  if (!value?.trim()) return [];

  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const match = /^(.*?)\s*-\s*(Trained|Expert|Master|Legendary)$/.exec(
        entry,
      );
      if (!match) {
        throw new Error(
          `Invalid proficiency increase for "${featName}": "${entry}"`,
        );
      }

      const targets = match[1]
        .split("/")
        .map((target) => target.trim())
        .filter(Boolean);

      return {
        category: getCategory(targets, featName),
        targets,
        max: match[2] as ProficiencyIncrease["max"],
      };
    });
}

export function getProficiencyIncreaseTargets(
  increase: ProficiencyIncrease,
  loreSkills: string[],
): string[] {
  if (increase.targets.includes(ANY_SKILL)) {
    return [...new Set([...skills.map(({ name }) => name), ...loreSkills])];
  }
  if (increase.targets.includes(ANY_SAVE)) return SAVES;
  if (increase.targets.includes(ANY_SPELL)) {
    return spells.map(({ name }) => name);
  }
  if (increase.targets.includes(WEAPON_GROUP)) {
    return WEAPON_PROFICIENCY_GROUPS;
  }

  return increase.targets.flatMap((target) =>
    target === "Lore" ? loreSkills : [target],
  );
}

export function getProficiencyTierIndex(tier: ProficiencyTierName): number {
  return PROFICIENCY_LEVELS.findIndex(({ fullName }) => fullName === tier);
}
