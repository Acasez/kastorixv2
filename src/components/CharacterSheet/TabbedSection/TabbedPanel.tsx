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
    { label: "Recovery", key: "Recovery" },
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
    <div className="flex flex-col bg-gray-700 border-x-2 rounded-lg w-323">
      {/* Tab Headers */}
      <div className="flex flex-row m-1 gap-5 border-b-3 border-striking">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`text-3xl text-center mb-2 ${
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
