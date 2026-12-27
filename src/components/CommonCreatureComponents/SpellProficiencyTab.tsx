import { useCharacter } from "../../hooks/useCharacter";
import { getSpellProficiencyGroupKey } from "../../utils/spellProficiency";
import spells from "../../data/spells";
import ProficiencyMarker from "./ProficiencyMarker";

const SPELL_TRAITS = [
  ...new Set(spells.flatMap((spell) => spell.traits.map(({ name }) => name))),
].sort();
const SPELL_ASPECTS = [
  ...new Set(spells.flatMap((spell) => spell.aspects.map(({ name }) => name))),
].sort();

export default function SpellProficiencyTab() {
  const { character, updateCharacter, effectiveProficiencies } = useCharacter();

  const renderGroup = (
    title: string,
    group: "trait" | "aspect",
    names: string[],
  ) => (
    <section className="bg-bg-obsidian p-2 rounded-2xl mb-2">
      <h2 className="block text-center text-2xl mb-3 underline">{title}</h2>
      <div className="flex flex-wrap gap-3 m-2 justify-center">
        {names.map((name) => {
          const key = getSpellProficiencyGroupKey(group, name);
          return (
            <div
              key={key}
              className="flex flex-row gap-2 border-aquamarine border rounded-md px-1 py-0.5"
            >
              <p className="text-center">{name}</p>
              <ProficiencyMarker
                skillName={name}
                category="Spells"
                defaultTier="Trained"
                proficiency={
                  effectiveProficiencies.spellProficiencies[key] ?? "Trained"
                }
                onProficiencyChange={(tier) =>
                  updateCharacter({
                    spellProficiencies: {
                      ...character.spellProficiencies,
                      [key]: tier,
                    },
                  })
                }
              />
            </div>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="mb-4">
      {renderGroup("Spell Traits", "trait", SPELL_TRAITS)}
      {renderGroup("Spell Aspects", "aspect", SPELL_ASPECTS)}
    </div>
  );
}
