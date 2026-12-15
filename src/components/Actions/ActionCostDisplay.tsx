import { getActionIcons } from "../../utils/actionUtils";
import ActionIcon from "./ActionIcon";
import type { Trait } from "../../types/Trait";

interface ActionCostDisplayProps {
  cost: string;
  traits?: Trait[];
  timeClassName?: string;
}

export default function ActionCostDisplay({
  cost,
  traits = [],
  timeClassName = "",
}: ActionCostDisplayProps) {
  const formattedCost = cost.trim();
  const isExplorationTime =
    traits.some((trait) => trait.name.toLowerCase() === "exploration") &&
    /^\d+\s+minutes?$/i.test(formattedCost);
  const numericCost = /^\d+$/.test(formattedCost)
    ? Number(formattedCost)
    : null;
  const isLongActionCost = numericCost !== null && numericCost > 3;
  const icons = getActionIcons(isLongActionCost ? "1" : formattedCost);

  if (isExplorationTime) {
    return (
      <span className={`font-sans text-sm ${timeClassName}`.trim()}>
        {formattedCost}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center ${isLongActionCost ? "border border-bg-quartz p-0.5 rounded-lg" : ""}`}
    >
      {isLongActionCost && (
        <span className="font-sans text-sm">{numericCost}</span>
      )}
      {icons.map((icon, index) => (
        <ActionIcon icon={icon} key={`${icon}-${index}`} />
      ))}
    </span>
  );
}
