import { useState } from "react";
import spells from "../../data/spells";
import type { ProficiencyTierName } from "../../constants/Proficiency";
import { useCreature } from "../../hooks/useCreature";
import ChoiceModal from "../ModalViews/ChoiceModal";
import ChoiceModalFrame from "../ModalViews/ChoiceModalFrame";
import {
  getMetamagicChoiceItems,
  getSpellChoiceItems,
} from "../ModalViews/choiceData";
import SpellComponent from "../CommonCreatureComponents/SpellComponent";
import { MultiOptionSwitch } from "../CommonCreatureComponents/MultiOptionSwitch";
import type { SomaticComponent, VerbalComponent } from "../../types/Spells";
import metamagics from "../../data/metamagics";
import CreatureSectionHeader from "./CreatureSectionHeader";
import type { UnlockableItem } from "../../utils/selectionUtils";
import MetamagicComponent from "../CommonCreatureComponents/MetamagicComponent";

const spellChoiceItems = getSpellChoiceItems();
const metamagicChoiceItems = getMetamagicChoiceItems();
const spellFilters = [
  { label: "Aspects", value: "aspects" },
  { label: "Traits", value: "traits" },
];

type CreatureSkillListProps = {
  blockId: number;
};

export default function CreatureSpellList({ blockId }: CreatureSkillListProps) {
  const { creature, updateCreature } = useCreature(blockId);
  const [isSpellModalOpen, setIsSpellModalOpen] = useState(false);
  const [spellToReplace, setSpellToReplace] = useState<string | null>(null);
  const [isMetamagicModalOpen, setIsMetamagicModalOpen] = useState(false);
  const [metamagicToReplace, setMetamagicToReplace] = useState<string | null>(
    null,
  );
  const { verbal, somatic } = creature.spellShaping;
  const somaticSpellshapingBonus =
    somatic === "One Handed"
      ? Math.floor(creature.stats.DEX / 2)
      : somatic === "Two Handed"
        ? creature.stats.DEX
        : 0;
  const spellshapingBonus =
    (verbal === "Standard"
      ? creature.stats.INT
      : verbal === "Attuned"
        ? creature.stats.WIL
        : 0) + somaticSpellshapingBonus;
  const attunedSpellshapingBonus =
    (verbal === "None" ? 0 : creature.stats.WIL) +
    somaticSpellshapingBonus;
  const creatureAspects = new Set(
    creature.aspects
      .split(",")
      .map((aspect) => aspect.trim().toLowerCase())
      .filter(Boolean),
  );
  const selectedSpells = spells.filter((spell) =>
    creature.spells.includes(spell.name),
  );
  const selectedMetamagics = metamagics.filter((metamagic) =>
    (creature.metamagics ?? []).includes(metamagic.name),
  );

  const closeSpellModal = () => {
    setIsSpellModalOpen(false);
    setSpellToReplace(null);
  };

  const openSpellModal = (replaceSpell: string | null = null) => {
    setSpellToReplace(replaceSpell);
    setIsSpellModalOpen(true);
  };

  const closeMetamagicModal = () => {
    setIsMetamagicModalOpen(false);
    setMetamagicToReplace(null);
  };

  const openMetamagicModal = (replaceMetamagic: string | null = null) => {
    setMetamagicToReplace(replaceMetamagic);
    setIsMetamagicModalOpen(true);
  };

  const confirmSpell = (spell: UnlockableItem) => {
    const spellProficiencies = { ...(creature.spellProficiencies ?? {}) };
    if (spellToReplace) {
      if (
        spell.name !== spellToReplace &&
        creature.spells.includes(spell.name)
      ) {
        return;
      }
      const proficiency = spellProficiencies[spellToReplace] ?? "Trained";
      delete spellProficiencies[spellToReplace];
      spellProficiencies[spell.name] = proficiency;
      updateCreature({
        spells: creature.spells.map((name) =>
          name === spellToReplace ? spell.name : name,
        ),
        spellProficiencies,
      });
    } else {
      if (creature.spells.includes(spell.name)) return;
      updateCreature({ spells: [...creature.spells, spell.name] });
    }

    closeSpellModal();
  };

  const confirmMetamagic = (metamagic: UnlockableItem) => {
    if (metamagicToReplace) {
      updateCreature({
        metamagics: (creature.metamagics ?? []).map((name) =>
          name === metamagicToReplace ? metamagic.name : name,
        ),
      });
    } else {
      if ((creature.metamagics ?? []).includes(metamagic.name)) return;
      updateCreature({
        metamagics: [...(creature.metamagics ?? []), metamagic.name],
      });
    }

    closeMetamagicModal();
  };

  const removeSpell = (spellName: string) => {
    const spellProficiencies = { ...(creature.spellProficiencies ?? {}) };
    delete spellProficiencies[spellName];
    updateCreature({
      spells: creature.spells.filter((name) => name !== spellName),
      spellProficiencies,
    });
  };

  const removeMetamagic = (metamagicName: string) =>
    updateCreature({
      metamagics: (creature.metamagics ?? []).filter(
        (name) => name !== metamagicName,
      ),
    });

  const setSpellProficiency = (
    spellName: string,
    proficiency: ProficiencyTierName,
  ) =>
    updateCreature({
      spellProficiencies: {
        ...(creature.spellProficiencies ?? {}),
        [spellName]: proficiency,
      },
    });

  return (
    <section>
      <CreatureSectionHeader
        title="Spells"
        onAdd={() => openSpellModal()}
        addLabel="Add spell"
      />
      {creature.spells.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2 items-center mt-1">
          <MultiOptionSwitch<VerbalComponent>
            options={["None", "Standard", "Attuned"]}
            value={verbal}
            onChange={(nextVerbal) =>
              updateCreature({
                spellShaping: {
                  ...creature.spellShaping,
                  verbal: nextVerbal,
                },
              })
            }
          />
          <MultiOptionSwitch<SomaticComponent>
            options={["None", "One Handed", "Two Handed"]}
            value={somatic}
            onChange={(nextSomatic) =>
              updateCreature({
                spellShaping: {
                  ...creature.spellShaping,
                  somatic: nextSomatic,
                },
              })
            }
          />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {selectedSpells.map((spell) => {
          const attuned = spell.aspects.some((aspect) =>
            creatureAspects.has(aspect.name.toLowerCase()),
          );

          return (
            <SpellComponent
              key={spell.name}
              spell={spell}
              onReplaceSpell={(_rankName, spellName) =>
                openSpellModal(spellName)
              }
              onRemoveSpell={removeSpell}
              baseSpellshapingBonus={
                attuned
                  ? Math.max(spellshapingBonus, attunedSpellshapingBonus)
                  : spellshapingBonus
              }
              attuned={attuned}
              rankName={spell.rank}
              proficiency={
                creature.spellProficiencies?.[spell.name] ?? "Trained"
              }
              onProficiencyChange={(proficiency) =>
                setSpellProficiency(spell.name, proficiency)
              }
            />
          );
        })}
      </div>

      {creature.spells.length > 0 && (
        <div className="mt-3 rounded-lg bg-gray-800 p-4">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-lg underline">Metamagics</span>
            <button
              type="button"
              className="rounded border-2 border-button-add bg-bg-stone px-3 py-1 text-text-light"
              onClick={() => openMetamagicModal()}
              aria-label="Add metamagic"
            >
              +
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {selectedMetamagics.map((metamagic) => (
              <MetamagicComponent
                key={metamagic.name}
                metamagic={metamagic}
                onReplaceMetamagic={() => openMetamagicModal(metamagic.name)}
                onRemoveMetamagic={removeMetamagic}
              />
            ))}
          </div>
        </div>
      )}

      {isSpellModalOpen && (
        <ChoiceModalFrame title="Select Spell" closeModal={closeSpellModal}>
          <ChoiceModal
            items={spellChoiceItems}
            confirmLabel={spellToReplace ? "Replace Spell" : "Add Spell"}
            initialValue={spellToReplace}
            maxLevel={Infinity}
            disabledNames={creature.spells.filter(
              (spellName) => spellName !== spellToReplace,
            )}
            filterFields={spellFilters}
            onConfirm={confirmSpell}
            baseStats={creature.stats}
          />
        </ChoiceModalFrame>
      )}

      {isMetamagicModalOpen && (
        <ChoiceModalFrame
          title={
            metamagicToReplace
              ? `Replace ${metamagicToReplace}`
              : "Select Metamagic"
          }
          closeModal={closeMetamagicModal}
        >
          <ChoiceModal
            items={metamagicChoiceItems}
            confirmLabel={
              metamagicToReplace ? "Replace Metamagic" : "Add Metamagic"
            }
            initialValue={metamagicToReplace}
            maxLevel={Infinity}
            disabledNames={(creature.metamagics ?? []).filter(
              (name) => name !== metamagicToReplace,
            )}
            onConfirm={confirmMetamagic}
            baseStats={creature.stats}
          />
        </ChoiceModalFrame>
      )}
    </section>
  );
}
