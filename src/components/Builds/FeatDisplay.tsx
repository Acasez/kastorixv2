import type { Advantage, ArcaneFeat, GeneralFeat } from "../../types/Feats";
import { getChoiceItem } from "../ModalViews/choiceData";
import ChoiceTooltip from "../ModalViews/ChoiceTooltip";
import Tooltip from "../Tooltip";

interface FeatDisplayProps {
  feat: Advantage | ArcaneFeat | GeneralFeat;
  type: "advantage" | "arcaneFeat" | "generalFeat";
}

export function FeatDisplay({ feat, type }: FeatDisplayProps) {
  const item = getChoiceItem(type, feat.name);

  return (
    <div>
      <Tooltip
        content={item ? <ChoiceTooltip item={item} /> : feat.name}
      >
        {" "}
        <li
          key={feat.name}
          className="rounded-full border border-gray-600 bg-gray-900/70 px-2.5 py-1 text-sm text-gray-100"
        >
          {feat.name}
        </li>
      </Tooltip>
    </div>
  );
}
