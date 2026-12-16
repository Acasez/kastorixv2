import MarkdownSection from "../components/Content/MarkdownSection";
import { Helmet } from "react-helmet-async";
import Section from "../components/Layout/Section";
import buildsData from "../JSON/builds.json";

import CharacterCreation from "../markdown/Builds.md?raw";
import { parseMarkdownByHeaders } from "../utils/parseMarkdown";
import type { Build } from "../types/Build";

const Builds = parseMarkdownByHeaders(CharacterCreation);

const builds: Build[] = buildsData;

function splitOptions(value: string) {
  return value
    .split(",")
    .map((option) => option.trim())
    .filter(Boolean);
}

function BuildOptions({ label, value }: { label: string; value: string }) {
  const options = splitOptions(value);
  if (options.length === 0) return null;

  return (
    <div>
      <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-orange-300">
        {label}
      </h3>
      <ul className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <li
            key={option}
            className="rounded-full border border-gray-600 bg-gray-900/70 px-2.5 py-1 text-sm text-gray-100"
          >
            {option}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function BuildsPage() {
  return (
    <>
      <Helmet>
        <title>Builds - Kastorix</title>
      </Helmet>
      <Section title="Builds" vertical={true}>
        <MarkdownSection description={Builds.Overview} variant="patch-notes" />
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {builds.map((build) => (
            <article
              key={build.Name}
              className="flex flex-col gap-4 rounded-xl border border-bg-stone-border bg-bg-obsidian p-5 shadow-md"
            >
              <div>
                <h2 className="text-2xl font-bold text-orange-400">
                  {build.Name}
                </h2>
                <p className="mt-2 text-gray-200">{build.Desc}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-orange-500/20 px-3 py-1 text-sm font-semibold text-orange-200">
                  Key stat: {build["Key Stat"]}
                </span>
                {splitOptions(build["Secondary Stats"]).map((stat) => (
                  <span
                    key={stat}
                    className="rounded-full bg-gray-700 px-3 py-1 text-sm text-gray-100"
                  >
                    {stat}
                  </span>
                ))}
              </div>

              <BuildOptions label="Advantages" value={build.Advantages} />
              <BuildOptions label="Feats" value={build.Feats} />
            </article>
          ))}
        </div>
      </Section>
      <Section>
        <MarkdownSection
          description={Builds.TheImpossibilities}
          variant="patch-notes"
        />
      </Section>
    </>
  );
}
