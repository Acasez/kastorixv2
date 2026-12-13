import type { Gadget } from "../../types/Gadgets";
import TooltipCard from "./TooltipCard";

interface GadgetComponentProps {
  gadget: Gadget;
  onReplaceGadget: (gadgetName: string) => void;
  onRemoveGadget: (gadgetName: string) => void;
  upgradeSelected?: boolean;
  canSelectUpgrade?: boolean;
  onToggleUpgrade?: (gadgetName: string) => void;
}

export default function GadgetComponent({
  gadget,
  onReplaceGadget,
  onRemoveGadget,
  upgradeSelected = false,
  canSelectUpgrade = false,
  onToggleUpgrade,
}: GadgetComponentProps) {
  const upgradeContent = (
    <>
      <span className="text-sm text-gray-300">
        Upgrade Level{" "}
        <strong className="text-white">{gadget.upgradeLevel}</strong>
      </span>
      <p className="whitespace-pre-line text-sm text-gray-300">
        {gadget.upgrade}
      </p>
    </>
  );

  return (
    <div className="flex w-full items-stretch">
      <div className="min-w-0 flex-1">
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
          onActivate={() => onReplaceGadget(gadget.name)}
          onRemove={() => onRemoveGadget(gadget.name)}
          ariaLabel={`${gadget.name}. Click to replace or right-click to remove.`}
          className={`flex w-full cursor-pointer flex-row gap-5 border border-gray-500 bg-gray-800 px-3 py-2 text-left shadow-sm transition-colors hover:border-gray-300 ${
            gadget.upgrade ? "rounded-l-lg" : "rounded-lg"
          }`}
        >
          <div className="flex flex-col gap-1">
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
          </div>
        </TooltipCard>
      </div>
      {gadget.upgrade &&
        (onToggleUpgrade ? (
          <button
            type="button"
            aria-label={`${
              upgradeSelected ? "Deselect" : "Select"
            } ${gadget.name} upgrade, requires level ${gadget.upgradeLevel}`}
            aria-pressed={upgradeSelected}
            disabled={!canSelectUpgrade && !upgradeSelected}
            onClick={() => onToggleUpgrade(gadget.name)}
            className={`flex w-64 max-w-100 shrink-0 flex-col gap-1 rounded-r-lg border border-l-0 px-3 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              upgradeSelected
                ? "border-aquamarine hover:bg-emerald-900"
                : "border-gray-500 bg-gray-800 hover:border-gray-300"
            }`}
          >
            {upgradeContent}
          </button>
        ) : (
          <div className="flex w-64 max-w-100 shrink-0 flex-col gap-1 rounded-r-lg border border-l-0 border-gray-500 bg-gray-800 px-3 py-2 text-left">
            {upgradeContent}
          </div>
        ))}
    </div>
  );
}
