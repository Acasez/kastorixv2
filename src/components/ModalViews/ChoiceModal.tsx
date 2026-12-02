import { useEffect, useState } from "react";
import ChoiceItemDetail from "./ChoiceItemDetail";
import SearchField from "../SearchField";
import DropDownMenu from "../DropDownMenu";
import ModalItemButton from "./ModalItemButton";
import type { UnlockableItem } from "../../utils/selectionUtils";
import type { ChoiceItem } from "./ChoiceItem";
import type { ProficiencyTierName } from "../../constants/Proficiency";

const filterCache: Record<string, Record<string, string>> = {};

interface ChoiceModalProps {
  items: ChoiceItem[];
  ownedPrerequisiteNames?: string[];
  weaponProficiencies?: Record<string, ProficiencyTierName>;
  filterStorageKey?: string;
  confirmLabel: string;
  initialValue: string | null;
  initialChoice?: string | null;
  maxLevel: number;
  disabledNames?: string[];
  filterFields?: { label: string; value: string }[];
  onConfirm: (value: UnlockableItem, choice?: string) => void;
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
  weaponProficiencies,
  filterStorageKey,
  confirmLabel,
  initialValue,
  initialChoice = null,
  maxLevel,
  disabledNames = [],
  filterFields = [],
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
  const isWithinLevel = (item: ChoiceItem) =>
    item.level === undefined || Number(item.level) <= effectiveMaxLevel;
  const getMissingPrerequisites = (item: ChoiceItem) => {
    if (!item.prerequisites || item.name === initialValue) return [];

    const groups = item.prerequisites
      .split(/\s+or\s+/i)
      .map((group) =>
        [...group.matchAll(/\[([^\]]+)\]/g)].map((match) => match[1].trim()),
      )
      .filter((group) => group.length > 0);

    if (
      groups.length === 0 ||
      groups.some((group) =>
        group.every((name) => ownedPrerequisiteNameSet.has(name)),
      )
    ) {
      return [];
    }

    if (groups.length > 1) {
      return groups.flat();
    }

    return groups[0].filter(
      (name) => !ownedPrerequisiteNameSet.has(name),
    );
  };
  const getDisabledReason = (item: ChoiceItem) => {
    if (!isWithinLevel(item)) {
      return `Level too low (requires level ${item.level})`;
    }

    const missingPrerequisites = getMissingPrerequisites(item);
    if (missingPrerequisites.length > 0) {
      const requirement =
        item.prerequisites?.match(/\s+or\s+/i)
          ? missingPrerequisites.join(" or ")
          : missingPrerequisites.join(", ");
      return `Requires ${requirement}`;
    }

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
          isDisabled={isDisabled}
          onConfirm={onConfirm}
          confirmLabel={confirmLabel}
        />
      </div>
    </div>
  );
}
