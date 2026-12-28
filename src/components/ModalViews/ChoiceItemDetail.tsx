import type { SetStateAction } from "react";
import ActionBox from "../Actions/ActionBox";
import ActionCostDisplay from "../Actions/ActionCostDisplay";
import type { ChoiceItem } from "./ChoiceItem";
import ActionIcon from "../Actions/ActionIcon";
import type { UnlockableItem } from "../../utils/selectionUtils";
import TraitComponent from "../CommonCreatureComponents/TraitComponent";
import type { ProficiencyIncrease } from "../../types/Proficiency";

type ProficiencyOption = {
  target: string;
  disabled: boolean;
  reason?: string;
};

interface ChoiceItemDetailProps {
  selectedItem: ChoiceItem | undefined;
  selectedChoiceName: string;
  setSelectedChoiceName: (value: SetStateAction<string>) => void;
  selectedChoice: ChoiceItem | undefined;
  selectedProfIncreaseSelections: string[];
  proficiencyOptions: ProficiencyOption[][] | undefined;
  setProfIncreaseTarget: (index: number, target: string) => void;
  isDisabled: (item: ChoiceItem) => boolean;
  hasValidProfIncreaseSelections: boolean;
  onConfirm: (
    value: UnlockableItem,
    choice?: string,
    profIncreaseChoices?: string[],
  ) => void;
  confirmLabel: string;
}

