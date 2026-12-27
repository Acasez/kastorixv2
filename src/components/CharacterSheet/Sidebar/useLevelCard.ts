import type { MouseEvent } from "react";
import type { ModalRequest } from "../../ModalViews/modalTypes";
import { getChoiceItem } from "../../ModalViews/choiceData";
import { useCharacter } from "../../../hooks/useCharacter";
import { useModal } from "../../../hooks/useModal";
import { choiceConfig } from "../../../utils/choiceConfig";
import { getLevelActions } from "../../../utils/LevelCardUtils";
import {
  getChoiceValueUpdates,
  getUnlockedActionNames,
  getUnlockedTechniques,
} from "../../../utils/selectionUtils";
import type { ChoiceType } from "../../../types/LevelCards";
import { getUnlockedChoices } from "./unlockedChoiceUtils";

const actionTypes: Record<string, ChoiceType | "baseStats" | "statIncrease"> = {
  "Select Background": "background",
  "Select Advantage": "advantage",
  "Select Ancestry Feat": "ancestryFeat",
  "Select Arcane Feat": "arcaneFeat",
  "Select General Feat": "generalFeat",
  "Select Technique": "technique",
  "Increase One Stat": "statIncrease",
};

export default function useLevelCard(level: number) {
  const actions = getLevelActions(level);
  const { character, updateCharacter } = useCharacter();
  const { openModal } = useModal();

  const openChoiceModal = (
    type: ChoiceType,
    title: string,
    selectionKey: string,
    choiceLevel: number,
  ) => {
    if (type === "ancestryFeat") {
      openModal({
        type,
        title,
        selectionKey,
        level: choiceLevel,
        species: character.species,
      });
      return;
    }

    openModal({
      type,
      title,
      selectionKey,
      level: choiceLevel,
    } as ModalRequest);
  };

  const clearSelection = (selectionKey: string, type: ChoiceType) => {
    const selectedItem = choiceConfig[type].items.find(
      (item) => item.name === character.selections[selectionKey],
    );
    const isRemoved = (key: string) =>
      key !== selectionKey &&
      key !== `${selectionKey}:choice` &&
      !key.startsWith(`${selectionKey}:unlocked:`);

    const selections = Object.fromEntries(
      Object.entries(character.selections).filter(
        ([key]) =>
          isRemoved(key) && !key.startsWith(`${selectionKey}:profIncrease:`),
      ),
    );
    const selectionLevels = character.selectionLevels
      ? Object.fromEntries(
          Object.entries(character.selectionLevels).filter(([key]) =>
            isRemoved(key),
          ),
        )
      : undefined;
    const unlockedActionNames = selectedItem
      ? getUnlockedActionNames(selectedItem)
      : [];
    const unlockedTechniques = selectedItem
      ? getUnlockedTechniques(selectedItem)
      : [];
    const newActions: string[] = unlockedActionNames.concat(unlockedTechniques);

    updateCharacter({
      selections,
      selectionLevels,
      unlockedActions: character.unlockedActions.filter(
        (actionName) => !newActions.includes(actionName),
      ),
      ...getChoiceValueUpdates(selectedItem?.choiceValueTarget, null),
      ...(type === "advantage" &&
      selectedItem?.choice === "Golem Model - Choice"
        ? { golem: null }
        : {}),
      ...(type === "golemUpgrade" && character.golem
        ? {
            golem: {
              ...character.golem,
              upgrades: character.golem.upgrades.filter(
                (upgrade) => upgrade !== character.selections[selectionKey],
              ),
            },
          }
        : {}),
      ...(type === "background" ? { background: null } : {}),
    });
  };

  const clearStatIncrease = (selectionKey: string) => {
    const selectedStat = character.selections[selectionKey];
    if (!selectedStat || !["PHY", "DEX", "INT", "WIL"].includes(selectedStat)) {
      return;
    }

    const selections = Object.fromEntries(
      Object.entries(character.selections).filter(
        ([key]) => key !== selectionKey,
      ),
    );

    updateCharacter({
      baseStats: {
        ...character.baseStats,
        [selectedStat]:
          (character.baseStats[
            selectedStat as keyof typeof character.baseStats
          ] ?? 0) - 1,
      },
      selections,
    });
  };

  const handleContextMenu = (
    event: MouseEvent<HTMLButtonElement>,
    selectionKey: string,
    type: ChoiceType,
  ) => {
    event.preventDefault();
    clearSelection(selectionKey, type);
  };

  const openActionModal = (action: string) => {
    const type = actionTypes[action];
    if (type === "baseStats") {
      openModal({ type, title: action });
    } else if (type === "statIncrease") {
      openModal({
        type,
        title: action,
        selectionKey: `${type}:${level}`,
        level,
      });
    } else if (type) {
      openChoiceModal(type, action, `${type}:${level}`, level);
    }
  };

  const getSelectedActionLabel = (action: string) => {
    const type = actionTypes[action];
    if (!type || type === "baseStats") return action;

    const selectionKey = `${type}:${level}`;
    const selectedName = character.selections[selectionKey] ?? action;
    const selectedChoice = character.selections[`${selectionKey}:choice`];
    const selectedItem =
      selectedName === action || type === "statIncrease"
        ? undefined
        : getChoiceItem(type, selectedName);
    const aspectIncreaseIndex = selectedItem?.profIncrease?.findIndex(
      (increase) => increase.targets.includes("Aspect"),
    );
    const selectedAspect =
      aspectIncreaseIndex !== undefined && aspectIncreaseIndex >= 0
        ? character.selections[
            `${selectionKey}:profIncrease:${aspectIncreaseIndex}`
          ]
        : undefined;
    const hasAspectIncrease =
      aspectIncreaseIndex !== undefined && aspectIncreaseIndex >= 0;

    if (selectedChoice) return `${selectedName} - ${selectedChoice}`;
    if (selectedAspect) return `${selectedName} - ${selectedAspect}`;
    if (hasAspectIncrease) return `${selectedName} (Choose Aspect)`;
    return selectedName;
  };

  const hasChosenItem = (action: string) => {
    const type = actionTypes[action];
    if (!type || type === "baseStats") return false;

    return Boolean(character.selections[`${type}:${level}`]);
  };

  const getActionUnlockedChoices = (action: string) => {
    const type = actionTypes[action];
    if (!type || type === "baseStats" || type === "statIncrease") return [];

    const selectionKey = `${type}:${level}`;
    const selectedName = character.selections[selectionKey];
    return selectedName
      ? getUnlockedChoices(
          type,
          selectionKey,
          selectedName,
          level,
          character.selections,
        )
      : [];
  };

  const handleActionContextMenu = (
    event: MouseEvent<HTMLButtonElement>,
    action: string,
  ) => {
    const type = actionTypes[action];
    if (type === "statIncrease") {
      event.preventDefault();
      clearStatIncrease(`${type}:${level}`);
    } else if (type && type !== "baseStats") {
      handleContextMenu(event, `${type}:${level}`, type);
    }
  };

  const getActionTooltip = (action: string) => {
    const type = actionTypes[action];
    if (
      !type ||
      type === "baseStats" ||
      type === "statIncrease" ||
      !hasChosenItem(action)
    ) {
      return undefined;
    }

    const selectionKey = `${type}:${level}`;
    const selectedName = character.selections[selectionKey];
    const item = selectedName ? getChoiceItem(type, selectedName) : undefined;

    return item
      ? {
          item,
          selectedChoice: character.selections[`${selectionKey}:choice`],
        }
      : undefined;
  };

  return {
    actions,
    selections: character.selections,
    openChoiceModal,
    openActionModal,
    getSelectedActionLabel,
    hasChosenItem,
    getActionUnlockedChoices,
    handleContextMenu,
    handleActionContextMenu,
    getActionTooltip,
  };
}
