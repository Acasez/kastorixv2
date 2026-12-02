import { WEAPON_PROFICIENCY_GROUPS } from "../../constants/Weapons";
import ProficiencyMarker from "./ProficiencyMarker";

interface WeaponProficiencyTabProps {
  golem?: boolean;
}

export default function WeaponProficiencyTab({
  golem,
}: WeaponProficiencyTabProps) {
  return (
    <div className=" bg-bg-obsidian p-2 rounded-2xl mb-3">
      <h1 className="block text-center text-2xl mb-3 underline">
        {golem ? "Golem Weapon Groups" : "Weapon Groups"}
      </h1>
      <div className="flex flex-wrap gap-3 m-2">
        {WEAPON_PROFICIENCY_GROUPS.map((weaponGroup) => (
          <div
            key={weaponGroup}
            className="flex flex-row gap-2 border-aquamarine border rounded-md px-1 py-0.5"
          >
            <p className="text-center">{weaponGroup}</p>
            <ProficiencyMarker
              skillName={weaponGroup}
              category="WeaponGroups"
              golem={golem}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
