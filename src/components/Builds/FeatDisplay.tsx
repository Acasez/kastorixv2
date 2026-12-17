import type { Advantage, ArcaneFeat, GeneralFeat } from "../../types/Feats";

interface FeatDisplayProps {
  feat: Advantage | ArcaneFeat | GeneralFeat;
}

export function FeatDisplay({ feat }: FeatDisplayProps) {
  return (
    <div>
      <li
        key={feat.name}
        className="rounded-full border border-gray-600 bg-gray-900/70 px-2.5 py-1 text-sm text-gray-100"
      >
        {feat.name}
      </li>
    </div>
  );
}
