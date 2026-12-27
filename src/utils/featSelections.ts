import advantages from "../data/advantages";
import ancestryFeats from "../data/ancestryFeats";
import arcaneFeats from "../data/arcaneFeats";
import generalFeats from "../data/generalFeats";
import type { Character } from "../stores/useCharacterStore";

type FeatCollections = Pick<
  Character,
  "generalFeats" | "arcaneFeats" | "advantages" | "ancestryFeats"
>;

export function getFeatCollectionsFromSelections(
  selections: Record<string, string> | undefined,
): FeatCollections {
  const selectedNames = new Set(
    Object.entries(selections ?? {})
      .filter(
        ([key]) =>
          !key.endsWith(":choice") && !key.includes(":profIncrease:"),
      )
      .map(([, name]) => name),
  );
  const getNames = (items: { name: string }[]) => {
    const itemNames = new Set(items.map(({ name }) => name));
    return [...selectedNames].filter((name) => itemNames.has(name));
  };

  return {
    generalFeats: getNames(generalFeats),
    arcaneFeats: getNames(arcaneFeats),
    advantages: getNames(advantages),
    ancestryFeats: getNames(ancestryFeats),
  };
}
