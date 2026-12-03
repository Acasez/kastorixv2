import OverviewPageIntro from "../components/OverviewComponents/OverviewPageIntro";
import MarkdownSection from "../components/Content/MarkdownSection";
import { Helmet } from "react-helmet-async";
import Section from "../components/Layout/Section";

import DecemberUpdate from "../markdown/PatchNotes/DecemberUpdate.md?raw";
import { parseMarkdownByHeaders } from "../utils/parseMarkdown";

const December = parseMarkdownByHeaders(DecemberUpdate);

export default function PatchNotes() {
  return (
    <>
      <Helmet>
        <title>Patch Notes - Kastorix</title>
      </Helmet>
      <OverviewPageIntro title={"Kastorix"} subtitle={"Patch Notes"} />
      <Section title="December 2026 Updates">
        <MarkdownSection
          name="Site"
          description={December.SiteUpdates}
          variant="patch-notes"
        />
        <MarkdownSection
          name="Game"
          description={December.GameUpdates}
          variant="patch-notes"
        />
      </Section>
    </>
  );
}
