import OpenModalButton from "../OpenModalButton";
import type { ModalRequest } from "../../ModalViews/modalTypes";
import { getLevelActions } from "../../../utils/LevelCardUtils";
import { useCharacter } from "../../../hooks/useCharacter";
import ChoiceTooltip from "../../ModalViews/ChoiceTooltip";
import { getChoiceItem } from "../../ModalViews/choiceData";
import { useModal } from "../../../hooks/useModal";
import { choiceConfig } from "../../../utils/choiceConfig";
import {
  getUnlockedActionNames,
  getUnlockedTechniques,
  getChoiceValueUpdates,
} from "../../../utils/selectionUtils";

type ChoiceType = Exclude<
  ModalRequest["type"],
  "species" | "baseStats" | "statIncrease"
>;

type UnlockedChoice = {
  type: ChoiceType;
  title: string;
  level: number;
  selectionKey: string;
  fixedValue?: string;
};

type ChoiceNode = UnlockedChoice & {
  children: ChoiceNode[];
};

const MAX_UNLOCK_DEPTH = 3;

const actionTypes: Record<string, ChoiceType | "baseStats" | "statIncrease"> = {
  "Select Background": "background",
  "Select Advantage": "advantage",
  "Select Ancestry Feat": "ancestryFeat",
  "Select Arcane Feat": "arcaneFeat",
  "Select General Feat": "generalFeat",
  "Select Technique": "technique",
  "Increase One Stat": "statIncrease",
};

interface LevelCardProps {
  level: number;
}

