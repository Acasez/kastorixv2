import type { Advantage, ArcaneFeat, GeneralFeat } from "../../types/Feats";
import { FeatDisplay } from "./FeatDisplay";

interface FeatListProps {
  label: string;
  type: "advantage" | "arcaneFeat" | "generalFeat";
  value: Advantage[] | ArcaneFeat[] | GeneralFeat[];
}

export function FeatList({ label, type, value }: FeatListProps) {
  return (
    <div>
      <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-orange-300">
        {label}
      </h3>
      <ul className="flex flex-wrap gap-1.5">
        {value.map((option) => (
          <FeatDisplay feat={option} key={option.name} type={type} />
        ))}
      </ul>
    </div>
  );
}
