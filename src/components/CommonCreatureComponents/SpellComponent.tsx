import { getProficiency } from "../../constants/Proficiency";
import type { ProficiencyTierName } from "../../constants/Proficiency";
import { useCharacterStore } from "../../stores/useCharacterStore";
import type { Spell } from "../../types/Spells";
import { getActionIcons } from "../../utils/actionUtils";
import ActionIcon from "../Actions/ActionIcon";
import ProficiencyMarker from "./ProficiencyMarker";
import Tooltip from "../Tooltip";
import TraitComponent from "./TraitComponent";

interface SpellComponentProps {
  spell: Spell;
  onReplaceSpell: (rankName: string, spellName: string) => void;
  onRemoveSpell: (spellName: string) => void;
  baseSpellshapingBonus: number;
  attuned?: boolean;
  rankName: string;
  proficiency?: ProficiencyTierName;
  onProficiencyChange?: (proficiency: ProficiencyTierName) => void;
}

export default function SpellComponent({
  spell,
  onReplaceSpell,
  onRemoveSpell,
  baseSpellshapingBonus,
  attuned,
  rankName,
  proficiency,
  onProficiencyChange,
}: SpellComponentProps) {
  const { character } = useCharacterStore();

  if (Boolean(proficiency) !== Boolean(onProficiencyChange)) {
    throw new Error(
      "SpellComponent requires both proficiency and onProficiencyChange in controlled mode",
    );
  }
  if (!onProficiencyChange && !character) {
    throw new Error("SpellComponent requires character in character mode");
  }
  const proficiencyTier =
    proficiency ?? character?.skillProficiencies[spell.name] ?? "Trained";

  return (
    <Tooltip
      key={spell.name}
      content={
        <div className="w-96 max-w-[calc(100vw-2rem)] text-center">
          <h3 className="mb-2 text-base font-normal text-yellow-300 underline">
            {spell.name}
          </h3>
          <p>
            <i>{spell.flavor}</i>
          </p>
          <p className="flex justify-center">
            <strong>Actions:</strong>{" "}
            {getActionIcons(spell.actions).map((icon, index) => (
              <ActionIcon icon={icon} key={`${spell.name}-action-${index}`} />
            ))}
          </p>
          <p>
            <strong>Aspects:</strong>{" "}
            {spell.aspects?.map((a) => a.name).join(", ")}
          </p>
          <p>
            <strong>Traits:</strong>{" "}
            {spell.traits?.map((a) => a.name).join(", ")}
          </p>
          <p>
            <strong>Range:</strong> {spell.range}
          </p>
          <p>
            <strong>Target:</strong> {spell.target}
          </p>
          {spell.duration && (
            <p>
              <strong>Duration:</strong> {spell.duration}
            </p>
          )}
          <p className="mt-2 ">
            <strong>Effect:</strong> {spell.effect}
          </p>
          {spell.upcast && (
            <p className="mt-2 whitespace-pre-line">
              <strong>Upcast:</strong> {spell.upcast}
            </p>
          )}
          <p>
            <strong>Rank:</strong> {spell.rank}
          </p>
        </div>
      }
      contentClassName="whitespace-normal"
    >
      <div
        key={spell.name}
        role="button"
        tabIndex={0}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("button")) return;
          onReplaceSpell(rankName, spell.name);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            onReplaceSpell(rankName, spell.name);
          }
        }}
        onContextMenu={(event) => {
          event.preventDefault();
          if ((event.target as HTMLElement).closest("button")) return;
          onRemoveSpell(spell.name);
        }}
        className={`
          flex flex-col gap-1 border rounded px-2 py-1 ${
            attuned ? "border-aquamarine" : "border-gray-400"
          } 
          ${spell.traits.some((trait) => trait.name === "Complex") ? "border-dashed border-2" : ""}
        `}
      >
        <div className="flex items-center gap-1">
          <span>{spell.name}</span>
          {getActionIcons(spell.actions).map((icon, index) => (
            <ActionIcon icon={icon} key={`${spell.name}-action-${index}`} />
          ))}
          {onProficiencyChange ? (
            <ProficiencyMarker
              skillName={spell.name}
              proficiency={proficiencyTier}
              onProficiencyChange={onProficiencyChange}
              category="Spells"
            />
          ) : (
            <ProficiencyMarker
              skillName={spell.name}
              defaultTier="Trained"
              category="Spells"
            />
          )}
          <span>
            {`(+${
              baseSpellshapingBonus + getProficiency(proficiencyTier).bonus
            })`}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {spell.traits.map((trait) => (
            <TraitComponent
              trait={trait}
              key={trait.name}
              className="flex-1 text-center"
            />
          ))}
        </div>
      </div>
    </Tooltip>
  );
}
