import { TARGETED_ATTACKS_TABLE } from "../../constants/TargetedAttacks";
import Table from "../Layout/Table";

export function TargetedAttacksTable() {
  return (
    <div className="max-w-4xl mx-auto w-500">
      <Table
        columns={TARGETED_ATTACKS_TABLE.columns}
        data={TARGETED_ATTACKS_TABLE.data}
        isDarkMode={true}
        headerClassName="text-lg"
      />
    </div>
  );
}
