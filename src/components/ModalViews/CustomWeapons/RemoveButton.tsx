export const INPUT_CLASS =
  "h-9 rounded border border-gray-400 bg-white px-2 text-gray-900";

type RemoveButtonProps = {
  label: string;
  onClick: () => void;
  compact?: boolean;
};

export function RemoveButton({
  label,
  onClick,
  compact = false,
}: RemoveButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`flex ${
        compact ? "size-3 text-[10px]" : "size-4 text-xs"
      } items-center justify-center rounded-full bg-stone-600 text-white hover:bg-red-700`}
    >
      ×
    </button>
  );
}
