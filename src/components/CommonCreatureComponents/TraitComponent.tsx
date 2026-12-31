import type { Trait } from "../../types/Trait";
import Tooltip from "../Tooltip";

type TraitComponentProps = {
  trait: Trait;
  className?: string;
  compact?: boolean;
};

export default function TraitComponent({
  trait,
  className,
  compact = false,
}: TraitComponentProps) {
  const effectWithParameter = trait.parameter
    ? trait.effect.replace(/X/g, trait.parameter)
    : trait.effect;

  const content = [trait.flavor, effectWithParameter]
    .map((text) => text.trim())
    .filter(Boolean)
    .join("\n");
  const traitLabel = trait.parameter
    ? `${trait.name} (${trait.parameter})`
    : trait.name;
  const badge = (
    <span
      className={`rounded border border-sky-700 bg-sky-950/60 ${
        compact ? "px-1 py-0 text-[11px]" : "px-1.5 py-0.5 text-xs"
      } text-sky-100 ${className}`}
    >
      {traitLabel}
    </span>
  );

  if (!content) return badge;

  return (
    <Tooltip
      key={trait.name}
      content={content}
      align="left"
      contentClassName="whitespace-pre-line"
    >
      {badge}
    </Tooltip>
  );
}
