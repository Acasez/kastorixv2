import { useCharacter } from "../../../hooks/useCharacter";
import WeaponComponent from "../../CommonCreatureComponents/WeaponComponent";
import weapons from "../../../data/weapons";
import { useWeaponModal } from "../../../hooks/useModalActions";
import AddButton from "./AddButton";
import ProficiencyMarker from "../../CommonCreatureComponents/ProficiencyMarker";
import { WEAPON_GROUPS } from "../../../constants/Weapons";

export default function StrikesSection() {
  const { character, updateCharacter } = useCharacter();
  const { openWeaponModal } = useWeaponModal();

  const onRemoveWeapon = (weapon: string) => {
    updateCharacter({
      weapons: character.weapons.filter((name) => name !== weapon),
    });
  };
  return (
    <div className="p-4 text-white">
      <div className=" bg-bg-obsidian p-2 rounded-2xl mb-3">
        <h1 className="block text-center text-2xl mb-3 underline">
          Weapon Groups
        </h1>
        <div className="flex flex-wrap gap-3 m-2">
          {WEAPON_GROUPS.map((weaponGroup) => (
            <div className="flex flex-row gap-2 border-aquamarine border rounded-md px-1 py-0.5">
              <p className="text-center">{weaponGroup}</p>
              <ProficiencyMarker
                skillName={weaponGroup}
                category="WeaponGroups"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-row justify-between">
        <div className="flex justify-between items-center mb-4">
          <div className="flex flex-col gap-2 mt-3">
            {weapons
              .filter((weapon) => character.weapons.includes(weapon.name))
              .map((weapon) => (
                <WeaponComponent
                  key={weapon.name}
                  weapon={weapon}
                  onReplaceWeapon={openWeaponModal}
                  onRemoveWeapon={onRemoveWeapon}
                  fixedProficiency={
                    character.weaponProficiencies[weapon.weaponGroup] ??
                    "Untrained"
                  }
                />
              ))}
          </div>
        </div>
        <div className="flex flex-row gap-4 bg-bg-obsidian w-50 h-15 p-2 rounded-xl text-center">
          <h2 className="text-xl mb-2">Add Weapon</h2>
          <AddButton onClick={() => openWeaponModal()} />
        </div>
      </div>
    </div>
  );
}
