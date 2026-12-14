import { TARGETED_ATTACKS } from "../../constants/TargetedAttacks";
import Table from "../Layout/Table";

export function TargetedAttacksTable() {
  const columns = [
    { key: "target", header: "Target", width: "20%" },
    { key: "reflexBonus", header: "Reflex Bonus", width: "20%" },
    { key: "hitEffect", header: "Hit Effect", width: "60%" },
  ];

  return (
    <div className="max-w-4xl mx-auto w-500">
      <h1 className="text-2xl font-bold mb-4 text-text-black text-center">
        Called Shot Table
      </h1>
      <Table
        columns={columns}
        data={TARGETED_ATTACKS}
        isDarkMode={true}
        headerClassName="text-lg"
      />
    </div>
  );
}
