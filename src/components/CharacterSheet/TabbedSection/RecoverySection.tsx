import { ManaDensityTable } from "../../OverviewComponents/ManaDensityTable";
import RestMenu from "./RestMenu";
import { actionByName } from "../../../data/actions";
import ActionBox from "../../Actions/ActionBox";

import { parseMarkdownByHeaders } from "../../../utils/parseMarkdown";
import MarkdownSection from "../../Content/MarkdownSection";
import recoveryMarkdown from "../../../markdown/Recovery.md?raw";

const DESC = parseMarkdownByHeaders(recoveryMarkdown);

export default function RecoverySection() {
  return (
    <div className="p-4 text-white flex flex-col">
      <div className="flex gap-5 m-3">
        <div className="bg-bg-rules rounded-2xl flex-1">
          <MarkdownSection description={DESC.Overview} />
        </div>
        <RestMenu />
      </div>
      <div className="flex gap-5 m-3">
        <ActionBox action={actionByName("Treat Wounds")} />
        <ManaDensityTable />
      </div>
    </div>
  );
}
