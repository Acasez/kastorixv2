import MarkdownSection from "../components/Content/MarkdownSection";
import { Helmet } from "react-helmet-async";
import Section from "../components/Layout/Section";

import CharacterCreation from "../markdown/Builds.md?raw";
import { parseMarkdownByHeaders } from "../utils/parseMarkdown";
import { BuildCard } from "../components/Builds/BuildCard";
import { builds } from "../data/builds";

const Builds = parseMarkdownByHeaders(CharacterCreation);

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
            <BuildCard build={build} key={build.name} />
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
