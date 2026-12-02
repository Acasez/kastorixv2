import type { SetStateAction } from "react";
import type { ChoiceItem } from "./ChoiceItem";
import ActionIcon from "../Actions/ActionIcon";
import { profColors } from "../../constants/TailwindColors";
import type { ProficiencyTierName } from "../../constants/Proficiency";
import { getWeaponProficiency } from "../../utils/weaponProficiency";

interface ModalItemButtonProps {
  item: ChoiceItem;
  disabledReason?: string;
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
  disabledReason,
  weaponProficiencies,
  isDisabled,
  selectedName,
  setSelectedName,
  setSelectedChoiceName,
  initialValue,
  initialChoice,
}: ModalItemButtonProps) {
  const disabled = isDisabled(item);
  const weaponProficiency = item.weaponGroup
    ? getWeaponProficiency(item.type, item.weaponGroup, weaponProficiencies)
    : undefined;

  return (
    <button
      type="button"
      key={item.name}
      disabled={disabled}
      title={disabledReason}
      aria-label={
        disabledReason
          ? `${item.name}, unavailable: ${disabledReason}`
          : item.name
      }
      className={`text-left text-text-black border-2 px-2 py-1 ${
        disabled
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
      <span className="flex flex-col items-start gap-1">
        <span className="flex flex-wrap items-center gap-1">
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
        {disabledReason && (
          <span className="text-xs text-gray-500">{disabledReason}</span>
        )}
      </span>
    </button>
  );
}
