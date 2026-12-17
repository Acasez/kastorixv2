import type { MouseEvent } from "react";
import OpenModalButton from "../OpenModalButton";
import ChoiceTooltip from "../../ModalViews/ChoiceTooltip";
import { getChoiceItem } from "../../ModalViews/choiceData";
import type { ChoiceNode, ChoiceType } from "../../../types/LevelCards";

interface UnlockedChoiceTreeProps {
  choice: ChoiceNode;
  selections: Record<string, string>;
  onOpenChoice: (
    type: ChoiceType,
    title: string,
    selectionKey: string,
    level: number,
  ) => void;
  onClearChoice: (
    event: MouseEvent<HTMLButtonElement>,
    selectionKey: string,
    type: ChoiceType,
  ) => void;
  depth?: number;
}

export default function UnlockedChoiceTree({
  choice,
  selections,
  onOpenChoice,
  onClearChoice,
  depth = 1,
}: UnlockedChoiceTreeProps) {
  const selectedName = selections[choice.selectionKey] ?? choice.fixedValue;
  const selectedChoice = selections[`${choice.selectionKey}:choice`];
  const label = selectedName
    ? `${selectedName}${selectedChoice ? ` - ${selectedChoice}` : ""}`
    : choice.title;
  const item = selectedName
    ? getChoiceItem(choice.type, selectedName)
    : undefined;

  return (
    <div className="space-y-1">
      <OpenModalButton
        label={label}
        itemChosen={Boolean(selectedName)}
        onClick={
          choice.fixedValue
            ? undefined
            : () =>
                onOpenChoice(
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
                onClearChoice(event, choice.selectionKey, choice.type)
        }
        fixedChoice={choice.fixedValue != undefined}
        tooltipContent={
          item ? (
            <ChoiceTooltip item={item} selectedChoice={selectedChoice} />
          ) : undefined
        }
      />
      {choice.children.length > 0 && (
        <div
          className="ml-6 pl-2 border-l-2 border-teal-700 space-y-1"
          data-unlock-depth={depth + 1}
        >
          {choice.children.map((child) => (
            <UnlockedChoiceTree
              key={child.selectionKey}
              choice={child}
              selections={selections}
              onOpenChoice={onOpenChoice}
              onClearChoice={onClearChoice}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
