import { getActionIcons } from "../../utils/actionUtils";
import ActionIcon from "./ActionIcon";
import TraitComponent from "../CommonCreatureComponents/TraitComponent";
import type { Action } from "../../types/Action";

interface ActionBoxProps {
  action: Action;
}

const boxClass =
  "mb-3.75 ml-3.75 p-2.5 border border-bg-redwood bg-bg-rules font-serif self-center grid justify-items-center";

export default function ActionBox({ action }: ActionBoxProps) {
  return (
    <div className={`${boxClass} text-text-black shrink-0 w-auto max-w-100`}>
      <div className="flex items-center gap-2.5 mb-2.5">
        <h2 className="underline text-[28px] whitespace-nowrap">
          {action.name}
        </h2>
        <div className="max-w-8 max-h-8 flex flex-row">
          {getActionIcons(action.actions).map((icon, i) => (
            <ActionIcon icon={icon} key={i} />
          ))}
        </div>
      </div>
      <div className="text-center text-base max-w-full">
        <div className="flex flex-row justify-center gap-5">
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
            <span className="font-bold">Trigger</span>: {action.trigger}
          </p>
        )}
        {action.requirement && (
          <p>
            <span className="font-bold">Requirement</span>: {action.requirement}
          </p>
        )}
        <p className="mt-2.5 leading-normal whitespace-pre-line">
          {action.description}
        </p>
        <div className="flex flex-wrap justify-center items-center gap-2 mt-1">
          {action.traits.map((trait) => (
            <TraitComponent trait={trait} key={trait.name} className="" />
          ))}
        </div>
      </div>
    </div>
  );
}