export default function ChoiceItemDetail({
  selectedItem,
  selectedChoiceName,
  setSelectedChoiceName,
  selectedChoice,
  selectedProfIncreaseSelections,
  proficiencyOptions,
  setProfIncreaseTarget,
  isDisabled,
  hasValidProfIncreaseSelections,
  onConfirm,
  confirmLabel,
}: ChoiceItemDetailProps) {
  const actions = selectedItem?.unlockedActions ?? [];
  const techniques = selectedItem?.techniques ?? [];
  const hasActionsDetail = selectedItem?.details?.some(
    (detail) => detail.label === "Actions",
  );
  return (
    <>
      <div className="border-amber-200 border-2 p-3 flex-1 overflow-hidden text-text-black bg-gray-50">
        {selectedItem ? (
          <div className="flex flex-col h-full">
            <div className="flex items-center gap-2">
              <h3 className="text-2xl underline">{selectedItem.name}</h3>
              {!hasActionsDetail &&
                selectedItem.actionIcons?.map((icon, index) => (
                  <ActionIcon
                    icon={icon}
                    key={`${selectedItem.name}-detail-action-${index}`}
                  />
                ))}
            </div>
            <div className="mt-3 flex-1 overflow-y-auto">
              {selectedItem.details ? (
                selectedItem.details.map((detail) => {
                  const [firstLine, ...remainingLines] =
                    detail.valueKey.split("\n");

                  if (detail.label === "Actions") {
                    return (
                      <p key={detail.label} className="whitespace-pre-line">
                        <span className="font-bold">{detail.label}:</span>{" "}
                        <ActionCostDisplay
                          cost={detail.valueKey}
                          traits={selectedItem.traits}
                        />
                      </p>
                    );
                  }

                  return (
                    <p key={detail.label} className="whitespace-pre-line">
                      {detail.flavor ? (
                        <>
                          <i>{detail.valueKey}</i>
                        </>
                      ) : (
                        <>
                          <span className="font-bold">{detail.label}:</span>{" "}
                          {detail.italicFirstLine ? (
                            <>
                              <span className="italic">{firstLine}</span>
                              {remainingLines.length > 0 &&
                                `\n${remainingLines.join("\n")}`}
                            </>
                          ) : (
                            detail.valueKey
                          )}
                        </>
                      )}
                    </p>
                  );
                })
              ) : (
                <p className="whitespace-pre-line">
                  {selectedItem.description ??
                    selectedItem.effect ??
                    "No description available."}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-1">
                {(selectedItem.traits ?? []).map((trait) => (
                  <TraitComponent
                    trait={trait}
                    key={trait.name}
                    className="flex-1 text-center"
                  />
                ))}
              </div>
              {actions.map((action) => (
                <ActionBox key={action.name} action={action} />
              ))}
              {techniques.map((technique) => (
                <ActionBox key={technique.name} action={technique} />
              ))}
              {selectedItem.choiceOptions && (
                <div className="mt-4">
                  <p className="font-bold">
                    {selectedItem.choice?.startsWith("Aspects -")
                      ? "Choose an aspect"
                      : `Choose ${selectedItem.choice?.replace(/\s*-\s*Choice$/i, "")}`}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedItem.choiceOptions.map((choice) => (
                      <button
                        type="button"
                        key={choice.name}
                        className={`border-2 px-2 py-1 text-text-black ${
                          selectedChoiceName === choice.name
                            ? "border-teal-700 bg-teal-100"
                            : "border-gray-300 bg-white"
                        }`}
                        onClick={() => setSelectedChoiceName(choice.name)}
                      >
                        {choice.name}
                      </button>
                    ))}
                  </div>
                  {selectedChoice?.description && (
                    <p className="mt-2 whitespace-pre-line">
                      {selectedChoice.description}
                    </p>
                  )}
                </div>
              )}
              {selectedItem.profIncrease?.map(
                (increase: ProficiencyIncrease, index) => {
                  if (
                    increase.targets.includes("Aspect") &&
                    selectedItem.choiceOptions?.length
                  ) {
                    return null;
                  }
                  const availableOptions =
                    proficiencyOptions?.[index]?.filter(
                      (option) => !option.disabled,
                    ) ?? [];
                  const selectedTarget = selectedProfIncreaseSelections[index];
                  const isAutomaticallySelected =
                    availableOptions.length === 1 &&
                    availableOptions[0]?.target === selectedTarget;

                  return increase.appliesToAll ? (
                    <p
                      key={`${selectedItem.name}-prof-increase-${index}`}
                      className="mt-3"
                    >
                      <strong>Proficiency:</strong>{" "}
                      {increase.minimum
                        ? `Sets ${getProficiencyIncreaseScope(increase)} to at least ${increase.max}`
                        : `Increases proficiency in ${getProficiencyIncreaseScope(increase)} (max ${increase.max})`}
                    </p>
                  ) : isAutomaticallySelected ? (
                    <div
                      key={`${selectedItem.name}-prof-increase-${index}`}
                      className="mt-3"
                    >
                      <span className="font-bold">
                        Increase {increase.category} proficiency (max{" "}
                        {increase.max})
                      </span>
                      <div className="mt-1 flex items-center justify-between rounded border p-1 px-2">
                        <span className="font-semibold">{selectedTarget}</span>
                      </div>
                    </div>
                  ) : (
                    <label
                      key={`${selectedItem.name}-prof-increase-${index}`}
                      className="mt-3 flex flex-col gap-1"
                    >
                      <span className="font-bold">
                        {increase.targets.includes("Aspect")
                          ? `Choose an aspect (max ${increase.max})`
                          : `Increase ${increase.category} proficiency (max ${increase.max})`}
                      </span>
                      <select
                        value={selectedProfIncreaseSelections[index] ?? ""}
                        onChange={(event) =>
                          setProfIncreaseTarget(index, event.target.value)
                        }
                        className={`w-full rounded border border-gray-400 bg-white p-2 ${
                          selectedProfIncreaseSelections[index]
                            ? "font-semibold"
                            : ""
                        }`}
                      >
                        <span className="font-medium">
                          <option value="">Choose an option</option>
                          {proficiencyOptions?.[index]?.map((option) => (
                            <option
                              key={option.target}
                              value={option.target}
                              disabled={option.disabled}
                              title={option.reason}
                            >
                              {option.target}
                              {option.disabled && option.reason
                                ? ` (${option.reason})`
                                : ""}
                            </option>
                          ))}
                        </span>
                      </select>
                    </label>
                  );
                },
              )}
            </div>
            <button
              type="button"
              disabled={
                isDisabled(selectedItem) ||
                Boolean(
                  selectedItem.choiceOptions?.length && !selectedChoiceName,
                ) ||
                !hasValidProfIncreaseSelections
              }
              className="bg-lime-300 p-1 rounded-md mt-4 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed self-start"
              onClick={() =>
                onConfirm(
                  selectedItem,
                  selectedChoiceName || undefined,
                  selectedProfIncreaseSelections,
                )
              }
            >
              {confirmLabel}
            </button>
          </div>
        ) : (
          <p>Select a choice from the list.</p>
        )}
      </div>
    </>
  );
}

function getProficiencyIncreaseScope(increase: ProficiencyIncrease): string {
  if (increase.targets.includes("AllWeapons")) return "all weapon groups";
  if (increase.targets.includes("AllSpells")) return "all spells you know";
  if (increase.targets.includes("ElementalSpells")) {
    return "all spells without the Arcane or Void aspect";
  }
  if (increase.targets.includes("AttunedSpells")) {
    return "all spells of your attunement";
  }
  if (
    increase.targets.includes("Enhancement") ||
    increase.targets.includes("Enchantment")
  ) {
    return "all Enchantment spells you know";
  }
  return `all ${increase.targets[0]} spells you know`;
}
