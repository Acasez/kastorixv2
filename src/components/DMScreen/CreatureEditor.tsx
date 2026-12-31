import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useCreature } from "../../hooks/useCreature";
import {
  type Creature,
  type CreatureTrack,
} from "../../stores/useCreatureStore";
import { CREATURE_SIZES } from "../../constants/CreatureSizes";
import damageTypes from "../../JSON/damage_types.json";
import StatsGrid from "../CommonCreatureComponents/StatsGrid";
import HealthManaAuraBars from "../CommonCreatureComponents/HealthManaAuraBars";
import CreatureMeta, { STORAGE_PREFIX } from "./CreatureMeta";
import NumericTypeList from "./NumericTypeList";
import CreatureSkillList from "./CreatureSkillList";
import CreatureStrikeList from "./CreatureStrikeList";
import CreatureSavingThrows from "./CreatureSavingThrows";
import CreatureTextField from "./CreatureTextField";
import CreatureSpellList from "./CreatureSpellList";
import CreatureHeader from "./CreatureHeader";
import CreatureActionList from "./CreatureActionList";
import CreaturePassiveList from "./CreaturePassiveList";
import CreatureArmorSelector from "./CreatureArmorSelector";
import CreatureSenses from "./CreatureSenses";
import { SPEED_TYPES } from "../../constants/SpeedTypes";
import { normalizeCreature } from "../../utils/normalizeCreature";
import CreatureSectionHeader from "./CreatureSectionHeader";
import { toast } from "react-toastify";
import CreatureGadgetList from "./CreatureGadgetList";
import CreatureTechniqueList from "./CreatureTechniqueList";
import { parseWeaponTraits } from "../../data/weapons";
import CreatureAspectPicker from "./CreatureAspectPicker";
import TraitPicker from "../ModalViews/CustomWeapons/TraitPicker";

export type CreatureSize = (typeof CREATURE_SIZES)[number];

const DAMAGE_TYPE_NAMES = damageTypes.map(({ name }) => name);
const RESISTANCE_OPTIONS = [...DAMAGE_TYPE_NAMES];
const textFields = [["languages", "Languages"]] as const;

type ResourceKey = "health" | "aura" | "mana";

function scaleTrackToMax(track: CreatureTrack, max: number): CreatureTrack {
  if (track.max === max) return track;
  const proportion = track.max > 0 ? track.current / track.max : 0;
  return {
    current: Math.min(max, Math.max(0, Math.round(proportion * max))),
    max,
  };
}

const STORAGE_CHANGE_EVENT = "dm-creature-storage-change";

function isCreature(value: unknown): value is Creature {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { name?: unknown }).name === "string"
  );
}

function getSavedCreatures(): string[] {
  return Object.keys(localStorage)
    .filter((key) => key.startsWith(STORAGE_PREFIX))
    .filter((key) => {
      try {
        const item = localStorage.getItem(key);
        return item && isCreature(JSON.parse(item));
      } catch {
        return false;
      }
    })
    .sort((first, second) => first.localeCompare(second));
}
type CreatureEditorProps = {
  onRemove: () => void;
  blockId: number;
};

