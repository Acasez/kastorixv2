// data/weapons.ts
import rawWeapons from "../JSON/weapons.json";
import type { StatKey } from "../types/StatKey";
import type {
  CustomWeapon,
  Weapon,
  WeaponGroup,
  WeaponType,
} from "../types/Weapons";
import { createDamageInstances } from "./damageTypes";
import { parsePrice } from "../utils/prices";
import { traitsByName } from "./traits";
import { lookup } from "../utils/lookupTypes";
import type { Trait } from "../types/Trait";
import { formatDamageInstance } from "../utils/damage";

export function parseWeaponTrait(traitString: string): Trait {
  // Parse "Deadly (d12)" into {name: "Deadly", parameter: "d12"}
  const match = traitString.trim().match(/^([\w\s]+)(?:\s*\(([^)]+)\))?$/);
  const baseName = match ? match[1].trim() : traitString.trim();
  const parameter = match ? match[2]?.trim() : undefined;

  const baseTrait: Trait = traitsByName[baseName] || {
    name: baseName,
    appliesTo: ["Weapons"],
    flavor: "",
    effect: "",
    specialAction: null,
    type: "",
    modifiable: "",
    attackStat: null,
    damageStat: null,
    MAPChange: null,
    spellshapingDCChange: 0,
  };
  return { ...baseTrait, parameter: parameter || baseTrait.parameter };
}

export function parseWeaponTraits(traitsString: string): Trait[] {
  if (!traitsString?.trim()) return [];
  return traitsString.split(",").map(parseWeaponTrait);
}

export function customWeaponToWeapon(weapon: CustomWeapon): Weapon {
  return {
    ...weapon,
    dice: weapon.dice.flatMap((entry) => {
      const match = entry.trim().match(/^(\d+d\d+(?:\+\d+)?)\s+(.+)$/i);
      if (!match) return [];
      return createDamageInstances(
        match[1],
        match[2],
        `weapon ${weapon.name}`,
      );
    }),
    traits: weapon.traits.map(parseWeaponTrait),
  };
}

export function weaponToCustomWeapon(weapon: Weapon): CustomWeapon {
  return {
    ...weapon,
    dice: weapon.dice.map(formatDamageInstance),
    traits: weapon.traits.map((trait) =>
      trait.parameter ? `${trait.name} (${trait.parameter})` : trait.name,
    ),
  };
}

export const weapons: Weapon[] = rawWeapons.map((raw) => {
  return {
    ...raw,
    dice: createDamageInstances(raw.dice, raw.damageType, `weapon ${raw.name}`),
    hands: Number(raw.hands),
    range: Number(raw.range),
    price: parsePrice(raw.price),
    type: raw.type as WeaponType,
    weaponGroup: raw.weaponGroup as WeaponGroup,
    traits: parseWeaponTraits(raw.traits),
  };
});

export default weapons;

export const weaponsByName: Record<string, Weapon> = Object.fromEntries(
  weapons.map((t) => [t.name, t]),
);

export const lookupWeapons = (raw?: string | string[] | null) =>
  lookup(weaponsByName, raw);

export function getAttackStatFromWeapon(
  weapon: Weapon,
  baseStats: Record<StatKey, number>,
): number {
  const attackStat = weapon.traits.find((t) => t.attackStat)?.attackStat;

  if (!attackStat) return baseStats.PHY;
  if (attackStat === "DEX/PHY") return Math.max(baseStats.DEX, baseStats.PHY);

  return baseStats[attackStat as StatKey];
}

export function getDamageStatFromWeapon(
  weapon: Weapon,
  baseStats: Record<StatKey, number>,
): number {
  const damageStat = weapon.traits.find((t) => t.damageStat)?.damageStat;

  if (!damageStat) return baseStats.PHY;
  if (damageStat === "None") return 0;

  return baseStats[damageStat as StatKey];
}

export function getMAPFromWeapon(weapon: Weapon): number {
  return weapon.traits.reduce((sum, trait) => sum + (trait.MAPChange || 0), 0);
}
