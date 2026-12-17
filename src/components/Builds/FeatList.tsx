import { splitList } from "../../utils/strings";

interface FeatListProps {
  label: string;
  value: string;
}

export function FeatList({ label, value }: FeatListProps) {
  const options = splitList(value);
  if (options.length === 0) return null;

  return (
    <div>
      <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-orange-300">
        {label}
      </h3>
      <ul className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <li
            key={option}
            className="rounded-full border border-gray-600 bg-gray-900/70 px-2.5 py-1 text-sm text-gray-100"
          >
            {option}
          </li>
        ))}
      </ul>
    </div>
  );
}
