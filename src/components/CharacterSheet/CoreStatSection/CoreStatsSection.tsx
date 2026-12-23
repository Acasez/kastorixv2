import CharacterHealthManaAuraBars from "./CharacterHealthManaAuraBars";
import SavingThrowDisplay from "./SavingThrowDisplay";
import StatsGrid from "../../CommonCreatureComponents/StatsGrid";
import { useCharacter } from "../../../hooks/useCharacter";

export default function CoreStatSection() {
  const { character, updateCharacter } = useCharacter();

  return (
    <div className="flex min-w-0 flex-1 flex-col bg-gray-800 min-h-90 gap-3 border-x-2 rounded-lg">
      <h1 className="text-3xl text-striking text-center underline">Stats</h1>
      <StatsGrid
        stats={character.baseStats}
        columnsClassName="px-2 2xl:grid-cols-4"
        onStatChange={(key, value) =>
          updateCharacter({
            baseStats: { ...character.baseStats, [key]: value },
          })
        }
      />
      <hr className="border-striking opacity-70 mx-4" />
      <SavingThrowDisplay />
      <hr className="border-striking opacity-70 mx-4" />
      <CharacterHealthManaAuraBars />
    </div>
  );
}
