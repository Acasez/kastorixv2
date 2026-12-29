import { speciesByName } from "../../data/species";
import type { LoreDocument } from "../../types/Lore";

interface LoreInfoboxProps {
  document: LoreDocument;
  population: string | undefined;
}

export function LoreInfobox({ population, document }: LoreInfoboxProps) {
  const playableSpecies = speciesByName[document.title];
  const hasContent =
    population || document.infoFields.length > 0 || playableSpecies;

  if (!hasContent) return null;

  const playableTraits = playableSpecies
    ? [
        {
          name: playableSpecies.traitOne,
          description: playableSpecies.traitOneDesc,
        },
        {
          name: playableSpecies.traitTwo,
          description: playableSpecies.traitTwoDesc,
        },
        {
          name: playableSpecies.traitThree,
          description: playableSpecies.traitThreeDesc,
        },
        {
          name: playableSpecies.traitFour,
          description: playableSpecies.traitFourDesc,
        },
      ]
    : [];

  return (
    <aside className="my-4 w-full border border-gray-400 bg-slate-50 text-left text-lg text-gray-700 shadow-sm md:float-right md:ml-6 md:w-110">
      <h2 className="border-b border-gray-400 bg-slate-200 px-4 py-5 text-center text-2xl font-semibold">
        {document.title}
      </h2>
      <dl className="space-y-2 px-5 py-4">
        {population && (
          <div className="flex justify-between gap-3">
            <dt className="font-semibold">Population</dt>
            <dd className="text-right">{population}</dd>
          </div>
        )}
        {document.infoFields.map(({ label, value }) => (
          <div className="flex justify-between gap-3" key={label}>
            <dt className="font-semibold">{label}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
      {playableSpecies && (
        <section className="mx-5 border-t-2 border-blue-600 py-4">
          <dl className="space-y-2 text-center">
            <div>
              <dt className="inline font-semibold">Playable size: </dt>
              <dd className="inline">{playableSpecies.size}</dd>
            </div>
            <div>
              <dt className="inline font-semibold">Starting Health: </dt>
              <dd className="inline">{playableSpecies.health}</dd>
            </div>
            <div>
              <dt className="inline font-semibold">Starting Mana: </dt>
              <dd className="inline">{playableSpecies.mana}</dd>
            </div>
          </dl>
          <dl className="mt-4 space-y-3">
            {playableTraits.map(({ name, description }) => (
              <div className="text-center" key={name}>
                <dt className="font-semibold">{name}</dt>
                <dd className="whitespace-pre-line">{description}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </aside>
  );
}
