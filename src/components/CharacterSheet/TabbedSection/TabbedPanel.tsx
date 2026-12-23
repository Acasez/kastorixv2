import { useState } from "react";
import SpellsSection from "./SpellsSection";
import StrikesSection from "./WeaponsSection";
import ActionsSection from "./ActionsSection";
import InventorySection from "./InventorySection";
import GadgetSection from "./GadgetSection";
import { useCharacter } from "../../../hooks/useCharacter";
import { getCharacterGadgetGrant } from "../../../utils/characterSpellGrants";
import GolemSection from "./GolemSection";
import TechniqueSection from "./TechniqueSection";
import RecoverySection from "./RecoverySection";

type TabKey =
  | "Spells"
  | "Strikes"
  | "Techniques"
  | "Actions"
  | "Inventory"
  | "Recovery"
  | "Gadgets"
  | "Golems";

export default function TabbedSection() {
  const { character } = useCharacter();
  const hasGadgetAccess = getCharacterGadgetGrant(character) > 0;
  const hasGolem = Boolean(character.golem);
  // State to track the active tab
  const [activeTab, setActiveTab] = useState<TabKey>("Spells");

  // Tab labels and their corresponding content
  const tabs: { label: string; key: TabKey }[] = [
    { label: "Spells", key: "Spells" },
    { label: "Techniques", key: "Techniques" },
    { label: "Weapons", key: "Strikes" },
    { label: "Actions", key: "Actions" },
    { label: "Inventory", key: "Inventory" },
    { label: "Resting", key: "Recovery" },
    ...(hasGadgetAccess ? [{ label: "Gadgets", key: "Gadgets" as const }] : []),
    ...(hasGolem ? [{ label: "Golems", key: "Golems" as const }] : []),
  ];
  const visibleActiveTab =
    (activeTab === "Gadgets" && !hasGadgetAccess) ||
    (activeTab === "Golems" && !hasGolem)
      ? "Spells"
      : activeTab;

  // Content for each tab (replace with your actual content)
  const tabContent = {
    Spells: <SpellsSection />,
    Techniques: <TechniqueSection />,
    Strikes: <StrikesSection />,
    Actions: <ActionsSection />,
    Inventory: <InventorySection />,
    Recovery: <RecoverySection />,
    Gadgets: <GadgetSection />,
    Golems: <GolemSection />,
  };

  return (
    <div className="flex min-w-0 w-full flex-col rounded-lg border-x-2 bg-gray-700">
      {/* Tab Headers */}
      <div className="m-1 flex flex-row flex-wrap gap-x-3 gap-y-1 border-b-3 border-striking 2xl:gap-x-5">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`mb-2 text-center text-xl 2xl:text-3xl ${
              visibleActiveTab === tab.key
                ? "text-striking underline font-bold"
                : "text-gray-400 hover:text-striking"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-visible">
        {tabContent[visibleActiveTab]}
      </div>
    </div>
  );
}
