import damageTypes from "../JSON/damage_types.json";
import golemModels from "../data/golemModels";
import golemUpgrades from "../data/golemUpgrades";
import type { Golem } from "../stores/useCharacterStore";
import type { SpeedTypes } from "../types/SpeedTypes";

export function withGolemStats(golem: Golem): Golem {
  const model = golemModels.find(({ name }) => name === golem.model);
  if (!model) return golem;

  const upgrades = golemUpgrades.filter(({ name }) =>
    golem.upgrades.includes(name),
  );
  const speeds: Record<SpeedTypes, number> = {
    Land: 0,
    Swim: 0,
    Climb: 0,
    Burrow: 0,
    Glide: 0,
    Fly: 0,
  };
  const resistances: Record<string, number> = {};

  [model, ...upgrades].forEach((source) => {
    source.speeds.forEach(({ name, amount }) => {
      speeds[name] += amount;
    });

    source.resistances.forEach(({ name, amount }) => {
      const damageNames = damageTypes
        .filter((damageType) => damageType.damageGroup === name)
        .map((damageType) => damageType.name);
      const resistanceTypes = damageNames.length > 0 ? damageNames : [name];

      resistanceTypes.forEach((resistanceType) => {
        resistances[resistanceType] =
          (resistances[resistanceType] ?? 0) + amount;
      });
    });
  });

  return { ...golem, speeds, resistances };
}
