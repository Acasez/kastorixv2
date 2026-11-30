import type { SetStateAction } from "react";
import type { ChoiceItem } from "./ChoiceItem";
import ActionIcon from "../Actions/ActionIcon";
import { profColors } from "../../constants/TailwindColors";
import type { ProficiencyTierName } from "../../constants/Proficiency";

interface ModalItemButtonProps {
  item: ChoiceItem;
  weaponProficiencies?: Record<string, ProficiencyTierName>;
  isDisabled: (item: ChoiceItem) => boolean;
  selectedName: string;
  setSelectedName: (value: SetStateAction<string>) => void;
  setSelectedChoiceName: (value: SetStateAction<string>) => void;
  initialValue: string | null;
  initialChoice: string | null;
}

export default function ModalItemButton({
  item,
  weaponProficiencies,
  isDisabled,
  selectedName,
  setSelectedName,
  setSelectedChoiceName,
  initialValue,
  initialChoice,
}: ModalItemButtonProps) {
  const weaponProficiency = item.weaponGroup
    ? (weaponProficiencies?.[item.weaponGroup] ?? "Untrained")
    : undefined;

  return (
    <button
      type="button"
      key={item.name}
      disabled={isDisabled(item)}
      className={`text-left text-text-black border-2 px-2 py-1 ${
        isDisabled(item)
          ? "border-gray-300 bg-gray-200 text-gray-400 cursor-not-allowed"
          : selectedName === item.name
            ? "border-purple-500 bg-purple-100"
            : "border-amber-200 bg-bg-rules text-text-dark"
      }`}
      onClick={() => {
        setSelectedName(item.name);
        setSelectedChoiceName(
          item.name === initialValue ? (initialChoice ?? "") : "",
        );
      }}
    >
      <span className="flex items-center gap-1">
        {item.name}
        {item.actionIcons?.map((icon, index) => (
          <ActionIcon key={`${item.name}-action-${index}`} icon={icon} />
        ))}
        {item.level !== undefined && ` [${item.level}]`}
        {weaponProficiency && weaponProficiency != "Untrained" && (
          <span
            className={`rounded px-1.5 py-0.5 text-xs text-text-black ${profColors[weaponProficiency]}`}
          >
            {weaponProficiency}
          </span>
        )}
      </span>
    </button>
  );
}
