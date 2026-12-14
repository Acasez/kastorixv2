import { TARGETED_ATTACKS_TABLE } from "../../constants/TargetedAttacks";
import Table from "../Layout/Table";

export function TargetedAttacksTable() {
  return (
    <div className="max-w-4xl mx-auto w-500">
      <h1 className="text-2xl font-bold mb-4 text-text-black text-center">
        Called Shot Table
      </h1>
      <Table
        columns={TARGETED_ATTACKS_TABLE.columns}
        data={TARGETED_ATTACKS_TABLE.data}
        isDarkMode={true}
        headerClassName="text-lg"
      />
    </div>
  );
}
