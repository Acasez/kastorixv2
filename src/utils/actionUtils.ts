import type { Action } from "../types/Action";

// src/utils/actionUtils.ts
const actionIconPath = (name: string) =>
  `${import.meta.env.BASE_URL}images/Icons/${name}.png`;

export const getActionIcons = (actionCost: string): string[] => {
  const cost = actionCost.trim().toLowerCase();
  const icons: string[] = [];

  if (cost.includes("-")) {
    // Handle ranges like "1-2", "1-3", or "2-3"
    const [min, max] = cost.split("-").map((s) => s.trim());

    // Add the minimum action icon
    if (min === "1") icons.push(actionIconPath("OneAction"));
    if (min === "2") icons.push(actionIconPath("TwoActions"));
    if (min === "3") icons.push(actionIconPath("ThreeActions"));

    // Add the line separator
    icons.push(actionIconPath("Line"));

    // Add the maximum action icon
    if (max === "1") icons.push(actionIconPath("OneAction"));
    if (max === "2") icons.push(actionIconPath("TwoActions"));
    if (max === "3") icons.push(actionIconPath("ThreeActions"));
  } else if (cost.includes("or")) {
    // Handle ranges like "1-2", "1-3", or "2-3"
    const [min, max] = cost.split("or").map((s) => s.trim());

    // Add the minimum action icon
    if (min === "1") icons.push(actionIconPath("OneAction"));
    if (min === "2") icons.push(actionIconPath("TwoActions"));
    if (min === "3") icons.push(actionIconPath("ThreeActions"));

    // Add the line separator
    icons.push(actionIconPath("SlashLine"));

    // Add the maximum action icon
    if (max === "1") icons.push(actionIconPath("OneAction"));
    if (max === "2") icons.push(actionIconPath("TwoActions"));
    if (max === "3") icons.push(actionIconPath("ThreeActions"));
  } else {
    // Handle single costs
    if (cost === "1") icons.push(actionIconPath("OneAction"));
    if (cost === "2") icons.push(actionIconPath("TwoActions"));
    if (cost === "3") icons.push(actionIconPath("ThreeActions"));
    if (cost === "0" || cost === "free") {
      icons.push(actionIconPath("FreeAction"));
    }
    if (cost === "r" || cost === "reaction" || cost.includes("reaction"))
      icons.push(actionIconPath("Reaction"));
    if (cost === "l" || cost === "lair")
      icons.push(actionIconPath("LairAction"));
  }

  return icons;
};

/**
 * Extracts action names from an item that may have unlockedActions
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getUnlockedActionNames(item: any): string[] {
  if (!item || !item.unlockedActions) return [];

  // Handle both Action[] and string (for backwards compatibility)
  if (typeof item.unlockedActions === "string") {
    return item.unlockedActions
      .split(",")
      .map((s: string) => s.trim())
      .filter(Boolean);
  }

  if (Array.isArray(item.unlockedActions)) {
    return item.unlockedActions
      .map((action: Action | string) =>
        typeof action === "string" ? action : action.name,
      )
      .filter(Boolean);
  }

  return [];
}
