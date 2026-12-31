import { useState } from "react";
import aspects from "../../data/aspects";

type CreatureAspectPickerProps = {
  value: string;
  onChange: (aspects: string) => void;
};

export default function CreatureAspectPicker({
  value,
  onChange,
}: CreatureAspectPickerProps) {
  const [query, setQuery] = useState("");
  const selectedAspects = value
    .split(",")
    .map((aspect) => aspect.trim())
    .filter(Boolean);
  const matchingAspects = aspects.filter(
    (aspect) =>
      aspect.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      !selectedAspects.some(
        (selected) => selected.toLowerCase() === aspect.name.toLowerCase(),
      ),
  );

  const addAspect = (aspectName: string) => {
    if (
      selectedAspects.some(
        (aspect) => aspect.toLowerCase() === aspectName.toLowerCase(),
      )
    ) {
      return;
    }

    onChange([...selectedAspects, aspectName].join(", "));
    setQuery("");
  };

  const removeAspect = (aspectIndex: number) => {
    onChange(
      selectedAspects.filter((_, index) => index !== aspectIndex).join(", "),
    );
  };

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold leading-5 text-stone-200">
        <span>Aspects</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search..."
          aria-label="Search creature aspects"
          className="w-full min-w-0 rounded-xs border border-[#5b554d] bg-[#242321] px-[0.55rem] py-[0.45rem] font-normal text-[#f5eee4]"
        />
      </label>

      {query.trim() && (
        <div
          aria-label="Matching creature aspects"
          className="max-h-40 overflow-y-auto rounded border border-stone-500 bg-stone-900"
        >
          {matchingAspects.map((aspect) => (
            <button
              key={aspect.name}
              type="button"
              onClick={() => addAspect(aspect.name)}
              className="block w-full px-3 py-2 text-left text-sm text-white hover:bg-stone-700"
            >
              {aspect.name}
            </button>
          ))}
          {matchingAspects.length === 0 && (
            <p className="px-3 py-2 text-sm text-gray-400">
              No matching aspects.
            </p>
          )}
        </div>
      )}

      {selectedAspects.length > 0 && (
        <div className="flex min-w-0 flex-nowrap gap-1 overflow-x-auto">
          {selectedAspects.map((aspect, index) => (
            <span
              key={`${aspect}-${index}`}
              className="inline-flex shrink-0 items-center gap-0.5 rounded border border-sky-700 bg-sky-950/60 px-1 py-0 text-[11px] text-sky-100"
            >
              {aspect}
              <button
                type="button"
                aria-label={`Remove ${aspect} aspect`}
                title={`Remove ${aspect} aspect`}
                onClick={() => removeAspect(index)}
                className="flex size-3 items-center justify-center rounded-full bg-stone-600 text-[10px] text-white hover:bg-red-700"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
