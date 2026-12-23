import { useCharacter } from "../../../hooks/useCharacter";
import { getChoiceItem } from "../../ModalViews/choiceData";
import ChoiceTooltip from "../../ModalViews/ChoiceTooltip";
import OpenModalButton from "../OpenModalButton";
import ConditionDisplay from "./ConditionDisplay";
import { getCompactResistances } from "../../../utils/characterResistances";
import { useModal } from "../../../hooks/useModal";
import FocusPointsDisplay from "./FocusPointsDisplay";
import ResistanceDisplay from "./ResistanceDisplay";

export default function OtherStatSection() {
  const { character, passivePerception, passiveManasense } = useCharacter();
  const { openModal } = useModal();

  return (
    <div className="flex min-w-0 flex-1 flex-col bg-gray-800 min-h-90 gap-3 border-x-2 rounded-lg">
      <h1 className="text-striking text-center text-3xl underline">
        Status effects
      </h1>
      <ConditionDisplay />
      <div className="flex flex-row flex-wrap justify-between gap-2 mx-3">
        <div className="min-w-0 flex-1 max-w-105">
          <h1 className="text-striking text-center text-3xl underline">
            Speed
          </h1>
          <div className="flex flex-row flex-wrap gap-2">
            <div className="flex flex-row flex-wrap m-2 gap-2">
              {Object.entries(character.speeds)
                .filter(([, value]) => value > 0)
                .map(([type, value]) => (
                  <h2 key={type} className="text-text-light text-lg">
                    {type}: {value}
                  </h2>
                ))}
            </div>
          </div>

          {Object.keys(getCompactResistances(character.resistances)).length >
            0 && <ResistanceDisplay resistances={character.resistances} />}
          <OpenModalButton
            label={character.armor != "" ? character.armor : "Select Armor"}
            itemChosen={Boolean(character.armor)}
            tooltipContent={
              character.armor
                ? (() => {
                    const item = getChoiceItem("armor", character.armor);
                    return item ? <ChoiceTooltip item={item} /> : undefined;
                  })()
                : undefined
            }
            onClick={() =>
              openModal({
                type: "armor",
                title: "Select Armor",
                selectionKey: "Armor",
                level: 1,
              })
            }
          />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-striking text-center text-3xl underline">
            Senses
          </h1>
          <div className="flex flex-col m-2 gap-2">
            <h2 className="text-text-light text-lg">
              Passive Perception: {passivePerception}
            </h2>
            <h2 className="text-text-light text-lg">
              Passive Manasense: {passiveManasense}
            </h2>
          </div>
          <h1 className="text-striking text-center text-3xl underline">
            Others
          </h1>
          <div className="flex flex-col m-2 gap-2">
            <h2 className="text-text-light text-lg">
              Initiative: {character.baseStats.DEX}
            </h2>
          </div>
          <FocusPointsDisplay />
        </div>
      </div>
    </div>
  );
}
