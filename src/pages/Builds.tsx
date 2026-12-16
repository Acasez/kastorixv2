import OverviewPageIntro from "../components/OverviewComponents/OverviewPageIntro";
import MarkdownSection from "../components/Content/MarkdownSection";
import { Helmet } from "react-helmet-async";
import Section from "../components/Layout/Section";

import CharacterCreation from "../markdown/Builds.md?raw";
import { parseMarkdownByHeaders } from "../utils/parseMarkdown";

const Builds = parseMarkdownByHeaders(CharacterCreation);

export default function PatchNotes() {
  return (
    <>
      <Helmet>
        <title>Builds - Kastorix</title>
      </Helmet>
      <OverviewPageIntro title={"Kastorix"} subtitle={"Builds"} />
      <Section>
        <MarkdownSection
          name="Site"
          description={Builds.Overview}
          variant="patch-notes"
        />
      </Section>
    </>
  );
}
