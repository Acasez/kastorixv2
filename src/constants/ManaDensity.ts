export const MANA_DENSITY = [
  {
    name: "Null Zone",
    hourlyRate: 5,
    harnessManaDC: 18,
    harnessMana: "1",
    spellShapingModifier: -1,
  },
  {
    name: "Low",
    hourlyRate: 10,
    harnessManaDC: 15,
    harnessMana: "1d4",
    spellShapingModifier: 0,
  },
  {
    name: "Normal",
    hourlyRate: 20,
    harnessManaDC: 14,
    harnessMana: "1d6",
    spellShapingModifier: 0,
  },
  {
    name: "High",
    hourlyRate: 30,
    harnessManaDC: 12,
    harnessMana: "1d8",
    spellShapingModifier: 0,
  },
  {
    name: "Potent",
    hourlyRate: 45,
    harnessManaDC: 10,
    harnessMana: "1d10",
    spellShapingModifier: 1,
  },
];

export const MANA_DENSITY_TABLE = {
  columns: [
    { key: "name", header: "Region", width: "15%" },
    { key: "hourlyRate", header: "Mana per hour", width: "15%" },
    { key: "harnessManaDC", header: "Harness Mana DC", width: "30%" },
    { key: "harnessMana", header: "Harness Mana Amount", width: "25%" },
    { key: "spellShapingModifier", header: "Spellshaping", width: "15%" },
  ],
  data: MANA_DENSITY,
};
