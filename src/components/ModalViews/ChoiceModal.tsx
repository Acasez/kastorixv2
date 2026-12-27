import { useEffect, useState } from "react";
import ChoiceItemDetail from "./ChoiceItemDetail";
import SearchField from "../SearchField";
import DropDownMenu from "../DropDownMenu";
import ModalItemButton from "./ModalItemButton";
import type { UnlockableItem } from "../../utils/selectionUtils";
import type { ChoiceItem } from "./ChoiceItem";
import type { ProficiencyTierName } from "../../constants/Proficiency";
import { PROFICIENCY_LEVELS } from "../../constants/Proficiency";
import { STRING_TO_STATKEY, type StatKey } from "../../types/StatKey";
import type { Character } from "../../stores/useCharacterStore";
import {
  getAffectedProficiencyTargets,
  getProficiencyIncreaseTargets,
  getProficiencyTierIndex,
} from "../../utils/proficiencyIncreases";
import { getEffectiveProficiencyTier } from "../../utils/featProficiencies";

const filterCache: Record<string, Record<string, string>> = {};

interface ChoiceModalProps {
  items: ChoiceItem[];
  ownedPrerequisiteNames?: string[];
  skillNames?: string[];
  skillProficiencies?: Record<string, ProficiencyTierName>;
  loreSkills?: string[];
  baseStats: Record<StatKey, number>;
  weaponProficiencies?: Record<string, ProficiencyTierName>;
  filterStorageKey?: string;
  confirmLabel: string;
  initialValue: string | null;
  initialChoice?: string | null;
  maxLevel: number;
  disabledNames?: string[];
  filterFields?: { label: string; value: string }[];
  character?: Character;
  selectionKey?: string;
  onConfirm: (
    value: UnlockableItem,
    choice?: string,
    profIncreaseChoices?: string[],
  ) => void;
}

function getFilterValues(value: unknown): string[] {
  if (typeof value === "string") {
    return value
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
  }

  if (!Array.isArray(value)) {
    return value === undefined || value === null ? [] : [String(value)];
  }

  return value.flatMap((entry) => {
    if (typeof entry === "string") {
      return entry
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean);
    }
    if (!entry || typeof entry !== "object") return [];

    const namedEntry = entry as {
      name?: unknown;
      parameter?: unknown;
      label?: unknown;
      value?: unknown;
    };
    const label = namedEntry.name ?? namedEntry.label ?? namedEntry.value;
    if (label === undefined || label === null) return [];
    const parameter = namedEntry.parameter;
    return [
      parameter === undefined || parameter === null || parameter === ""
        ? String(label)
        : `${String(label)} (${String(parameter)})`,
    ];
  });
}

