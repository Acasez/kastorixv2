import ActionBox from "../Actions/ActionBox";
import ActionCostDisplay from "../Actions/ActionCostDisplay";
import ActionIcon from "../Actions/ActionIcon";
import type { ChoiceItem } from "./ChoiceItem";

interface ChoiceTooltipProps {
  item: ChoiceItem;
  selectedChoice?: string;
}

export default function ChoiceTooltip({
  item,
  selectedChoice,
}: ChoiceTooltipProps) {
  const selectedChoiceItem = item.choiceOptions?.find(
    (choice) => choice.name === selectedChoice,
  );
  const hasActionsDetail = item.details?.some(
    (detail) => detail.label === "Actions",
  );

  return (
    <div className="w-96 max-w-[calc(100vw-2rem)] text-center">
      <h3 className="mb-2 text-base font-normal text-yellow-300 underline">
        {item.name}
      </h3>
      {!hasActionsDetail && item.actionIcons && item.actionIcons.length > 0 && (
        <p className="mb-1 flex justify-center">
          {item.actionIcons.map((icon, index) => (
            <ActionIcon icon={icon} key={`${item.name}-${index}`} />
          ))}
        </p>
      )}
      {item.details?.map((detail) => {
        if (detail.label === "Actions") {
          return (
            <p key={detail.label} className="whitespace-pre-line">
              <strong>{detail.label}:</strong>{" "}
              <ActionCostDisplay cost={detail.valueKey} traits={item.traits} />
            </p>
          );
        }

        return (
          <p key={detail.label} className="whitespace-pre-line">
            <strong>{detail.label}:</strong>{" "}
            {detail.italicFirstLine
              ? (() => {
                  const [firstLine, ...remainingLines] =
                    detail.valueKey.split("\n");
                  return (
                    <>
                      <span className="italic">{firstLine}</span>
                      {remainingLines.length > 0 &&
                        `\n${remainingLines.join("\n")}`}
                    </>
                  );
                })()
              : detail.valueKey}
          </p>
        );
      })}
      {selectedChoiceItem && (
        <div className="mt-2 border-t border-gray-600 pt-2">
          <h4 className="mb-1 font-semibold">{selectedChoiceItem.name}</h4>
          {selectedChoiceItem.details?.map((detail) => (
            <p
              key={`${selectedChoiceItem.name}-${detail.label}`}
              className="whitespace-pre-line"
            >
              {detail.label && <strong>{detail.label}: </strong>}
              {detail.valueKey}
            </p>
          ))}
        </div>
      )}
      {item.unlockedActions?.map((a) => (
        <ActionBox key={a.name} action={a} />
      ))}
    </div>
  );
}
