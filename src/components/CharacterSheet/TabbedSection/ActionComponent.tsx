import type { Action } from "../../../types/Action";
import { getActionIcons } from "../../../utils/actionUtils";
import ActionIcon from "../../Actions/ActionIcon";
import TraitComponent from "../../CommonCreatureComponents/TraitComponent";

interface ActionRowProps {
  action: Action;
  isExpanded: boolean;
  onToggle: (name: string) => void;
}

export default function ActionRow({
  action,
  isExpanded,
  onToggle,
}: ActionRowProps) {
  const actionIcons = getActionIcons(action.actions);

  return (
    <article>
      <button
        type="button"
        onClick={() => onToggle(action.name)}
        aria-expanded={isExpanded}
        className="flex w-full items-center gap-3 px-2 py-3 text-left hover:bg-[#293340]"
      >
        <span className="flex min-w-20 items-center gap-1">
          {actionIcons.map((icon, index) => (
            <ActionIcon icon={icon} key={`${action.name}-${index}`} />
          ))}
        </span>
        <span className="flex-1 font-semibold">{action.name}</span>
        <span className="text-sm text-text-light">{action.actions}</span>
        <span aria-hidden="true" className="text-text-light">
          {isExpanded ? "-" : "+"}
        </span>
      </button>

      {isExpanded && (
        <div className="border-t border-[#343d49] bg-[#242b34] px-5 py-4 text-sm leading-6 text-text-light">
          <div className="flex flex-row gap-5">
            {action.manaCost && action.manaCost > 0 && (
              <p>
                <span className="font-bold">Mana cost</span>: {action.manaCost}
              </p>
            )}
            {action.focusCost && action.focusCost > 0 && (
              <p>
                <span className="font-bold">Focus point cost</span>:{" "}
                {action.focusCost}
              </p>
            )}
          </div>
          {action.trigger && (
            <p>
              <strong className="font-bold">Trigger:</strong> {action.trigger}
            </p>
          )}
          {action.requirement && (
            <p>
              <strong className="font-bold">Requirement:</strong>{" "}
              {action.requirement}
            </p>
          )}
          <div className="mt-2 whitespace-pre-line">{action.description}</div>
          {action.traits && (
            <div className="flex flex-wrap items-center gap-1 mt-1">
              {action.traits.map((trait) => (
                <TraitComponent
                  trait={trait}
                  key={trait.name}
                  className="flex-1 text-center"
                />
              ))}
            </div>
          )}
          {action.sourceType !== "Base" && action.source && (
            <p className="mt-2 text-gray-400">
              Source: {action.sourceType} - {action.source}
            </p>
          )}
        </div>
      )}
    </article>
  );
}
