import { NavLink } from "react-router-dom";
import {
  getLorePopulation,
  normalizeLorePath,
} from "../../data/lore";
import type { LoreDocument } from "../../types/Lore";
import { LoreInfobox } from "./LoreInfobox";
import { LoreMarkdown } from "./LoreMarkdown";
import { LoreSpellList } from "./LoreSpellList";

function splitExampleSpellsSection(
  content: string,
): { before: string; after: string } | undefined {
  const lines = content.split(/\r?\n/);
  const start = lines.findIndex((line) =>
    /^### .+ Spells Examples by Rank\s*$/.test(line.trim()),
  );
  if (start < 0) return undefined;

  const end = lines.findIndex(
    (line, index) => index > start && /^###\s/.test(line.trim()),
  );

  return {
    before: lines.slice(0, start).join("\n"),
    after: lines.slice(end < 0 ? lines.length : end).join("\n"),
  };
}

export function LoreArticle({ document }: { document: LoreDocument }) {
  const aspectName =
    normalizeLorePath(document.directory) === "magic/aspects"
      ? document.title.match(/^(.*?)\s+-\s+Aspect$/i)?.[1]
      : undefined;
  const exampleSection = aspectName
    ? splitExampleSpellsSection(document.content)
    : undefined;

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
      {aspectName ? (
        <>
          <LoreMarkdown content={exampleSection?.before ?? document.content} />
          <LoreSpellList aspectName={aspectName} />
          {exampleSection?.after && (
            <LoreMarkdown content={exampleSection.after} />
          )}
        </>
      ) : (
        <LoreMarkdown content={document.content} />
      )}
    </main>
  );
}
