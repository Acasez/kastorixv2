import { useState } from "react";
import weapons from "../../data/weapons";
import { useCreature } from "../../hooks/useCreature";
import type { ProficiencyTierName } from "../../constants/Proficiency";
import type { Weapon } from "../../types/Weapons";
import WeaponComponent from "../CommonCreatureComponents/WeaponComponent";
import ChoiceModal from "../ModalViews/ChoiceModal";
import ChoiceModalFrame from "../ModalViews/ChoiceModalFrame";
import {
  getWeaponChoiceItems,
  weaponToChoiceItem,
} from "../ModalViews/choiceData";
import CreatureSectionHeader from "./CreatureSectionHeader";
import CreatureWeaponModal from "../ModalViews/CustomWeapons/CustomWeaponModal";
import type { UnlockableItem } from "../../utils/selectionUtils";
import { customWeaponToWeapon, weaponToCustomWeapon } from "../../data/weapons";

const weaponChoiceItems = getWeaponChoiceItems();
const weaponFilters = [
  { label: "Traits", value: "traits" },
  { label: "Types", value: "type" },
  { label: "Weapon Groups", value: "weaponGroup" },
];

type CreatureStrikeListProps = {
  blockId: number;
};

export default function CreatureStrikeList({
  blockId,
}: CreatureStrikeListProps) {
  const { creature, updateCreature } = useCreature(blockId);
  const [isWeaponModalOpen, setIsWeaponModalOpen] = useState(false);
  const [weaponToReplace, setWeaponToReplace] = useState<string | null>(null);
  const [isCustomWeaponModalOpen, setIsCustomWeaponModalOpen] = useState(false);
  const [weaponToEdit, setWeaponToEdit] = useState<Weapon | undefined>();
  const customWeapons = creature.customWeapons ?? [];
  const resolvedCustomWeapons = customWeapons.map(customWeaponToWeapon);
  const availableWeapons: Weapon[] = [...weapons, ...resolvedCustomWeapons];
  const selectedWeapons = creature.strikes
    .map((weaponName) =>
      availableWeapons.find((weapon) => weapon.name === weaponName),
    )
    .filter((weapon): weapon is Weapon => weapon !== undefined);
  const customWeaponNames = new Set(customWeapons.map(({ name }) => name));
  const customChoiceItems = resolvedCustomWeapons.map(weaponToChoiceItem);
  const weaponChoices = [...weaponChoiceItems, ...customChoiceItems];

  const closeWeaponModal = () => {
    setIsWeaponModalOpen(false);
    setWeaponToReplace(null);
  };

  const openWeaponModal = (replaceWeapon: string | null = null) => {
    setWeaponToReplace(replaceWeapon);
    setIsWeaponModalOpen(true);
  };

  const closeCustomWeaponModal = () => {
    setIsCustomWeaponModalOpen(false);
    setWeaponToEdit(undefined);
  };

  const openCustomWeaponModal = (weapon?: Weapon) => {
    setWeaponToEdit(weapon);
    setIsCustomWeaponModalOpen(true);
  };

  const saveCustomWeapon = (weapon: Weapon): boolean => {
    const duplicateExists = availableWeapons.some(
      (existing) =>
        existing.name.toLowerCase() === weapon.name.toLowerCase() &&
        existing.name !== weaponToEdit?.name,
    );
    if (duplicateExists) {
      window.alert("A weapon with that name already exists.");
      return false;
    }

    if (weaponToEdit) {
      const strikesProficiencies = {
        ...(creature.strikesProficiencies ?? {}),
      };
      const renamed = weaponToEdit.name !== weapon.name;
      const previousProficiency = strikesProficiencies[weaponToEdit.name];
      if (renamed) {
        delete strikesProficiencies[weaponToEdit.name];
        if (previousProficiency) {
          strikesProficiencies[weapon.name] = previousProficiency;
        }
      }
      updateCreature({
        customWeapons: customWeapons.map((existing) =>
          existing.name === weaponToEdit.name
            ? weaponToCustomWeapon(weapon)
            : existing,
        ),
        ...(renamed
          ? {
              strikes: creature.strikes.map((name) =>
                name === weaponToEdit.name ? weapon.name : name,
              ),
              strikesProficiencies,
            }
          : {}),
      });
    } else {
      updateCreature({
        customWeapons: [...customWeapons, weaponToCustomWeapon(weapon)],
        strikes: [...creature.strikes, weapon.name],
        strikesProficiencies: {
          ...(creature.strikesProficiencies ?? {}),
          [weapon.name]: "Trained",
        },
      });
    }
    closeCustomWeaponModal();
    return true;
  };

  const confirmWeapon = (weapon: UnlockableItem) => {
    const strikesProficiencies = { ...(creature.strikesProficiencies ?? {}) };
    if (weaponToReplace) {
      if (
        weapon.name !== weaponToReplace &&
        creature.strikes.includes(weapon.name)
      ) {
        return;
      }
      const proficiency = strikesProficiencies[weaponToReplace] ?? "Trained";
      delete strikesProficiencies[weaponToReplace];
      strikesProficiencies[weapon.name] = proficiency;
      updateCreature({
        strikes: creature.strikes.map((name) =>
          name === weaponToReplace ? weapon.name : name,
        ),
        strikesProficiencies,
      });
    } else {
      if (creature.strikes.includes(weapon.name)) return;
      updateCreature({
        strikes: [...creature.strikes, weapon.name],
        strikesProficiencies: {
          ...strikesProficiencies,
          [weapon.name]: "Trained",
        },
      });
    }

    closeWeaponModal();
  };

  const removeWeapon = (weaponName: string) => {
    const strikesProficiencies = { ...(creature.strikesProficiencies ?? {}) };
    delete strikesProficiencies[weaponName];
    updateCreature({
      strikes: creature.strikes.filter((name) => name !== weaponName),
      strikesProficiencies,
    });
  };

  const setWeaponProficiency = (
    weaponName: string,
    proficiency: ProficiencyTierName,
  ) =>
    updateCreature({
      strikesProficiencies: {
        ...(creature.strikesProficiencies ?? {}),
        [weaponName]: proficiency,
      },
    });

  return (
    <section className="space-y-3">
      <CreatureSectionHeader
        title="Weapons"
        onAdd={() => openWeaponModal()}
        addLabel="Add weapons"
      >
        <button
          type="button"
          className="rounded border -mt-0.5 border-stone px-2 py-1.5 text-xs text-white hover:bg-stone-700"
          onClick={() => openCustomWeaponModal()}
        >
          Custom
        </button>
      </CreatureSectionHeader>

      <div className="flex flex-wrap gap-2">
        {selectedWeapons.map((weapon) => {
          const isCustomWeapon = customWeaponNames.has(weapon.name);
          return (
            <WeaponComponent
              key={weapon.name}
              weapon={weapon}
              onReplaceWeapon={(weaponName) => openWeaponModal(weaponName)}
              onRemoveWeapon={removeWeapon}
              proficiency={
                creature.strikesProficiencies?.[weapon.name] ?? "Trained"
              }
              creatureStats={creature.stats}
              onProficiencyChange={(proficiency) =>
                setWeaponProficiency(weapon.name, proficiency)
              }
              isCustomWeapon={isCustomWeapon}
              onEditWeapon={openCustomWeaponModal}
            />
          );
        })}
      </div>

      {isWeaponModalOpen && (
        <ChoiceModalFrame
          title={
            weaponToReplace ? `Replace ${weaponToReplace}` : "Select Weapon"
          }
          closeModal={closeWeaponModal}
        >
          <ChoiceModal
            items={weaponChoices}
            confirmLabel={weaponToReplace ? "Replace Weapon" : "Add Strike"}
            initialValue={weaponToReplace}
            maxLevel={Infinity}
            disabledNames={creature.strikes.filter(
              (weaponName) => weaponName !== weaponToReplace,
            )}
            filterFields={weaponFilters}
            onConfirm={confirmWeapon}
            baseStats={creature.stats}
          />
        </ChoiceModalFrame>
      )}

      {isCustomWeaponModalOpen && (
        <CreatureWeaponModal
          initialWeapon={weaponToEdit}
          closeModal={closeCustomWeaponModal}
          onSave={saveCustomWeapon}
        />
      )}
    </section>
  );
}
