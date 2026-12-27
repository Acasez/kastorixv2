export type ProficiencyCategories =
  | "Skills"
  | "Saves"
  | "Spells"
  | "WeaponGroups";

export type ProficiencyTier = "Trained" | "Expert" | "Master" | "Legendary";

export type ProficiencyIncrease = {
  category: ProficiencyCategories;
  targets: string[];
  max: ProficiencyTier;
  appliesToAll?: boolean;
  minimum?: boolean;
};
