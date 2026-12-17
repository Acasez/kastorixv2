import { choiceConfig } from "../../../utils/choiceConfig";
import type {
  ChoiceNode,
  ChoiceType,
  UnlockedChoice,
} from "../../../types/LevelCards";

const MAX_UNLOCK_DEPTH = 3;

export function getUnlockedChoices(
  type: ChoiceType,
  selectionKey: string,
  selectedName: string,
  level: number,
  selections: Record<string, string>,
  parentDepth = 0,
): ChoiceNode[] {
  if (parentDepth >= MAX_UNLOCK_DEPTH) return [];

  const selectedItem = choiceConfig[type].items.find(
    (item) => item.name === selectedName,
  );
  if (!selectedItem) return [];

  const choices: UnlockedChoice[] = [];

  const parentLevelMatch = selectionKey.match(/:(\d+)(?:$|:)/);
  const parentLevel = parentLevelMatch ? Number(parentLevelMatch[1]) : level;

  if (type === "background" && selectedItem.generalFeat) {
    choices.push({
      type: "generalFeat",
      title: choiceConfig.generalFeat.title,
      level: 1,
      selectionKey: `${selectionKey}:unlocked:0`,
      fixedValue: selectedItem.generalFeat.name,
    });
  } else if (selectedItem.unlockedFeats) {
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
      selections[choice.selectionKey] ?? choice.fixedValue;

    return {
      ...choice,
      children: childSelectedName
        ? getUnlockedChoices(
            choice.type,
            choice.selectionKey,
            childSelectedName,
            level,
            selections,
            parentDepth + 1,
          )
        : [],
    };
  });
}
