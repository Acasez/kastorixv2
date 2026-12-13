// src/hooks/useModalActions.ts
import type { ModalRequest } from "../components/ModalViews/modalTypes";
import type { Character } from "../stores/useCharacterStore";
import { useModal } from "./useModal";

export function useSpellModal() {
  const { openModal } = useModal();

  const openSpellModal = (rankName: string, replaceSpell?: string) => {
    openModal({
      type: "spell",
      title: replaceSpell
        ? `Replace ${replaceSpell}`
        : `Select ${rankName} Spell`,
      selectionKey: "",
      level: 0,
      rank: rankName,
      replaceSpell,
    });
  };

  return { openSpellModal };
}

export function useTechniqueModal() {
  const { openModal } = useModal();
  console.log("opening technique modal");
  const openTechniqueModal = (rankName: string, replaceTechnique?: string) => {
    openModal({
      type: "technique",
      title: replaceTechnique
        ? `Replace ${replaceTechnique}`
        : `Select ${rankName} Technique`,
      selectionKey: "",
      rank: rankName,
      replaceTechnique,
    });
  };

  return { openTechniqueModal };
}

export function useWeaponModal(owner: "character" | "golem" = "character") {
  const { openModal } = useModal();

  const openWeaponModal = (replaceWeapon?: string) => {
    openModal({
      type: "weapon",
      title: replaceWeapon ? `Replace ${replaceWeapon}` : "Select Weapon",
      selectionKey: "",
      level: 0,
      replaceWeapon,
      excludedTypes: ["Golem", "Creature"],
      owner,
    });
  };

  return { openWeaponModal };
}

export function useGadgetModal() {
  const { openModal } = useModal();

  const openGadgetModal = (character: Character, replaceGadget?: string) => {
    openModal({
      type: "gadget",
      title: replaceGadget ? `Replace ${replaceGadget}` : "Select Gadget",
      selectionKey: "",
      level: character.level,
      replaceGadget,
    } as ModalRequest);
  };

  return { openGadgetModal };
}

export function useMetamagicModal() {
  const { openModal } = useModal();

  const openMetamagicModal = (
    character: Character,
    replaceMetamagic?: string,
  ) => {
    openModal({
      type: "metamagic",
      title: replaceMetamagic
        ? `Replace ${replaceMetamagic}`
        : "Select Metamagic",
      selectionKey: "",
      level: character.level,
      replaceMetamagic,
    } as ModalRequest);
  };

  return { openMetamagicModal };
}
