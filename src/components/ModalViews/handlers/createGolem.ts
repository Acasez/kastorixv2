// Add after the imports (around line 7)
import { golemModels } from "../../../data/golemModels";
import type { Golem } from "../../../stores/useCharacterStore";
import { withGolemStats } from "../../../utils/golemStats";

/**
 * Creates a golem object based on the selected model name
 */
export function createGolemFromModel(modelName: string): Golem | null {
  const selectedModel = golemModels.find((model) => model.name === modelName);

  if (!selectedModel) return null;

  return withGolemStats({
    model: selectedModel.name,
    weapons: selectedModel.naturalWeapons.map((w) => w.name),
    proficiencyLevel: "Untrained",
    weaponProficiencies: {},
    health: { current: 10, max: 10 },
    actions: [],
    upgrades: [],
    baseStats: {
      PHY: selectedModel.phy,
      DEX: selectedModel.dex,
      INT: selectedModel.int,
      WIL: selectedModel.wil,
    },
    speeds: { Land: 0, Swim: 0, Climb: 0, Burrow: 0, Glide: 0, Fly: 0 },
    resistances: {},
  });
}
