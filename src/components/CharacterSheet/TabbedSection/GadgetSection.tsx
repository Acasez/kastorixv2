import { useCharacter } from "../../../hooks/useCharacter";
import gadgets from "../../../data/gadgets";
import { getCharacterGadgetGrant } from "../../../utils/characterSpellGrants";
import { getProficiency } from "../../../constants/Proficiency";
import { useGadgetModal } from "../../../hooks/useModalActions";
import SectionLimitText from "./SectionLimitText";
import AddButton from "./AddButton";
import GadgetComponent from "../../CommonCreatureComponents/GadgetComponent";
import ActionBox from "../../Actions/ActionBox";
import { actionByName } from "../../../data/actions";

export default function GadgetSection() {
  const { character, updateCharacter, effectiveProficiencies } =
    useCharacter();
  const maxKnownGadgets = getCharacterGadgetGrant(character);
  const { openGadgetModal } = useGadgetModal();

  const onRemoveGadget = (gadget: string) => {
    updateCharacter({
      gadgets: character.gadgets.filter((name) => name !== gadget),
      gadgetUpgrades: character.gadgetUpgrades.filter(
        (name) => name !== gadget,
      ),
    });
  };
  const onToggleGadgetUpgrade = (gadget: string) => {
    const gadgetUpgrades = character.gadgetUpgrades.includes(gadget)
      ? character.gadgetUpgrades.filter((name) => name !== gadget)
      : [...character.gadgetUpgrades, gadget];
    updateCharacter({ gadgetUpgrades });
  };
  return (
    <div className="p-4 text-white">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl mb-2">Gadgets</h2>
        <p className="text-xl mb-2">
          Gadget Bonus:{" "}
          {(character.baseStats.INT +
            getProficiency(
              effectiveProficiencies.skillProficiencies.Crafting ??
                "Untrained",
            ).bonus) +
            character.baseStats.DEX}
        </p>
        <div className="flex items-center gap-3">
          <SectionLimitText
            text="Gadgets Crafted"
            current={character.gadgets.length + character.gadgetUpgrades.length}
            max={maxKnownGadgets}
          />
          <AddButton onClick={() => openGadgetModal(character)} />
        </div>
      </div>

      <div className="flex justify-between items-center mb-4">
        <div className="flex flex-col gap-2 mt-3">
          {gadgets
            .filter((gadget) => character.gadgets.includes(gadget.name))
            .map((gadget) => (
              <GadgetComponent
                key={gadget.name}
                gadget={gadget}
                onReplaceGadget={(gadgetName) =>
                  openGadgetModal(character, gadgetName)
                }
                onRemoveGadget={onRemoveGadget}
                upgradeSelected={character.gadgetUpgrades.includes(gadget.name)}
                canSelectUpgrade={character.level >= gadget.upgradeLevel}
                onToggleUpgrade={onToggleGadgetUpgrade}
              />
            ))}
        </div>
      </div>
      <div className="flex flex-row">
        <ActionBox action={actionByName("Throw Bomb")} />
        <ActionBox action={actionByName("Throw Device")} />
      </div>
    </div>
  );
}
