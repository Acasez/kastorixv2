// src/components/ModalViews/ModalWrapper.tsx
import { handlers } from "./handlers";
import type { ModalRequest } from "./modalTypes";
import { getChoiceData } from "./choiceData";
import skills from "../../data/skills";
import { useCharacter } from "../../hooks/useCharacter";
import { BaseStatsEditor } from "./BaseStatModal";
import { StatIncreaseModal } from "./StatIncreaseModal";
import ChoiceModalFrame from "./ChoiceModalFrame";
import ChoiceModal from "./ChoiceModal";
import type { UnlockableItem } from "../../utils/selectionUtils";

interface ModalWrapperProps {
  request: ModalRequest;
  closeModal: () => void;
}

export default function ModalWrapper({
  request,
  closeModal,
}: ModalWrapperProps) {
  const {
    character,
    updateCharacter,
    effectiveProficiencies,
    effectiveLoreSkills,
  } = useCharacter();
  const handler = handlers[request.type];
  const choiceData = getChoiceData(request);

  const currentValue = handler.getCurrentValue(character, request);
  const blockedChoices = handler.getBlockedChoices(character, request);

  const onConfirm = (
    value: UnlockableItem,
    choice?: string,
    profIncreaseChoices?: string[],
  ) => {
    handler.onConfirm(
      character,
      updateCharacter,
      request,
      value,
      choice,
      profIncreaseChoices,
    );
    closeModal();
  };

  // Special cases with custom components
  if (request.type === "baseStats") {
    return (
      <ChoiceModalFrame title={request.title} closeModal={closeModal}>
        <BaseStatsEditor closeModal={closeModal} />
      </ChoiceModalFrame>
    );
  }

  if (request.type === "statIncrease") {
    return (
      <ChoiceModalFrame title={request.title} closeModal={closeModal}>
        <StatIncreaseModal
          selectionKey={request.selectionKey}
          closeModal={closeModal}
        />
      </ChoiceModalFrame>
    );
  }

  // Default: use ChoiceModal
  const filterStorageKey = `${request.type}${
    request.type === "weapon" ? `:${request.owner ?? "character"}` : ""
  }`;

  return (
    <ChoiceModalFrame title={request.title} closeModal={closeModal}>
      <ChoiceModal
        key={filterStorageKey}
        items={choiceData[request.type as keyof typeof choiceData] || []}
        ownedPrerequisiteNames={[
          ...character.generalFeats,
          ...character.arcaneFeats,
          ...character.advantages,
          ...character.ancestryFeats,
          ...(character.golem?.upgrades ?? []),
          ...Object.entries(character.selections)
            .filter(
              ([key]) =>
                !key.endsWith(":choice") && !key.includes(":profIncrease:"),
            )
            .map(([, selectedName]) => selectedName),
        ]}
        skillNames={skills.map(({ name }) => name)}
        skillProficiencies={effectiveProficiencies.skillProficiencies}
        loreSkills={effectiveLoreSkills}
        baseStats={character.baseStats}
        filterStorageKey={filterStorageKey}
        weaponProficiencies={
          request.type === "weapon"
            ? request.owner === "golem"
              ? character.golem?.weaponProficiencies
              : effectiveProficiencies.weaponProficiencies
            : undefined
        }
        character={character}
        selectionKey={
          "selectionKey" in request ? request.selectionKey : undefined
        }
        confirmLabel={request.title}
        initialValue={currentValue}
        initialChoice={
          request.type === "species"
            ? null
            : (character.selections[`${request.selectionKey}:choice`] ?? null)
        }
        maxLevel={
          request.type === "species" ||
          request.type === "background" ||
          request.type === "technique"
            ? Infinity
            : request.level
        }
        disabledNames={blockedChoices}
        filterFields={
          request.type === "generalFeat" ||
          request.type === "arcaneFeat" ||
          request.type === "advantage"
            ? [{ label: "Traits", value: "traits" }]
            : request.type === "spell"
              ? [
                  { label: "Aspects", value: "aspects" },
                  { label: "Traits", value: "traits" },
                ]
              : request.type === "weapon"
                ? [
                    { label: "Traits", value: "traits" },
                    { label: "Types", value: "type" },
                    { label: "Weapon Groups", value: "weaponGroup" },
                  ]
                : undefined
        }
        onConfirm={onConfirm}
      />
    </ChoiceModalFrame>
  );
}
