import { ManaDensityTable } from "../../OverviewComponents/ManaDensityTable";
import RestMenu from "../OtherInfoSection/RestMenu";

export default function RecoverySection() {
  return (
    <div className="p-4 text-white">
      <div className="mb-4 flex flex-col items-center justify-between gap-3">
        <h2 className="text-xl mb-2">Recovery</h2>
        <RestMenu />
        <ManaDensityTable />
      </div>
    </div>
  );
}
