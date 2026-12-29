import { SPELL_RANKS } from "../../constants/SpellRanks";
import spells from "../../data/spells";
import type { Spell } from "../../types/Spells";
import ActionCostDisplay from "../Actions/ActionCostDisplay";
import TraitComponent from "../CommonCreatureComponents/TraitComponent";

function SpellCard({ spell }: { spell: Spell }) {
  const fields = [
    { label: "Aspects", value: spell.aspects.map((aspect) => aspect.name).join(", ") },
    { label: "Range", value: String(spell.range) },
    { label: "Target", value: spell.target },
    { label: "Duration", value: spell.duration },
  ].filter((field) => field.value.trim());

  return (
    <article className="rounded border border-gray-400 bg-slate-50 p-4 text-base text-gray-800 shadow-sm">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h5 className="text-xl font-semibold text-orange-700">{spell.name}</h5>
        <div className="flex items-center gap-2">
          <strong>Actions:</strong>
          <ActionCostDisplay cost={spell.actions} traits={spell.traits} />
        </div>
      </div>
      {spell.flavor && <p className="mb-3 italic">{spell.flavor}</p>}
      <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {fields.map(({ label, value }) => (
          <div key={label}>
            <dt className="inline font-semibold">{label}: </dt>
            <dd className="inline">{value}</dd>
          </div>
        ))}
        {spell.traits.length > 0 && (
          <div className="sm:col-span-2">
            <dt className="mb-1 font-semibold">Traits</dt>
            <dd className="flex flex-wrap gap-1.5">
              {spell.traits.map((trait) => (
                <TraitComponent key={trait.name} trait={trait} />
              ))}
            </dd>
          </div>
        )}
      </dl>
      {spell.effect && (
        <p className="mt-3 whitespace-pre-line">
          <strong>Effect: </strong>
          {spell.effect}
        </p>
      )}
      {spell.upcast && (
        <p className="mt-2 whitespace-pre-line">
          <strong>Upcast: </strong>
          {spell.upcast}
        </p>
      )}
    </article>
  );
}

export function LoreSpellList({ aspectName }: { aspectName: string }) {
  const aspectSpells = spells.filter((spell) =>
    spell.aspects.some(
      (aspect) => aspect.name.toLowerCase() === aspectName.toLowerCase(),
    ),
  );
  const rankGroups = SPELL_RANKS.map(({ name, rank }) => ({
    name,
    spells: aspectSpells
      .filter((spell) => spell.rank === `(${rank}) ${name}`)
      .sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((group) => group.spells.length > 0);

  return (
    <section>
      <h3 className="my-6 text-3xl font-bold text-orange-400">
        {aspectName} Spells
      </h3>
      {rankGroups.length > 0 ? (
        rankGroups.map((group) => (
          <section className="my-5" key={group.name}>
            <h4 className="mb-3 text-2xl font-semibold text-orange-300">
              {group.name}
            </h4>
            <div className="space-y-4">
              {group.spells.map((spell) => (
                <SpellCard key={spell.name} spell={spell} />
              ))}
            </div>
          </section>
        ))
      ) : (
        <p>No spells are currently recorded for this aspect.</p>
      )}
    </section>
  );
}
