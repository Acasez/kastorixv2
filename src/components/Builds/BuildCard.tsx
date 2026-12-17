import type { Build } from "../../types/Build";
import { splitList } from "../../utils/strings";
import { FeatList } from "./FeatList";

interface BuildCardProps {
  build: Build;
}

export function BuildCard({ build }: BuildCardProps) {
  return (
    <article
      key={build.name}
      className="flex flex-col gap-4 rounded-xl border border-bg-stone-border bg-bg-obsidian p-5 shadow-md"
    >
      <div>
        <h2 className="text-2xl font-bold text-orange-400">{build.name}</h2>
        <p className="mt-2 text-gray-200">{build.desc}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <span className="rounded-full bg-orange-500/20 px-3 py-1 text-sm font-semibold text-orange-200">
          Key stat: {build["keyStat"]}
        </span>
        {splitList(build["secondaryStats"]).map((stat) => (
          <span
            key={stat}
            className="rounded-full bg-gray-700 px-3 py-1 text-sm text-gray-100"
          >
            {stat}
          </span>
        ))}
      </div>

      <FeatList
        label="Advantages"
        type="advantage"
        value={build.advantages}
      />
      <FeatList
        label="Arcane Feats"
        type="arcaneFeat"
        value={build.arcaneFeats}
      />
      <FeatList
        label="General Feats"
        type="generalFeat"
        value={build.generalFeats}
      />
    </article>
  );
}
