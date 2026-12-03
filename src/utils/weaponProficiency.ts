import { getProficiency } from "../constants/Proficiency";
import type { ProficiencyTierName } from "../constants/Proficiency";
import { SIMPLE_WEAPONS_GROUP } from "../constants/Weapons";

export function getWeaponProficiency(
  weaponType: string | undefined,
  weaponGroup: string | undefined,
  proficiencies: Record<string, ProficiencyTierName> | undefined,
): ProficiencyTierName {
  const groupProficiency =
    (weaponGroup ? proficiencies?.[weaponGroup] : undefined) ?? "Untrained";

  if (weaponType !== "Simple") {
    return groupProficiency;
  }

  const simpleWeaponsProficiency =
    proficiencies?.[SIMPLE_WEAPONS_GROUP] ?? "Untrained";

  return getProficiency(simpleWeaponsProficiency).bonus >
    getProficiency(groupProficiency).bonus
    ? simpleWeaponsProficiency
    : groupProficiency;
}