export default function ChoiceModal({
  items,
  ownedPrerequisiteNames = [],
  skillNames = [],
  skillProficiencies = {},
  loreSkills = [],
  baseStats,
  weaponProficiencies,
  filterStorageKey,
  confirmLabel,
  initialValue,
  initialChoice = null,
  maxLevel,
  disabledNames = [],
  filterFields = [],
  character,
  selectionKey,
  onConfirm,
}: ChoiceModalProps) {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>(
    () => (filterStorageKey && filterCache[filterStorageKey]) || {},
  );
  useEffect(() => {
    if (filterStorageKey) {
      filterCache[filterStorageKey] = filters;
    }
  }, [filterStorageKey, filters]);
  const effectiveMaxLevel = Math.max(1, maxLevel);
  const disabledNameSet = new Set(disabledNames);
  const ownedPrerequisiteNameSet = new Set(ownedPrerequisiteNames);
  const knownSkillNameSet = new Set(
    [...skillNames, ...Object.keys(skillProficiencies), ...loreSkills].map(
      (name) => name.toLowerCase(),
    ),
  );
  const skillProficiencyByName = new Map(
    Object.entries(skillProficiencies).map(([name, tier]) => [
      name.toLowerCase(),
      tier,
    ]),
  );
  const loreSkillNameSet = new Set(
    loreSkills.map((name) => name.toLowerCase()),
  );
  const isWithinLevel = (item: ChoiceItem) =>
    item.level === undefined || Number(item.level) <= effectiveMaxLevel;
  type Prerequisite =
    | { type: "feat"; name: string }
    | { type: "skill"; name: string; tier: ProficiencyTierName }
    | {
        type: "stat";
        stat: StatKey;
        value: number;
        relation: "higher" | "less";
      };

  const getPrerequisiteGroups = (item: ChoiceItem): Prerequisite[][] => {
    if (!item.prerequisites || item.name === initialValue) return [];

    const groups = item.prerequisites
      .replace(
        /\b(PHY|DEX|INT|WIL)\s+(-?\d+)\s+or\s+(?=(?:higher|less)\b)/gi,
        "$1 $2 __STAT_OR__ ",
      )
      .split(/\s+or\s+/i)
      .map((group) => group.replace(/\s+__STAT_OR__\s+/g, " or "));

    return groups
      .map((group) => {
        const requirements: Prerequisite[] = [
          ...[...group.matchAll(/\[([^\]]+)\]/g)].map((match) => ({
            type: "feat" as const,
            name: match[1].trim(),
          })),
        ];
        const statRequirements =
          /\b(PHY|DEX|INT|WIL)\s+(-?\d+)\s+or\s+(higher|less)\b/gi;

        for (const match of group.matchAll(statRequirements)) {
          const relation =
            match[3].toLowerCase() === "higher" ? "higher" : "less";
          requirements.push({
            type: "stat",
            stat: STRING_TO_STATKEY[match[1].toUpperCase()],
            value: Number(match[2]),
            relation,
          });
        }

        const skillRequirements =
          /\b(Untrained|Trained|Expert|Master|Legendary)\s+in\s+([^,[\]]+)/gi;

        for (const match of group.matchAll(skillRequirements)) {
          const name = match[2].trim();
          if (
            knownSkillNameSet.has(name.toLowerCase()) ||
            / lore$/i.test(name)
          ) {
            requirements.push({
              type: "skill",
              name,
              tier: match[1] as ProficiencyTierName,
            });
          }
        }

        return requirements;
      })
      .filter((group) => group.length > 0);
  };
  const isPrerequisiteMet = (requirement: Prerequisite) => {
    if (requirement.type === "feat") {
      return ownedPrerequisiteNameSet.has(requirement.name);
    }

    if (requirement.type === "stat") {
      return requirement.relation === "higher"
        ? baseStats[requirement.stat] >= requirement.value
        : baseStats[requirement.stat] <= requirement.value;
    }

    const skillName = requirement.name.toLowerCase();
    const currentTier =
      skillProficiencyByName.get(skillName) ??
      (loreSkillNameSet.has(skillName) ? "Trained" : "Untrained");
    const requiredTierIndex = PROFICIENCY_LEVELS.findIndex(
      ({ fullName }) => fullName === requirement.tier,
    );
    const currentTierIndex = PROFICIENCY_LEVELS.findIndex(
      ({ fullName }) => fullName === currentTier,
    );
    return currentTierIndex >= requiredTierIndex;
  };
  const getPrerequisiteReason = (item: ChoiceItem) => {
    const groups = getPrerequisiteGroups(item);
    const missingGroups = groups.filter(
      (group) => !group.every(isPrerequisiteMet),
    );
    if (missingGroups.length === 0) return undefined;

    const formatRequirement = (requirement: Prerequisite) =>
      requirement.type === "feat"
        ? requirement.name
        : requirement.type === "skill"
          ? `${requirement.tier} in ${requirement.name}`
          : `${requirement.stat} ${requirement.value} or ${requirement.relation}`;
    const missingRequirements =
      groups.length > 1
        ? groups.map((group) => group.map(formatRequirement).join(", "))
        : missingGroups[0]
            .filter((requirement) => !isPrerequisiteMet(requirement))
            .map(formatRequirement);
    return `Requires ${missingRequirements.join(" or ")}`;
  };
  const getDisabledReason = (item: ChoiceItem) => {
    if (!isWithinLevel(item)) {
      return `Level too low (requires level ${item.level})`;
    }

    const prerequisiteReason = getPrerequisiteReason(item);
    if (prerequisiteReason) return prerequisiteReason;

    if (disabledNameSet.has(item.name) && item.name !== initialValue) {
      return "Already chosen";
    }

    return undefined;
  };
  const isDisabled = (item: ChoiceItem) => {
    return getDisabledReason(item) !== undefined;
  };
  const firstSelectableItem = items.find((item) => !isDisabled(item));
  const [selectedName, setSelectedName] = useState(
    () => initialValue ?? firstSelectableItem?.name ?? items[0]?.name ?? "",
  );
  const [selectedChoiceName, setSelectedChoiceName] = useState(
    () => (initialValue ? initialChoice : null) ?? "",
  );
  const [profIncreaseSelections, setProfIncreaseSelections] = useState<
    Record<string, string[]>
  >(() => {
    if (!initialValue || !selectionKey) return {};
    const initialItem = items.find((item) => item.name === initialValue);
    if (!initialItem?.profIncrease?.length) return {};
    return {
      [initialValue]: initialItem.profIncrease.map(
        (_, index) =>
          character?.selections[`${selectionKey}:profIncrease:${index}`] ?? "",
      ),
    };
  });

  const filteredItems = items.filter((item) => {
    const matchesName = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilters = filterFields.every(({ value }) => {
      const selectedFilter = filters[value] ?? "";
      if (!selectedFilter) return true;
      const itemValue: unknown = item[value as keyof ChoiceItem];
      return getFilterValues(itemValue)
        .map((part) => part.toLowerCase())
        .includes(selectedFilter.toLowerCase());
    });
    return matchesName && matchesFilters;
  });
  const selectedItem = items.find((item) => item.name === selectedName);
  const selectedChoice = selectedItem?.choiceOptions?.find(
    (choice) => choice.name === selectedChoiceName,
  );
  const storedProfIncreaseSelections =
    profIncreaseSelections[selectedName] ?? [];
  const selectedProfIncreaseSelections =
    selectedItem?.profIncrease?.map((increase, index) =>
      increase.targets.includes("Aspect") && selectedItem.choiceOptions?.length
        ? selectedChoiceName || storedProfIncreaseSelections[index] || ""
        : storedProfIncreaseSelections[index] ?? "",
    ) ?? storedProfIncreaseSelections;
  const proficiencyOptions =
    character && selectedItem?.profIncrease?.map((increase, index) => {
      if (
        increase.appliesToAll ||
        (increase.targets.includes("Aspect") &&
          selectedItem.choiceOptions?.length)
      ) {
        return [];
      }

      const pendingIncreases = (selectedItem.profIncrease ?? []).flatMap(
        (otherIncrease, otherIndex) => {
          const target = selectedProfIncreaseSelections[otherIndex];
          if (otherIndex === index) return [];
          if (otherIncrease.appliesToAll) {
            return getProficiencyIncreaseTargets(
              otherIncrease,
              loreSkills,
              character,
            ).map((increaseTarget) => ({
              increase: otherIncrease,
              target: increaseTarget,
            }));
          }
          return target ? [{ increase: otherIncrease, target }] : [];
        },
      );
      const selectedTarget = selectedProfIncreaseSelections[index];
      const selectedByOtherSlot = new Set(
        selectedProfIncreaseSelections.filter(
          (_, otherIndex) => otherIndex !== index,
        ),
      );

      return getProficiencyIncreaseTargets(
        increase,
        loreSkills,
        character,
      ).map((target) => {
        const affectedTargets = getAffectedProficiencyTargets(
          increase,
          target,
        );
        const affectedTiers = affectedTargets.map((affectedTarget) =>
          getEffectiveProficiencyTier(
            character,
            increase.category,
            affectedTarget,
            selectionKey,
            pendingIncreases,
          ),
        );
        const tier = affectedTiers[0] ?? "Trained";
        const atMaximum =
          affectedTiers.length === 0 ||
          affectedTiers.every(
            (affectedTier) =>
              getProficiencyTierIndex(affectedTier) >=
              getProficiencyTierIndex(increase.max),
          );
        const duplicate = selectedByOtherSlot.has(target);

        return {
          target,
          disabled: duplicate || (target !== selectedTarget && atMaximum),
          reason: duplicate
            ? "Already selected for this feat"
            : atMaximum
              ? increase.targets.includes("Aspect")
                ? `All spells of this aspect are already ${increase.max} or higher`
                : `Already ${tier}; maximum is ${increase.max}`
              : undefined,
        };
      });
    });

  const setProfIncreaseTarget = (index: number, target: string) => {
    setProfIncreaseSelections((current) => {
      const updated = [...(current[selectedName] ?? [])];
      updated[index] = target;
      return { ...current, [selectedName]: updated };
    });
  };
  useEffect(() => {
    if (!selectedItem?.profIncrease?.length || !proficiencyOptions) return;

    const index = selectedItem.profIncrease.findIndex(
      (increase, slotIndex) => {
        if (increase.appliesToAll) return false;
        const availableOptions =
          proficiencyOptions[slotIndex]?.filter(
            (option) => !option.disabled,
          ) ?? [];
        return (
          availableOptions.length === 1 &&
          !availableOptions.some(
            (option) =>
              option.target === selectedProfIncreaseSelections[slotIndex],
          )
        );
      },
    );

    if (index >= 0) {
      const onlyOption = proficiencyOptions[index]?.find(
        (option) => !option.disabled,
      );
      if (onlyOption) setProfIncreaseTarget(index, onlyOption.target);
    }
  }, [
    proficiencyOptions,
    setProfIncreaseTarget,
    selectedItem,
    selectedProfIncreaseSelections,
    selectedName,
  ]);
  const selectableIncreaseIndices =
    selectedItem?.profIncrease?.flatMap((increase, index) =>
      increase.appliesToAll ||
      (increase.targets.includes("Aspect") && selectedItem.choiceOptions?.length)
        ? []
        : [index],
    ) ?? [];
  const hasValidProfIncreaseSelections = selectableIncreaseIndices.every(
    (index) => {
      const target = selectedProfIncreaseSelections[index];
      return Boolean(
        target &&
          proficiencyOptions?.[index]?.some(
            (option) => option.target === target && !option.disabled,
          ),
      );
    },
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-w-0 flex-row gap-2">
        <SearchField search={search} setSearch={setSearch} />
        {filterFields.length > 0 && (
          <div className="flex shrink-0 flex-nowrap gap-1">
            {filterFields.map((field) => (
              <DropDownMenu
                key={field.label}
                field={field}
                filters={filters}
                setFilters={setFilters}
                items={items}
                getFilterValues={getFilterValues}
              />
            ))}
          </div>
        )}
      </div>
      {/* Key change: Wrap content area with constrained height */}
      <div className="flex flex-row gap-3 h-155">
        {/* List panel - scrollable */}
        <div className="flex flex-col w-56 gap-1 overflow-y-auto pr-1">
          {filteredItems.map((item) => (
            <ModalItemButton
              key={item.name + " ModalItem"}
              item={item}
              disabledReason={getDisabledReason(item)}
              weaponProficiencies={weaponProficiencies}
              isDisabled={isDisabled}
              selectedName={selectedName}
              setSelectedName={setSelectedName}
              setSelectedChoiceName={setSelectedChoiceName}
              initialValue={initialValue}
              initialChoice={initialChoice}
            />
          ))}
          {filteredItems.length === 0 && (
            <p className="text-gray-600">No matching choices.</p>
          )}
        </div>
        <ChoiceItemDetail
          selectedItem={selectedItem}
          selectedChoiceName={selectedChoiceName}
          setSelectedChoiceName={setSelectedChoiceName}
          selectedChoice={selectedChoice}
          selectedProfIncreaseSelections={selectedProfIncreaseSelections}
          proficiencyOptions={proficiencyOptions}
          setProfIncreaseTarget={setProfIncreaseTarget}
          isDisabled={isDisabled}
          hasValidProfIncreaseSelections={hasValidProfIncreaseSelections}
          onConfirm={onConfirm}
          confirmLabel={confirmLabel}
        />
      </div>
    </div>
  );
}
