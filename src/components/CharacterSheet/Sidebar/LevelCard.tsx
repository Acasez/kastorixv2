import OpenModalButton from "../OpenModalButton";
import ChoiceTooltip from "../../ModalViews/ChoiceTooltip";
import UnlockedChoiceTree from "./UnlockedChoiceTree";
import useLevelCard from "./useLevelCard";

interface LevelCardProps {
  level: number;
}

export default function LevelCard({ level }: LevelCardProps) {
  const {
    actions,
    selections,
    openChoiceModal,
    openActionModal,
    getSelectedActionLabel,
    hasChosenItem,
    getActionUnlockedChoices,
    handleContextMenu,
    handleActionContextMenu,
    getActionTooltip,
  } = useLevelCard(level);

  return (
    <div className="bg-blue-200 rounded-lg p-2 mb-3 shadow-sm border border-blue-300">
      <h3 className="text-xl font-bold text-gray-800 -mt-1.5 mb-1 text-center">
        Level {level}
      </h3>
      <div className="space-y-2">
        {actions.map((action, index) => {
          const unlockedChoices = getActionUnlockedChoices(action);
          const tooltip = getActionTooltip(action);

          return (
            <div key={index} className="flex flex-col gap-1">
              <OpenModalButton
                label={getSelectedActionLabel(action)}
                onClick={() => openActionModal(action)}
                itemChosen={hasChosenItem(action)}
                onContextMenu={(event) =>
                  handleActionContextMenu(event, action)
                }
                tooltipContent={
                  tooltip ? (
                    <ChoiceTooltip
                      item={tooltip.item}
                      selectedChoice={tooltip.selectedChoice}
                    />
                  ) : undefined
                }
              />
              {unlockedChoices.length > 0 && (
                <div className="ml-6 pl-2 border-l-2 border-teal-700 space-y-1">
                  {unlockedChoices.map((choice) => (
                    <UnlockedChoiceTree
                      key={choice.selectionKey}
                      choice={choice}
                      selections={selections}
                      onOpenChoice={openChoiceModal}
                      onClearChoice={handleContextMenu}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
