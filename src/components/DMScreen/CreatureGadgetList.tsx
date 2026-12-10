import { useState } from "react";
import gadgets from "../../data/gadgets";
import { useCreature } from "../../hooks/useCreature";
import type { UnlockableItem } from "../../utils/selectionUtils";
import { getGadgetChoiceItems } from "../ModalViews/choiceData";
import ChoiceModal from "../ModalViews/ChoiceModal";
import ChoiceModalFrame from "../ModalViews/ChoiceModalFrame";
import GadgetComponent from "../CommonCreatureComponents/GadgetComponent";
import CreatureSectionHeader from "./CreatureSectionHeader";

const gadgetChoiceItems = getGadgetChoiceItems();

type CreatureGadgetListProps = {
  blockId: number;
};

export default function CreatureGadgetList({
  blockId,
}: CreatureGadgetListProps) {
  const { creature, updateCreature } = useCreature(blockId);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [gadgetToReplace, setGadgetToReplace] = useState<string | null>(null);
  const selectedGadgets = gadgets.filter((gadget) =>
    (creature.gadgets ?? []).includes(gadget.name),
  );

  const closeModal = () => {
    setIsModalOpen(false);
    setGadgetToReplace(null);
  };

  const openModal = (replaceGadget: string | null = null) => {
    setGadgetToReplace(replaceGadget);
    setIsModalOpen(true);
  };

  const confirmGadget = (gadget: UnlockableItem) => {
    const creatureGadgets = creature.gadgets ?? [];
    if (gadgetToReplace) {
      updateCreature({
        gadgets: creatureGadgets.map((name) =>
          name === gadgetToReplace ? gadget.name : name,
        ),
      });
    } else {
      if (creatureGadgets.includes(gadget.name)) return;
      updateCreature({ gadgets: [...creatureGadgets, gadget.name] });
    }
    closeModal();
  };

  const removeGadget = (gadgetName: string) =>
    updateCreature({
      gadgets: (creature.gadgets ?? []).filter((name) => name !== gadgetName),
    });

  return (
    <section>
      <CreatureSectionHeader
        title="Gadgets"
        onAdd={() => openModal()}
        addLabel="Add gadget"
      />
      <div className="mt-2 flex flex-col gap-2">
        {selectedGadgets.map((gadget) => (
          <GadgetComponent
            key={gadget.name}
            gadget={gadget}
            onReplaceGadget={openModal}
            onRemoveGadget={removeGadget}
          />
        ))}
      </div>

      {isModalOpen && (
        <ChoiceModalFrame
          title={gadgetToReplace ? `Replace ${gadgetToReplace}` : "Select Gadget"}
          closeModal={closeModal}
        >
          <ChoiceModal
            items={gadgetChoiceItems}
            confirmLabel={gadgetToReplace ? "Replace Gadget" : "Add Gadget"}
            initialValue={gadgetToReplace}
            maxLevel={Infinity}
            disabledNames={((creature.gadgets ?? []).filter(
              (name) => name !== gadgetToReplace,
            ))}
            onConfirm={confirmGadget}
            baseStats={creature.stats}
          />
        </ChoiceModalFrame>
      )}
    </section>
  );
}
