import { MANA_DENSITY } from "../../constants/ManaDensity";
import Table from "../Layout/Table";

export function ManaDensityTable() {
  const columns = [
    { key: "name", header: "Region", width: "15%" },
    { key: "hourlyRate", header: "Mana per hour", width: "15%" },
    { key: "harnessManaDC", header: "Harness Mana DC", width: "30%" },
    { key: "harnessMana", header: "Harness Mana Amount", width: "25%" },
    { key: "spellShapingModifier", header: "Spellshaping", width: "15%" },
  ];

  return (
    <div className="max-w-4xl mx-auto w-500">
      <h1 className="text-2xl font-bold mb-4 text-text-black text-center">
        Mana Density Table
      </h1>
      <Table
        columns={columns}
        data={MANA_DENSITY}
        isDarkMode={true}
        headerClassName="text-lg"
      />
    </div>
  );
}
