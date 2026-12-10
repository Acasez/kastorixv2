import { useState } from "react";
import { techniques } from "../../data/actions";
import { useCreature } from "../../hooks/useCreature";
import type { UnlockableItem } from "../../utils/selectionUtils";
import { getTechniqueChoiceItems } from "../ModalViews/choiceData";
import ChoiceModal from "../ModalViews/ChoiceModal";
import ChoiceModalFrame from "../ModalViews/ChoiceModalFrame";
import TechniqueComponent from "../CommonCreatureComponents/TechniqueComponent";
import CreatureSectionHeader from "./CreatureSectionHeader";

const techniqueChoiceItems = getTechniqueChoiceItems();

type CreatureTechniqueListProps = {
  blockId: number;
};

export default function CreatureTechniqueList({
  blockId,
}: CreatureTechniqueListProps) {
  const { creature, updateCreature } = useCreature(blockId);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [techniqueToReplace, setTechniqueToReplace] = useState<string | null>(
    null,
  );
  const selectedTechniques = techniques.filter((technique) =>
    (creature.techniques ?? []).includes(technique.name),
  );

  const closeModal = () => {
    setIsModalOpen(false);
    setTechniqueToReplace(null);
  };

  const openModal = (replaceTechnique: string | null = null) => {
    setTechniqueToReplace(replaceTechnique);
    setIsModalOpen(true);
  };

  const confirmTechnique = (technique: UnlockableItem) => {
    const creatureTechniques = creature.techniques ?? [];
    if (techniqueToReplace) {
      updateCreature({
        techniques: creatureTechniques.map((name) =>
          name === techniqueToReplace ? technique.name : name,
        ),
      });
    } else {
      if (creatureTechniques.includes(technique.name)) return;
      updateCreature({
        techniques: [...creatureTechniques, technique.name],
      });
    }
    closeModal();
  };

  const removeTechnique = (techniqueName: string) =>
    updateCreature({
      techniques: (creature.techniques ?? []).filter(
        (name) => name !== techniqueName,
      ),
    });

  return (
    <section>
      <CreatureSectionHeader
        title="Techniques"
        onAdd={() => openModal()}
        addLabel="Add technique"
      />
      <div className="mt-2 flex flex-wrap gap-2">
        {selectedTechniques.map((technique) => (
          <TechniqueComponent
            key={technique.name}
            technique={technique}
            rankName={technique.techniqueRank}
            onReplaceTechnique={(_rank, name) => openModal(name)}
            onRemoveTechnique={removeTechnique}
          />
        ))}
      </div>

      {isModalOpen && (
        <ChoiceModalFrame
          title={
            techniqueToReplace
              ? `Replace ${techniqueToReplace}`
              : "Select Technique"
          }
          closeModal={closeModal}
        >
          <ChoiceModal
            items={techniqueChoiceItems}
            confirmLabel={
              techniqueToReplace ? "Replace Technique" : "Add Technique"
            }
            initialValue={techniqueToReplace}
            maxLevel={Infinity}
            disabledNames={(creature.techniques ?? []).filter(
              (name) => name !== techniqueToReplace,
            )}
            onConfirm={confirmTechnique}
            baseStats={creature.stats}
          />
        </ChoiceModalFrame>
      )}
    </section>
  );
}
