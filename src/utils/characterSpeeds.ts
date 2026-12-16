import ancestryFeats from "../JSON/ancestry_feats.json";
import advantages from "../JSON/advantages.json";
import generalFeats from "../JSON/general_feats.json";
import species from "../JSON/species.json";
import type { SpeedTypes } from "../types/SpeedTypes";

type SpeedSource = { name: string; speeds?: string };

export function getCharacterSpeeds(character: {
  species: string | null;
  selections: Record<string, string>;
}): Record<SpeedTypes, number> {
  const speeds: Record<SpeedTypes, number> = {
    Land: 5,
    Swim: 0,
    Climb: 0,
    Burrow: 0,
    Glide: 0,
    Fly: 0,
  };
  const sources: SpeedSource[] = [
    ...species,
    ...ancestryFeats,
    ...advantages,
    ...generalFeats,
  ];

  const selectedSpeedSources = [
    character.species,
    ...Object.values(character.selections),
  ]
    .filter((name): name is string => Boolean(name))
    .map((name) => sources.find((source) => source.name === name)?.speeds)
    .filter((source): source is string => Boolean(source));

  const conditionalBonuses: { type: SpeedTypes; value: number }[] = [];

  selectedSpeedSources.forEach((source) => {
    source.split(",").forEach((speed) => {
      const match = speed.trim().match(/^\(([+-]?\d+)\)\s+(.+)$/);
      if (!match) return;

      const [, value, type] = match;
      if (!(type in speeds)) return;

      const speedType = type as SpeedTypes;
      const amount = Number(value);
      if (value.startsWith("+")) {
        conditionalBonuses.push({ type: speedType, value: amount });
      } else {
        speeds[speedType] += amount;
      }
    });
  });

  conditionalBonuses.forEach(({ type, value }) => {
    if (speeds[type] > 0) speeds[type] += value;
  });

  return speeds;
}
