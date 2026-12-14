// data/actions.ts
import type { Action, ActionCost, TechniqueRank } from "../types/Action";
import rawActions from "../JSON/actions.json";
import { toNumber } from "../utils/toNumber";
import { lookup } from "../utils/lookupTypes";
import { lookupSkills } from "./skills";
import { lookupTraits } from "./traits";

export const actions: Action[] = rawActions.map((raw) => ({
  ...raw,
  manaCost: toNumber(raw.manaCost),
  focusCost: toNumber(raw.focusCost),
  skill: lookupSkills(raw.skill),
  actions: raw.actions as ActionCost,
  traits: lookupTraits(raw.traits),
  techniqueRank: (raw.techniqueRank ?? raw.actions) as TechniqueRank,
}));

export default actions;

export const techniques = actions.filter(
  (action) => action.sourceType.toLowerCase() === "technique",
);

export const actionsByName: Record<string, Action> = Object.fromEntries(
  actions.map((a) => [a.name, a]),
);

export function actionByName(name: string): Action {
  const action = actionsByName[name];
  if (!action) {
    throw new Error(`Action not found: ${name}`);
  }
  return action;
}

export const lookupActions = (raw?: string | string[] | null) =>
  lookup(actionsByName, raw);
