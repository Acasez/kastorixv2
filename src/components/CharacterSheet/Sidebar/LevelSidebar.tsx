import CharacterPanel from "./CharacterPanel";
import LevelCard from "./LevelCard";
import SaveLoadButtons from "../MetaMenu/SaveLoadButtons";

export default function LevelSidebar() {
  const levels = Array.from({ length: 21 }, (_, i) => i); // 0 to 20

  return (
    <div className="w-64 shrink-0 overflow-y-auto rounded-lg bg-gray-100 p-3 shadow-lg h-320 mb-0 2xl:w-80 2xl:p-4">
      <SaveLoadButtons />
      <CharacterPanel />
      <div className="space-y-3">
        {levels.map((level) => (
          <LevelCard key={level} level={level} />
        ))}
      </div>
    </div>
  );
}
