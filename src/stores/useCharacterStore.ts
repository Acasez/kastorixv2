// src/stores/useCharacterStore.ts
import { create } from "zustand";
import type { ProficiencyTierName } from "../constants/Proficiency";
import type { StatKey } from "../types/StatKey";
import type { SpeedTypes } from "../types/SpeedTypes";
import type { Spellshaping } from "../types/Spells";
import { getCharacterResistances } from "../utils/characterResistances";
import { getFeatCollectionsFromSelections } from "../utils/featSelections";
import { devtools } from "zustand/middleware";
import { withGolemStats } from "../utils/golemStats";
import { getCharacterSpeeds } from "../utils/characterSpeeds";

export type Track = { current: number; max: number };

export type Character = {
  name: string;
  level: number;
  generalFeats: string[];
  arcaneFeats: string[];
  advantages: string[];
  ancestryFeats: string[];
  knownSpells: string[];
  metamagics: string[];
  weapons: string[];
  gadgets: string[];
  gadgetUpgrades: string[];
  attunement: string | null;
  golem: Golem | null;
  armor: string;
  selections: Record<string, string>;
  selectionLevels: Record<string, number>;
  background: string | null;
  species: string | null;
  baseStats: Record<StatKey, number>;
  baseStatsSet: boolean;
  skillProficiencies: Record<string, ProficiencyTierName>;
  spellProficiencies: Record<string, ProficiencyTierName>;
  weaponProficiencies: Record<string, ProficiencyTierName>;
  loreSkills: string[];
  saveProficiencies: Record<string, ProficiencyTierName>;
  health: Track;
  aura: Track;
  mana: Track;
  manaDensity: string;
  speeds: Record<SpeedTypes, number>;
  resistances: Record<string, number>;
  spellShaping: Spellshaping;
  gold: number;
  inventory: string;
  quickAccessSlots: number;
  quickAccessItems: string[];
  focusPoints: Track;
  unlockedActions: string[];
};

export type CharacterChoiceValueKey = {
  [Key in keyof Character]: null extends Character[Key]
    ? Character[Key] extends string | null
      ? Key
      : never
    : never;
}[keyof Character];

export type Golem = {
  model: string;
  weapons: string[];
  proficiencyLevel: ProficiencyTierName;
  weaponProficiencies: Record<string, ProficiencyTierName>;
  health: Track;
  actions: string[];
  upgrades: string[];
  baseStats: Record<StatKey, number>;
  speeds: Record<SpeedTypes, number>;
  resistances: Record<string, number>;
};

type CharacterState = {
  character: Character;
  setCharacter: (character: Character) => void;
  resetCharacter: () => void;
  updateCharacter: (patch: Partial<Character>) => void;
  handleLevelChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleNameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleGoldChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleInventoryChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  saveCharacter: (name: string) => void;
  loadCharacter: (name: string) => void;
  exportCharacter: () => string;
  importCharacter: (fileContent: string) => void;
};

const defaultCharacter: Character = {
  name: "",
  level: 1,
  generalFeats: [],
  arcaneFeats: [],
  advantages: [],
  ancestryFeats: [],
  knownSpells: [],
  metamagics: [],
  weapons: [],
  gadgets: [],
  gadgetUpgrades: [],
  attunement: null,
  golem: null,
  armor: "",
  selections: {},
  selectionLevels: {},
  background: null,
  species: null,
  baseStats: { PHY: 0, DEX: 0, INT: 0, WIL: 0 },
  baseStatsSet: false,
  skillProficiencies: {},
  spellProficiencies: {},
  weaponProficiencies: {},
  loreSkills: [],
  saveProficiencies: {},
  health: { current: 10, max: 10 },
  aura: { current: 10, max: 10 },
  mana: { current: 10, max: 10 },
  manaDensity: "Normal",
  speeds: { Land: 5, Swim: 0, Climb: 0, Burrow: 0, Glide: 0, Fly: 0 },
  resistances: {},
  spellShaping: { verbal: "Standard", somatic: "Two Handed", totalBonus: "" },
  gold: 0,
  inventory: "",
  quickAccessSlots: 3,
  quickAccessItems: ["", "", ""],
  focusPoints: { current: 1, max: 1 },
  unlockedActions: [],
};

function isCharacter(value: unknown): value is Character {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { name?: unknown }).name === "string"
  );
}

function mergeFeatNames(
  savedNames: string[] | undefined,
  selectedNames: string[],
) {
  return [
    ...new Set([
      ...(Array.isArray(savedNames)
        ? savedNames.filter((name): name is string => typeof name === "string")
        : []),
      ...selectedNames,
    ]),
  ];
}

