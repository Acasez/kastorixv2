import { NavLink } from "react-router-dom";
import { getLorePopulation } from "../../data/lore";
import type { LoreDocument } from "../../types/Lore";
import { LoreInfobox } from "./LoreInfobox";
import { LoreMarkdown } from "./LoreMarkdown";

export function LoreArticle({ document }: { document: LoreDocument }) {
  return (
    <main className="portfolio-text mx-auto max-w-6xl px-6 py-10 text-xl text-text-flavor">
      <NavLink
        className="text-base text-orange-400 underline"
        to="/kastorixv2/lore"
      >
        All lore
      </NavLink>
      <h1 className="my-8 text-center text-5xl font-bold text-orange-500">
        {document.title}
      </h1>
      <LoreInfobox
        document={document}
        population={getLorePopulation(document.title)}
      />
      <LoreMarkdown content={document.content} />
    </main>
  );
}
