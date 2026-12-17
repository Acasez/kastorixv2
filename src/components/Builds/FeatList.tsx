import type { Advantage, ArcaneFeat, GeneralFeat } from "../../types/Feats";

interface FeatListProps {
  label: string;
  value: Advantage[] | ArcaneFeat[] | GeneralFeat[];
}

export function FeatList({ label, value }: FeatListProps) {
  return (
    <div>
      <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-orange-300">
        {label}
      </h3>
      <ul className="flex flex-wrap gap-1.5">
        {value.map((option) => (
          <li
            key={option.name}
            className="rounded-full border border-gray-600 bg-gray-900/70 px-2.5 py-1 text-sm text-gray-100"
          >
            {option.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
