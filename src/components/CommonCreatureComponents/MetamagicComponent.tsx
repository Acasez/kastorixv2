import type { Metamagic } from "../../types/Spells";
import TooltipCard from "./TooltipCard";

interface MetamagicComponentProps {
  metamagic: Metamagic;
  onReplaceMetamagic: (metamagicName: string) => void;
  onRemoveMetamagic: (metamagicName: string) => void;
}

export default function MetamagicComponent({
  metamagic,
  onReplaceMetamagic,
  onRemoveMetamagic,
}: MetamagicComponentProps) {
  return (
    <TooltipCard
      name={metamagic.name}
      content={
        <div className="w-70 max-w-[calc(100vw-2rem)] text-center">
          <h3 className="mb-2 text-base font-normal text-yellow-300 underline">
            {metamagic.name}
          </h3>
          <p>
            <strong>Traits:</strong>{" "}
            {metamagic.traits?.map((a) => a.name).join(", ")}
          </p>
          <p className="mt-2 whitespace-pre-line">
            <strong>Effect:</strong> {metamagic.effect}
          </p>
          <p className="mt-2 whitespace-pre-line">
            <strong>DC Increase:</strong> {metamagic.dc}
          </p>
          <p>
            <strong>Level:</strong> {metamagic.level}
          </p>
        </div>
      }
      onActivate={() => onReplaceMetamagic(metamagic.name)}
      onRemove={() => onRemoveMetamagic(metamagic.name)}
      className="flex items-center gap-1 border border-gray-400 rounded px-2 py-1"
    >
      <span className="">
        {metamagic.name}{" "}
        <span className="underline font-bold">{metamagic.dc}</span>
      </span>
    </TooltipCard>
  );
}
