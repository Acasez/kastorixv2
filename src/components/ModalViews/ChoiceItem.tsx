import type { Action } from "../../types/Action";
import type { Species } from "../../types/Species";
import type { DetailField } from "./choiceData";
import type { CharacterChoiceValueKey } from "../../stores/useCharacterStore";
import type { Trait } from "../../types/Trait";
import type { ProficiencyIncrease } from "../../types/Proficiency";

export interface ChoiceItem {
  name: string;
  description?: string;
  effect?: string;
  actionIcons?: string[];
  details?: DetailField[];
  aspects?: string;
  traits?: Trait[];
  type?: string;
  weaponGroup?: string;
  requirement?: string;
  prerequisites?: string;
  level?: number | string;
  repeatable?: boolean;
  unlockedActions?: Action[];
  techniques?: Action[];
  actionCost?: string;
  choice?: string;
  choiceValueTarget?: CharacterChoiceValueKey;
  choiceOptions?: ChoiceItem[];
  species?: Species[];
  profIncrease?: ProficiencyIncrease[];
}