export default function LevelCard({ level }: LevelCardProps) {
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
      Object.entries(character.selections).filter(([key]) => isRemoved(key)),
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
    event: React.MouseEvent<HTMLButtonElement>,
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

  const getSelectionKey = (type: ChoiceType, parentLevel = level) =>
    `${type}:${parentLevel}`;

  const getSelectedActionLabel = (action: string) => {
    const type = actionTypes[action];
    if (!type || type === "baseStats") return action;

    const selectionKey = `${type}:${level}`;
    const selectedName = character.selections[selectionKey] ?? action;
    const selectedChoice = character.selections[`${selectionKey}:choice`];

    return selectedChoice
      ? `${selectedName} - ${selectedChoice}`
      : selectedName;
  };

  const hasChosenItem = (action: string) => {
    const type = actionTypes[action];
    if (!type || type === "baseStats") return false;

    return Boolean(character.selections[`${type}:${level}`]);
  };

  const getUnlockedChoices = (
    type: ChoiceType,
    selectionKey: string,
    selectedName: string,
    parentDepth: number,
  ): ChoiceNode[] => {
    if (parentDepth >= MAX_UNLOCK_DEPTH) return [];

    const selectedItem = choiceConfig[type].items.find(
      (item) => item.name === selectedName,
    );
    if (!selectedItem) return [];

    const choices: UnlockedChoice[] = [];

    const parentLevelMatch = selectionKey.match(/:(\d+)(?:$|:)/);
    const parentLevel = parentLevelMatch ? Number(parentLevelMatch[1]) : level;

    // Handle background's auto-granted general feat
    if (type === "background" && selectedItem.generalFeat) {
      choices.push({
        type: "generalFeat",
        title: choiceConfig.generalFeat.title,
        level: 1,
        selectionKey: `${selectionKey}:unlocked:0`,
        fixedValue: selectedItem.generalFeat.name,
      });
    }
    // Use parseUnlocks for everything else
    else if (selectedItem.unlockedFeats) {
      selectedItem.unlockedFeats.forEach((unlock, index) => {
        const choiceType = unlock.type as ChoiceType;

        const resolvedLevel = unlock.level === "X" ? parentLevel : unlock.level;

        choices.push({
          type: choiceType,
          title: choiceConfig[choiceType].title,
          level: resolvedLevel,
          selectionKey: `${selectionKey}:unlocked:${index}`,
          fixedValue: unlock.preset,
        });
      });
    }

    return choices.map((choice) => {
      const childSelectedName =
        character.selections[choice.selectionKey] ?? choice.fixedValue;

      return {
        ...choice,
        children: childSelectedName
          ? getUnlockedChoices(
              choice.type,
              choice.selectionKey,
              childSelectedName,
              parentDepth + 1,
            )
          : [],
      };
    });
  };

  const getActionUnlockedChoices = (action: string) => {
    const type = actionTypes[action];
    if (!type || type === "baseStats" || type === "statIncrease") return [];

    const selectionKey = getSelectionKey(type);
    const selectedName = character.selections[selectionKey];
    return selectedName
      ? getUnlockedChoices(type, selectionKey, selectedName, 0)
      : [];
  };

  const renderUnlockedChoice = (choice: ChoiceNode, depth: number) => {
    const selectedName =
      character.selections[choice.selectionKey] ?? choice.fixedValue;
    const selectedChoice =
      character.selections[`${choice.selectionKey}:choice`];
    const label = selectedName
      ? `${selectedName}${selectedChoice ? ` - ${selectedChoice}` : ""}`
      : choice.title;

    return (
      <div key={choice.selectionKey} className="space-y-1">
        <OpenModalButton
          label={label}
          itemChosen={Boolean(selectedName)}
          onClick={
            choice.fixedValue
              ? undefined
              : () =>
                  openChoiceModal(
                    choice.type,
                    choice.title,
                    choice.selectionKey,
                    choice.level,
                  )
          }
          onContextMenu={
            choice.fixedValue
              ? undefined
              : (event) =>
                  handleContextMenu(event, choice.selectionKey, choice.type)
          }
          fixedChoice={choice.fixedValue != undefined}
          tooltipContent={
            selectedName
              ? (() => {
                  const item = getChoiceItem(choice.type, selectedName);
                  return item ? (
                    <ChoiceTooltip
                      item={item}
                      selectedChoice={selectedChoice}
                    />
                  ) : undefined;
                })()
              : undefined
          }
        />
        {choice.children.length > 0 && (
          <div
            className="ml-6 pl-2 border-l-2 border-teal-700 space-y-1"
            data-unlock-depth={depth + 1}
          >
            {choice.children.map((child) =>
              renderUnlockedChoice(child, depth + 1),
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-blue-200 rounded-lg p-2 mb-3 shadow-sm border border-blue-300">
      <h3 className="text-xl font-bold text-gray-800 -mt-1.5 mb-1 text-center">
        Level {level}
      </h3>
      <div className="space-y-2">
        {actions.map((action, index) => {
          const unlockedChoices = getActionUnlockedChoices(action);

          return (
            <div key={index} className="flex flex-col gap-1">
              <OpenModalButton
                label={getSelectedActionLabel(action)}
                onClick={() => openActionModal(action)}
                itemChosen={hasChosenItem(action)}
                onContextMenu={(event) => {
                  const type = actionTypes[action];
                  if (type === "statIncrease") {
                    event.preventDefault();
                    clearStatIncrease(`${type}:${level}`);
                  } else if (type && type !== "baseStats") {
                    handleContextMenu(event, `${type}:${level}`, type);
                  }
                }}
                tooltipContent={(() => {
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
                  if (!selectedName) return undefined;
                  const item = getChoiceItem(type, selectedName);
                  const selectedChoice =
                    character.selections[`${selectionKey}:choice`];
                  return item ? (
                    <ChoiceTooltip
                      item={item}
                      selectedChoice={selectedChoice}
                    />
                  ) : undefined;
                })()}
              />
              {unlockedChoices.length > 0 && (
                <div className="ml-6 pl-2 border-l-2 border-teal-700 space-y-1">
                  {unlockedChoices.map((choice) =>
                    renderUnlockedChoice(choice, 1),
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
