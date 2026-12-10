import type { Character } from "../../stores/useCharacterStore";
import type { Gadget } from "../../types/Gadgets";
import TooltipCard from "./TooltipCard";

interface GadgetComponentProps {
  gadget: Gadget;
  character: Character;
  onReplaceGadget: (character: Character, gadgetName: string) => void;
  onRemoveGadget: (gadgetName: string) => void;
}

export default function GadgetComponent({
  gadget,
  character,
  onReplaceGadget,
  onRemoveGadget,
}: GadgetComponentProps) {
  return (
    <TooltipCard
      name={gadget.name}
      content={
        <div className="w-96 max-w-[calc(100vw-2rem)] text-center">
          <h3 className="mb-2 text-base font-normal text-yellow-300 underline">
            {gadget.name}
          </h3>
          <p>
            <strong>Type:</strong> {gadget.type}
          </p>
          <p>
            <strong>Level:</strong> {gadget.level}
          </p>
          <p className="mt-2 whitespace-pre-line">
            <strong>Effect:</strong> {gadget.effect}
          </p>
          {gadget.upgrade && (
            <p className="mt-2 whitespace-pre-line">
              <strong>Upgrade (Level {gadget.upgradeLevel}):</strong>{" "}
              {gadget.upgrade}
            </p>
          )}
        </div>
      }
      onActivate={() => onReplaceGadget(character, gadget.name)}
      onRemove={() => onRemoveGadget(gadget.name)}
      ariaLabel={`${gadget.name}. Click to replace or right-click to remove.`}
      className="flex w-full cursor-pointer flex-col gap-2 rounded-lg border border-gray-500 bg-gray-800 px-3 py-2 text-left shadow-sm transition-colors hover:border-gray-300"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-base font-semibold text-white">
          {gadget.name}
        </span>
        <span className="text-sm text-gray-300">
          Type <strong className="text-white">{gadget.type}</strong>
        </span>
        <span className="text-sm text-gray-300">
          Level <strong className="text-white">{gadget.level}</strong>
        </span>
      </div>
      <p className="whitespace-pre-line text-sm text-gray-300">
        {gadget.effect}
      </p>
    </TooltipCard>
  );
}
