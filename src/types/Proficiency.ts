export type ProficiencyCategories =
  | "Skills"
  | "Saves"
  | "Spells"
  | "WeaponGroups";

export type ProficiencyTier = "Trained" | "Expert" | "Master" | "Legendary";

export type ProficiencyIncrease = {
  target: string;
  max: ProficiencyTier;
};
