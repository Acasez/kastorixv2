import { useMemo } from "react";
import { getProficiency } from "../constants/Proficiency";
import { useCharacterStore } from "../stores/useCharacterStore";
import type { StatKey } from "../types/StatKey";
import {
  getEffectiveProficiencies,
  getFeatGrantedLoreSkills,
} from "../utils/featProficiencies";

export function useCharacter() {
  const {
    character,
    setCharacter,
    resetCharacter,
    updateCharacter,
    handleLevelChange,
    handleNameChange,
    handleGoldChange,
    handleInventoryChange,
  } = useCharacterStore();

  const effectiveProficiencies = useMemo(
    () => getEffectiveProficiencies(character),
    [character],
  );
  const featGrantedLoreSkills = useMemo(
    () => getFeatGrantedLoreSkills(character),
    [character],
  );
  const effectiveLoreSkills = useMemo(
    () => [
      ...new Set([...(character.loreSkills ?? []), ...featGrantedLoreSkills]),
    ],
    [character.loreSkills, featGrantedLoreSkills],
  );

  // Add derived stats as getters
  const derivedStats = (() => {
    const getPassive = (skill: string, stat: StatKey) => {
      const proficiency =
        effectiveProficiencies.skillProficiencies[skill] || "Untrained";
      const tier = getProficiency(proficiency);
      return 10 + (tier.bonus || 0) + character.baseStats[stat];
    };
    return {
      passivePerception: getPassive("Perception", "INT"),
      passiveManasense: getPassive("Manasense", "WIL"),
    };
  })();

  return {
    character,
    setCharacter,
    resetCharacter,
    updateCharacter,
    handleLevelChange,
    handleNameChange,
    handleGoldChange,
    handleInventoryChange,
    effectiveProficiencies,
    effectiveLoreSkills,
    featGrantedLoreSkills,
    ...derivedStats,
  };
}