export default function CreatureEditor({
  onRemove,
  blockId,
}: CreatureEditorProps) {
  const { creature, setCreature, updateCreature } = useCreature(blockId);
  const [savedCreatures, setSavedCreatures] = useState(getSavedCreatures);
  const [selectedKey, setSelectedKey] = useState("");
  const [showGadgets, setShowGadgets] = useState(false);
  const [showTechniques, setShowTechniques] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);

  const updateResourceTrack = (key: ResourceKey, nextTrack: CreatureTrack) => {
    if (key === "health") {
      updateCreature({
        health:
          nextTrack.max === creature.health.max
            ? nextTrack
            : scaleTrackToMax(creature.health, nextTrack.max),
      });
      return;
    }

    const nextAura =
      key === "aura"
        ? nextTrack.max === creature.aura.max
          ? nextTrack
          : scaleTrackToMax(creature.aura, nextTrack.max)
        : scaleTrackToMax(creature.aura, nextTrack.max);
    const nextMana =
      key === "mana"
        ? nextTrack.max === creature.mana.max
          ? nextTrack
          : scaleTrackToMax(creature.mana, nextTrack.max)
        : scaleTrackToMax(creature.mana, nextTrack.max);

    updateCreature({ aura: nextAura, mana: nextMana });
  };

  useEffect(() => {
    const refreshSavedCreatures = () => setSavedCreatures(getSavedCreatures());
    window.addEventListener("storage", refreshSavedCreatures);
    window.addEventListener(STORAGE_CHANGE_EVENT, refreshSavedCreatures);
    return () => {
      window.removeEventListener("storage", refreshSavedCreatures);
      window.removeEventListener(STORAGE_CHANGE_EVENT, refreshSavedCreatures);
    };
  }, []);

  const handleSelectedKeyChange = (key: string) => {
    setSelectedKey(key);
    if (key) {
      try {
        const raw = localStorage.getItem(key) ?? "null";
        setCreature(normalizeCreature(JSON.parse(raw)));
      } catch {
        window.alert("The selected saved creature could not be loaded.");
      }
    }
  };

  // Manual load with prompt (supports legacy non-prefixed saves)
  const handleManualLoad = () => {
    const name = window.prompt("Enter creature name to load:");
    if (!name) return;

    const nameTrimmed = name.trim();
    if (!nameTrimmed) {
      window.alert("Please enter a valid creature name.");
      return;
    }

    const keysToTry = [
      `${STORAGE_PREFIX}${nameTrimmed}`,
      nameTrimmed, // Legacy support
    ];

    for (const key of keysToTry) {
      const saved = localStorage.getItem(key);
      if (saved) {
        try {
          const parsed: unknown = JSON.parse(saved);
          if (isCreature(parsed)) {
            setCreature(normalizeCreature(parsed));
            setSelectedKey(key);
            return;
          }
        } catch {
          continue;
        }
      }
    }

    window.alert(`No creature found with name "${nameTrimmed}"`);
  };

  const saveCreature = () => {
    const name = creature.name.trim();
    if (!name) {
      window.alert("Enter a creature name before saving.");
      return;
    }

    const key = `${STORAGE_PREFIX}${name}`;
    localStorage.setItem(key, JSON.stringify(creature));
    handleSelectedKeyChange(key); // Auto-select and load after save
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
    toast.success(`Saved Creature: ${creature.name}`);
  };

  const deleteCreature = () => {
    if (!selectedKey) {
      window.alert("Select a saved creature before deleting.");
      return;
    }
    localStorage.removeItem(selectedKey);
    setSelectedKey("");
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
    toast.success(`Deleted Creature: ${creature.name}`);
  };

  const exportCreature = () => {
    const file = new Blob([JSON.stringify(creature, null, 2)], {
      type: "application/json",
    });
    const downloadUrl = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = `${creature.name.trim() || "creature"}.json`;
    link.click();
    URL.revokeObjectURL(downloadUrl);
  };

  const importCreature = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const imported: unknown = JSON.parse(await file.text());
      setCreature(normalizeCreature(imported));
    } catch {
      window.alert("The selected file is not a valid creature JSON file.");
    }
  };

  return (
    <section className="w-full max-w-8xl overflow-hidden border border-stone-700 bg-bg-creature text-text-light shadow-lg">
      <CreatureMeta
        selectedKey={selectedKey}
        setSelectedKey={handleSelectedKeyChange}
        savedCreatures={savedCreatures}
        saveCreature={saveCreature}
        handleManualLoad={handleManualLoad}
        deleteCreature={deleteCreature}
        importInputRef={importInputRef}
        exportCreature={exportCreature}
        onRemove={onRemove}
        importCreature={importCreature}
      />

      <div className="flex flex-col gap-3 px-4 py-2">
        {/* Row 1 — identity fields, packed into one grid instead of 2-per-line */}
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
          <CreatureTextField
            field="Name"
            value={creature.name}
            onChange={(value) => updateCreature({ name: value })}
          />
          <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold leading-5 text-stone-200">
            <span>Size</span>
            <select
              className="w-full min-w-0 rounded-xs border border-[#5b554d] bg-[#242321] px-[0.55rem] py-[0.45rem] font-normal text-[#f5eee4]"
              value={creature.size}
              onChange={(event) => updateCreature({ size: event.target.value })}
            >
              {CREATURE_SIZES.map((size) => (
                <option key={size}>{size}</option>
              ))}
            </select>
          </label>
          {textFields.slice(0, 4).map(([key, label]) => (
            <CreatureTextField
              key={key}
              field={label}
              value={creature[key]}
              onChange={(value) => updateCreature({ [key]: value })}
            />
          ))}
          <TraitPicker
            traitCategories={["Creatures", "Species"]}
            compact
            existingTraits={parseWeaponTraits(creature.traits)}
            onChange={(selectedTraits) =>
              updateCreature({
                traits: selectedTraits
                  .map(({ name, parameter }) =>
                    parameter ? `${name} (${parameter})` : name,
                  )
                  .join(", "),
              })
            }
          />
          <CreatureAspectPicker
            value={creature.aspects}
            onChange={(aspects) => updateCreature({ aspects })}
          />

          <CreatureArmorSelector blockId={blockId} />
        </div>

        {/* Row 2a — Resources strip: bars want horizontal room, so let them span the panel */}
        <section>
          <CreatureHeader title="Resources" />
          <HealthManaAuraBars
            tracks={{
              health: creature.health,
              aura: creature.aura,
              mana: creature.mana,
            }}
            onTrackChange={updateResourceTrack}
          />
        </section>

        {/* Row 2b — three columns, sized by what they hold */}
        <div className="grid grid-cols-1 gap-x-6 gap-y-3 lg:grid-cols-2">
          {/* Col 1 — growable lists: UNCHANGED, you like this one */}
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-wrap gap-3">
              <CreatureSenses blockId={blockId} />
            </div>
            <CreatureSkillList blockId={blockId} />
            <NumericTypeList
              title="Speeds"
              itemLabel="speed"
              options={SPEED_TYPES}
              values={creature.speeds}
              onChange={(speeds) => updateCreature({ speeds })}
              typeWidthClass="w-20"
              allowNegative={false}
            />

            <NumericTypeList
              title="Resistances"
              itemLabel="resistance"
              options={RESISTANCE_OPTIONS}
              values={creature.resistances}
              onChange={(resistances) => updateCreature({ resistances })}
              typeWidthClass="w-28"
              allowNegative={true}
            />

            <CreatureStrikeList blockId={blockId} />
          </div>

          {/* Right — numbers + combat, in priority order */}
          <div className="flex min-w-0 flex-col gap-3">
            <div>
              <CreatureSectionHeader title="Stats" />
              <div className="mt-1"></div>
              <StatsGrid
                stats={creature.stats}
                onStatChange={(key, value) =>
                  updateCreature({ stats: { ...creature.stats, [key]: value } })
                }
                columnsClassName="px-0"
              />
            </div>
            <CreatureSavingThrows blockId={blockId} />
            <CreatureSpellList blockId={blockId} />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-expanded={showGadgets}
              aria-controls={`creature-gadgets-${blockId}`}
              className={`rounded border px-3 py-1 text-sm transition-colors ${
                showGadgets
                  ? "border-blue-400 bg-stone-700"
                  : "border-stone-500 bg-[#242321] hover:bg-stone-700"
              }`}
              onClick={() => setShowGadgets((visible) => !visible)}
            >
              Gadgets
              {creature.gadgets.length > 0 && ` (${creature.gadgets.length})`}
            </button>
            <button
              type="button"
              aria-expanded={showTechniques}
              aria-controls={`creature-techniques-${blockId}`}
              className={`rounded border px-3 py-1 text-sm transition-colors ${
                showTechniques
                  ? "border-blue-400 bg-stone-700"
                  : "border-stone-500 bg-[#242321] hover:bg-stone-700"
              }`}
              onClick={() => setShowTechniques((visible) => !visible)}
            >
              Techniques
              {creature.techniques.length > 0 &&
                ` (${creature.techniques.length})`}
            </button>
          </div>

          {showGadgets && (
            <div id={`creature-gadgets-${blockId}`}>
              <CreatureGadgetList blockId={blockId} />
            </div>
          )}
          {showTechniques && (
            <div id={`creature-techniques-${blockId}`}>
              <CreatureTechniqueList blockId={blockId} />
            </div>
          )}
        </div>

        {/* Row 3 — the tall text sections, two up */}
        <div className="grid grid-cols-1 items-start gap-x-4 lg:grid-cols-2">
          <CreatureActionList blockId={blockId} />
          <CreaturePassiveList blockId={blockId} />
        </div>
      </div>
    </section>
  );
}
