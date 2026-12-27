import { useCharacterStore } from "../../stores/useCharacterStore";
import {
  PROFICIENCY_LEVELS,
  getProficiency,
  type ProficiencyTierName,
} from "../../constants/Proficiency";
import type { Character } from "../../stores/useCharacterStore";
import type { ProficiencyCategories } from "../../types/Proficiency";
import { getEffectiveProficiencies } from "../../utils/featProficiencies";

type ProficiencyProperty = keyof Pick<
  Character,
  | "skillProficiencies"
  | "saveProficiencies"
  | "spellProficiencies"
  | "weaponProficiencies"
>;

const PROFICIENCY_PROPERTY_BY_CATEGORY: Record<
  ProficiencyCategories,
  ProficiencyProperty
> = {
  Skills: "skillProficiencies",
  Saves: "saveProficiencies",
  Spells: "spellProficiencies",
  WeaponGroups: "weaponProficiencies",
};

type ProficiencyMarkerProps = {
  skillName: string;
  category?: ProficiencyCategories;
  golem?: boolean;
  defaultTier?: ProficiencyTierName;
  proficiency?: ProficiencyTierName;
  onProficiencyChange?: (tier: ProficiencyTierName) => void;
};

function cycle(
  tierName: ProficiencyTierName,
  direction: 1 | -1,
): ProficiencyTierName {
  const currentIndex = PROFICIENCY_LEVELS.findIndex(
    (p) => p.fullName === tierName,
  );
  const nextIndex =
    (currentIndex + direction + PROFICIENCY_LEVELS.length) %
    PROFICIENCY_LEVELS.length;
  return PROFICIENCY_LEVELS[nextIndex].fullName;
}

export default function ProficiencyMarker({
  skillName,
  category = "Skills",
  golem = false,
  defaultTier = "Untrained",
  proficiency,
  onProficiencyChange,
}: ProficiencyMarkerProps) {
  const { character, updateCharacter } = useCharacterStore();

  if (Boolean(proficiency) !== Boolean(onProficiencyChange)) {
    throw new Error(
      "ProficiencyMarker requires both proficiency and onProficiencyChange in controlled mode",
    );
  }

  const proficiencyProperty = PROFICIENCY_PROPERTY_BY_CATEGORY[category];
  const characterProficiencies = golem
    ? (character.golem?.weaponProficiencies ?? {})
    : character[proficiencyProperty];
  const proficiencies = golem
    ? characterProficiencies
    : getEffectiveProficiencies(character)[proficiencyProperty];
  const currentTierName: ProficiencyTierName =
    proficiency ?? proficiencies[skillName] ?? defaultTier;
  const currentTier = getProficiency(currentTierName);

  const update = (direction: 1 | -1) => {
    const nextTier = cycle(currentTierName, direction);
    if (onProficiencyChange) {
      onProficiencyChange(nextTier);
      return;
    }

    if (golem) {
      if (!character.golem) return;
      updateCharacter({
        golem: {
          ...character.golem,
          weaponProficiencies: {
            ...proficiencies,
            [skillName]: nextTier,
          },
        },
      });
      return;
    }

    updateCharacter({
      [proficiencyProperty]: {
        ...characterProficiencies,
        [skillName]: nextTier,
      },
    });
  };

  const retreat = (e: React.MouseEvent) => {
    e.preventDefault();
    update(-1);
  };

  return (
    <button
      type="button"
      onClick={(e) => (e.shiftKey ? retreat(e) : update(1))}
      onContextMenu={retreat}
      title={`${skillName}: ${currentTier.fullName} (right-click or Shift+click to decrease)`}
      aria-label={`${skillName} proficiency: ${currentTier.fullName}`}
      className={`inline-flex h-5.5 w-5.5 cursor-pointer select-none items-center justify-center rounded border border-gray-500 text-sm font-bold text-text-black bg-prof-${currentTier.fullName}`}
    >
      {currentTier.name}
    </button>
  );
}
