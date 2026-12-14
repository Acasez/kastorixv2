import { MANA_DENSITY_TABLE } from "../../constants/ManaDensity";
import Table from "../Layout/Table";

export function ManaDensityTable() {
  return (
    <div className="max-w-4xl mx-auto w-500">
      <h1 className="text-2xl font-bold mb-4 text-text-black text-center">
        Mana Density Table
      </h1>
      <Table
        columns={MANA_DENSITY_TABLE.columns}
        data={MANA_DENSITY_TABLE.data}
        isDarkMode={true}
        headerClassName="text-lg"
      />
    </div>
  );
}