function mergeCharacter(current: Character, saved: Character): Character {
  const selectedFeatCollections = getFeatCollectionsFromSelections(
    saved.selections,
  );

  return {
    ...current,
    ...saved,
    generalFeats: mergeFeatNames(
      saved.generalFeats,
      selectedFeatCollections.generalFeats,
    ),
    arcaneFeats: mergeFeatNames(
      saved.arcaneFeats,
      selectedFeatCollections.arcaneFeats,
    ),
    advantages: mergeFeatNames(
      saved.advantages,
      selectedFeatCollections.advantages,
    ),
    ancestryFeats: mergeFeatNames(
      saved.ancestryFeats,
      selectedFeatCollections.ancestryFeats,
    ),
    attunement: saved.attunement ?? null,
    gadgetUpgrades: saved.gadgetUpgrades ?? [],
    golem: saved.golem
      ? withGolemStats({
          ...saved.golem,
          weaponProficiencies: saved.golem.weaponProficiencies ?? {},
          health: {
            ...current.golem?.health,
            ...saved.golem.health,
          },
        })
      : null,
    baseStats: { ...current.baseStats, ...saved.baseStats },
    weaponProficiencies: saved.weaponProficiencies ?? {},
    spellProficiencies: saved.spellProficiencies ?? {},
    health: { ...current.health, ...saved.health },
    aura: { ...current.aura, ...saved.aura },
    mana: { ...current.mana, ...saved.mana },
    speeds: { ...current.speeds, ...saved.speeds },
    spellShaping: { ...current.spellShaping, ...saved.spellShaping },
    quickAccessSlots: saved.quickAccessSlots ?? 3,
    gadgets: saved.gadgets ?? {},
  };
}

export const useCharacterStore = create<CharacterState>()(
  devtools(
    (set, get) => ({
      character: defaultCharacter,

      setCharacter: (
        characterOrFn: Character | ((prev: Character) => Character),
      ) => {
        const newCharacter =
          typeof characterOrFn === "function"
            ? characterOrFn(get().character)
            : characterOrFn;
        const selectedFeatCollections = getFeatCollectionsFromSelections(
          newCharacter.selections,
        );
        set({
          character: {
            ...newCharacter,
            gadgetUpgrades: newCharacter.gadgetUpgrades ?? [],
            golem: newCharacter.golem
              ? withGolemStats(newCharacter.golem)
              : null,
            generalFeats: mergeFeatNames(
              newCharacter.generalFeats,
              selectedFeatCollections.generalFeats,
            ),
            arcaneFeats: mergeFeatNames(
              newCharacter.arcaneFeats,
              selectedFeatCollections.arcaneFeats,
            ),
            advantages: mergeFeatNames(
              newCharacter.advantages,
              selectedFeatCollections.advantages,
            ),
            ancestryFeats: mergeFeatNames(
              newCharacter.ancestryFeats,
              selectedFeatCollections.ancestryFeats,
            ),
            speeds: getCharacterSpeeds(newCharacter),
            resistances: getCharacterResistances(newCharacter),
          },
        });
      },

      resetCharacter: () => set({ character: defaultCharacter }),

      updateCharacter: (patch) => {
        const updated = { ...get().character, ...patch };
        const selectedFeatCollections =
          patch.selections === undefined
            ? {}
            : getFeatCollectionsFromSelections(updated.selections);
        set({
          character: {
            ...updated,
            golem: updated.golem ? withGolemStats(updated.golem) : null,
            ...selectedFeatCollections,
            speeds: getCharacterSpeeds(updated),
            resistances: getCharacterResistances(updated),
          },
        });
      },

      saveCharacter: (name: string) => {
        const characterKey = name.trim();
        if (!characterKey) {
          window.alert("Enter a character name before saving.");
          return;
        }
        localStorage.setItem(characterKey, JSON.stringify(get().character));
        window.alert(`Saved character "${characterKey}".`);
      },

      loadCharacter: (name: string) => {
        const characterKey = name.trim();
        if (!characterKey) {
          window.alert("Enter a character name before loading.");
          return;
        }

        const savedCharacter = localStorage.getItem(characterKey);
        if (!savedCharacter) {
          window.alert(`No saved character found for "${characterKey}".`);
          return;
        }

        try {
          const savedData: unknown = JSON.parse(savedCharacter);
          if (!isCharacter(savedData)) {
            throw new Error("Invalid character format");
          }
          // ✅ Inline the setCharacter logic
          const merged = mergeCharacter(get().character, savedData);
          set({
            character: {
              ...merged,
              speeds: getCharacterSpeeds(merged),
              resistances: getCharacterResistances(merged),
            },
          });
        } catch {
          window.alert(`Saved character "${characterKey}" is invalid.`);
        }
      },

      exportCharacter: () => {
        return JSON.stringify(get().character, null, 2);
      },

      importCharacter: (fileContent: string) => {
        try {
          const importedCharacter: unknown = JSON.parse(fileContent);
          if (!isCharacter(importedCharacter)) {
            throw new Error("Invalid character format");
          }
          const merged = mergeCharacter(get().character, importedCharacter);
          set({
            character: {
              ...merged,
              speeds: getCharacterSpeeds(merged),
              resistances: getCharacterResistances(merged),
            },
          });
        } catch {
          window.alert("The selected file is not a valid character JSON file.");
        }
      },

      handleLevelChange: (e) =>
        get().updateCharacter({
          level: Math.min(20, Math.max(0, Number(e.target.value))),
        }),

      handleNameChange: (e) => get().updateCharacter({ name: e.target.value }),

      handleGoldChange: (e) =>
        get().updateCharacter({
          gold: Math.min(99999, Math.max(0, Number(e.target.value))),
        }),

      handleInventoryChange: (e) =>
        get().updateCharacter({ inventory: e.target.value }),
    }),
    { name: "CharacterStore" }, // This name appears in DevTools
  ),
);
