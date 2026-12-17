import MarkdownSection from "../components/Content/MarkdownSection";
import { Helmet } from "react-helmet-async";
import Section from "../components/Layout/Section";
import buildsData from "../JSON/builds.json";

import CharacterCreation from "../markdown/Builds.md?raw";
import { parseMarkdownByHeaders } from "../utils/parseMarkdown";
import type { Build } from "../types/Build";
import { BuildCard } from "../components/Builds/BuildCard";

const Builds = parseMarkdownByHeaders(CharacterCreation);

const builds: Build[] = buildsData;

export default function BuildsPage() {
  return (
    <>
      <Helmet>
        <title>Builds - Kastorix</title>
      </Helmet>
      <Section title="Builds" vertical={true}>
        <MarkdownSection description={Builds.Overview} />
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {builds.map((build) => (
            <BuildCard build={build} />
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
