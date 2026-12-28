import { PROFICIENCY_LEVELS } from "../constants/Proficiency";
import type { ProficiencyTierName } from "../constants/Proficiency";
import { WEAPON_PROFICIENCY_GROUPS } from "../constants/Weapons";
import type {
  ProficiencyCategories,
  ProficiencyIncrease,
} from "../types/Proficiency";
import type { Character } from "../stores/useCharacterStore";
import skills from "../data/skills";
import spells from "../data/spells";

const SAVES = ["Fortitude", "Reflex", "Will"];
const ANY_SKILL = "AnySkill";
const ANY_SAVE = "AnySave";
const ANY_SPELL = "AnySpell";
const WEAPON_GROUP = "Weapon Group";
const SPELL_GROUPS = [
  "AllSpells",
  "ElementalSpells",
  "AttunedSpells",
  "Aspect",
  "Area",
  "Enhancement",
  "Enchantment",
  "Attack",
  "Teleportation",
];
const WEAPON_GROUP_ALIASES = ["AllWeapons", "Shields"];
const APPLY_TO_ALL_GROUPS = [
  "AllSpells",
  "ElementalSpells",
  "AttunedSpells",
  "Area",
  "Enhancement",
  "Enchantment",
  "Attack",
  "Teleportation",
  "AllWeapons",
];

export type PendingIncrease = {
  increase: ProficiencyIncrease;
  target: string;
};

function getCategory(
  targets: string[],
  featName: string,
  source: string,
): ProficiencyCategories {
  if (
    targets.every((target) => target === ANY_SAVE || SAVES.includes(target))
  ) {
    return "Saves";
  }
  if (
    targets.every(
      (target) =>
        target === WEAPON_GROUP ||
        WEAPON_GROUP_ALIASES.includes(target) ||
        WEAPON_PROFICIENCY_GROUPS.includes(target),
    )
  ) {
    return "WeaponGroups";
  }
  if (
    targets.every(
      (target) =>
        target === ANY_SPELL ||
        SPELL_GROUPS.includes(target) ||
        spells.some((spell) => spell.name === target),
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
    `Cannot determine proficiency category for "${featName}" while parsing "${source}". Unrecognized target(s): ${targets.join(", ")}`,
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
          `Invalid proficiency increase for "${featName}" while parsing "${value}": "${entry}"`,
        );
      }

      const targets = match[1]
        .split("/")
        .map((target) => target.trim())
        .filter(Boolean);
      if (targets.length === 0) {
        throw new Error(
          `Invalid proficiency increase for "${featName}" while parsing "${value}": "${entry}" has no target`,
        );
      }

      return {
        category: getCategory(targets, featName, value),
        targets,
        max: match[2] as ProficiencyIncrease["max"],
        appliesToAll: targets.length === 1 && APPLY_TO_ALL_GROUPS.includes(targets[0]),
        minimum:
          targets.length === 1 &&
          ["AllSpells", "AllWeapons"].includes(targets[0]),
      };
    });
}

export function getProficiencyIncreaseTargets(
  increase: ProficiencyIncrease,
  loreSkills: string[],
  character?: Character,
): string[] {
  if (increase.targets.includes(ANY_SKILL)) {
    return [...new Set([...skills.map(({ name }) => name), ...loreSkills])];
  }
  if (increase.targets.includes(ANY_SAVE)) return SAVES;
  if (
    increase.targets.includes(ANY_SPELL) ||
    increase.targets.includes("AllSpells")
  ) {
    const knownSpellNames = new Set(character?.knownSpells ?? []);
    return spells
      .filter(
        (spell) => !character || knownSpellNames.has(spell.name),
      )
      .map(({ name }) => name);
  }
  if (increase.targets.includes("Aspect")) {
    return [
      ...new Set(
        spells.flatMap((spell) => spell.aspects.map(({ name }) => name)),
      ),
    ];
  }
  if (increase.targets.includes("ElementalSpells")) {
    return spells
      .filter(
        (spell) =>
          (!character || character.knownSpells.includes(spell.name)) &&
          spell.aspects.every(
            (aspect) => aspect.name !== "Arcane" && aspect.name !== "Void",
          ),
      )
      .map(({ name }) => name);
  }
  if (increase.targets.includes("AttunedSpells")) {
    return spells
      .filter(
        (spell) =>
          character?.knownSpells.includes(spell.name) &&
          character.attunement !== null &&
          spell.aspects.some(
            (aspect) => aspect.name === character.attunement,
          ),
      )
      .map(({ name }) => name);
  }
  const spellTrait = increase.targets.find((target) =>
    [
      "Area",
      "Enhancement",
      "Enchantment",
      "Attack",
      "Teleportation",
    ].includes(target),
  );
  if (spellTrait) {
    const traitName =
      spellTrait === "Enhancement" ? "Enchantment" : spellTrait;
    return spells
      .filter(
        (spell) =>
          (!character || character.knownSpells.includes(spell.name)) &&
          spell.traits.some((trait) => trait.name === traitName),
      )
      .map(({ name }) => name);
  }
  if (
    increase.targets.includes(WEAPON_GROUP) ||
    increase.targets.includes("AllWeapons")
  ) {
    return WEAPON_PROFICIENCY_GROUPS;
  }

  return increase.targets.flatMap((target) => {
    if (target === "Lore") return loreSkills;
    if (target === "Shields") return ["Shield"];
    return [target];
  });
}

export function getAffectedProficiencyTargets(
  increase: ProficiencyIncrease,
  selectedTarget: string,
): string[] {
  if (!increase.targets.includes("Aspect")) return [selectedTarget];
  return spells
    .filter((spell) =>
      spell.aspects.some((aspect) => aspect.name === selectedTarget),
    )
    .map(({ name }) => name);
}

export function getProficiencyTierIndex(tier: ProficiencyTierName): number {
  return PROFICIENCY_LEVELS.findIndex(({ fullName }) => fullName === tier);
}
