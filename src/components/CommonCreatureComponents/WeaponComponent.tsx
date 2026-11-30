import { getProficiency } from "../../constants/Proficiency";
import type { ProficiencyTierName } from "../../constants/Proficiency";
import { profColors } from "../../constants/TailwindColors";
import { useCharacterStore } from "../../stores/useCharacterStore";
import type { Weapon } from "../../types/Weapons";
import type { StatKey } from "../../types/StatKey";
import ProficiencyMarker from "./ProficiencyMarker";
import Tooltip from "../Tooltip";
import TraitComponent from "./TraitComponent";
import {
  getAttackStatFromWeapon,
  getDamageStatFromWeapon,
  getMAPFromWeapon,
} from "../../data/weapons";
import { formatDamageInstances } from "../../utils/damage";
import { formatPrice } from "../../utils/prices";

interface WeaponComponentProps {
  weapon: Weapon;
  onReplaceWeapon?: (weaponName: string) => void;
  onRemoveWeapon?: (weaponName: string) => void;
  attackStatOverride?: number;
  damageBonusOverride?: number;
  fixedProficiency?: ProficiencyTierName;
  creatureStats?: Record<StatKey, number>;
  proficiency?: ProficiencyTierName;
  onProficiencyChange?: (proficiency: ProficiencyTierName) => void;
  isCustomWeapon?: boolean;
  onEditWeapon?: (weapon: Weapon) => void;
}

export default function WeaponComponent({
  weapon,
  onReplaceWeapon,
  onRemoveWeapon,
  attackStatOverride,
  damageBonusOverride,
  fixedProficiency,
  creatureStats,
  proficiency,
  onProficiencyChange,
  isCustomWeapon = false,
  onEditWeapon,
}: WeaponComponentProps) {
  const { character } = useCharacterStore();
  const baseStats = creatureStats ?? character.baseStats;
  if (!baseStats) {
    throw new Error(
      "WeaponComponent requires CharacterContext or creatureStats",
    );
  }

  const weaponTraits = weapon.traits;

  const attackStat =
    attackStatOverride ?? getAttackStatFromWeapon(weapon, baseStats);

  const damageBonus =
    damageBonusOverride ?? getDamageStatFromWeapon(weapon, baseStats);

  const proficiencyTier =
    proficiency ??
    fixedProficiency ??
    character.skillProficiencies[weapon.name] ??
    "Trained";

  const multiAttackPenalty = -getMAPFromWeapon(weapon) + -5;

  return (
    <Tooltip
      key={weapon.name}
      content={
        <div className="w-90 max-w-[calc(100vw-2rem)] text-center">
          <h3 className="mb-2 text-base font-normal text-yellow-300 underline">
            {weapon.name}
          </h3>
          <p className="mt-2 whitespace-pre-line">
            {weaponTraits.map((trait) => (
              <TraitComponent trait={trait} key={trait.name} />
            ))}
          </p>
          <p className="mt-2 whitespace-pre-line">
            <strong>Damage:</strong> {formatDamageInstances(weapon.dice)}
          </p>
          <p className="mt-2 whitespace-pre-line">
            <strong>Hands:</strong> {weapon.hands}
          </p>
          <p className="mt-2 whitespace-pre-line">
            <strong>Range:</strong> {weapon.range}
          </p>
          <p className="mt-2 whitespace-pre-line">
            <strong>Description:</strong> {weapon.description}
          </p>
          <p className="mt-2 whitespace-pre-line">
            <strong>Price:</strong> {formatPrice(weapon.price)}
          </p>
          <p className="mt-2 whitespace-pre-line">
            <strong>Type:</strong> {weapon.type}
          </p>
          <p className="mt-2 whitespace-pre-line">
            <strong>Weapon Group:</strong> {weapon.weaponGroup}
          </p>
        </div>
      }
      contentClassName="whitespace-normal"
    >
      <div
        key={weapon.name}
        role={onReplaceWeapon ? "button" : undefined}
        tabIndex={onReplaceWeapon ? 0 : undefined}
        onClick={
          onReplaceWeapon
            ? (event) => {
                if ((event.target as HTMLElement).closest("button")) return;
                onReplaceWeapon(weapon.name);
              }
            : undefined
        }
        onKeyDown={
          onReplaceWeapon
            ? (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  onReplaceWeapon(weapon.name);
                }
              }
            : undefined
        }
        onContextMenu={
          onRemoveWeapon
            ? (event) => {
                event.preventDefault();
                if ((event.target as HTMLElement).closest("button")) return;
                onRemoveWeapon(weapon.name);
              }
            : undefined
        }
        aria-label={
          onReplaceWeapon || onRemoveWeapon
            ? `${weapon.name} strike. Click to replace or right-click to remove.`
            : `${weapon.name} golem strike.`
        }
        className={`relative flex w-full flex-col gap-2 rounded-lg border border-bg-stone-border bg-bg-obsidian px-3 py-2 text-left shadow-sm ${
          onReplaceWeapon ? "transition-colors hover:border-bg-quartz" : ""
        }`}
      >
        {isCustomWeapon && onEditWeapon && (
          <button
            type="button"
            className="absolute right-2 top-2 rounded bg-stone-700 px-2 py-1 text-xs text-white hover:bg-stone-600"
            onClick={(e) => {
              e.stopPropagation();
              onEditWeapon(weapon);
            }}
            aria-label={`Edit ${weapon.name}`}
          >
            Edit
          </button>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mr-9">
          <span className="text-base font-semibold text-white">
            {weapon.name}
          </span>
          {onProficiencyChange ? (
            <ProficiencyMarker
              skillName={weapon.name}
              proficiency={proficiencyTier}
              onProficiencyChange={onProficiencyChange}
            />
          ) : fixedProficiency ? (
            <span
              className={`rounded px-1.5 py-0.5 text-xs text-text-black ${profColors[fixedProficiency]}`}
            >
              {fixedProficiency}
            </span>
          ) : (
            <ProficiencyMarker skillName={weapon.name} defaultTier="Trained" />
          )}
          <span className="text-sm text-gray-300">
            Hit{" "}
            <strong className="text-white">
              +{attackStat + getProficiency(proficiencyTier).bonus}
            </strong>
          </span>
          <span className="text-sm text-gray-300">
            MAP <strong className="text-white">{multiAttackPenalty}</strong>
          </span>
          <span className="text-sm text-gray-300">
            Damage{" "}
            <strong className="text-white">
              {formatDamageInstances(weapon.dice, damageBonus)}
            </strong>
          </span>
          <span className="text-sm text-gray-300">
            Range <strong className="text-white">{weapon.range}</strong>
          </span>
        </div>
        <div className="flex flex-wrap gap-1">
          {weaponTraits.map((trait) => (
            <TraitComponent trait={trait} key={trait.name} />
          ))}
        </div>
      </div>
    </Tooltip>
  );
}
