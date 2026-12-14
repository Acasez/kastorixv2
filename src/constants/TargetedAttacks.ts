export const TARGETED_ATTACKS = [
  {
    target: "Head",
    reflexBonus: "+6",
    hitEffect: "The creature is dazed 2",
  },
  {
    target: "Arms",
    reflexBonus: "+3",
    hitEffect:
      "The creature has -3 penalty to attacks and actions with that arm until the end of their next turn",
  },
  {
    target: "Legs",
    reflexBonus: "+3",
    hitEffect: "The creature has -2 tile move speed next turn",
  },
  {
    target: "Eyes",
    reflexBonus: "+10",
    hitEffect: "The creature is blinded next turn",
  },
  {
    target: "Armor Weak Point",
    reflexBonus: "Varies",
    hitEffect: "The hit bypasses armor resistance",
  },
];

export const TARGETED_ATTACKS_TABLE = {
  columns: [
    { key: "target", header: "Target", width: "20%" },
    { key: "reflexBonus", header: "Reflex Bonus", width: "20%" },
    { key: "hitEffect", header: "Hit Effect", width: "60%" },
  ],
  data: TARGETED_ATTACKS,
};
