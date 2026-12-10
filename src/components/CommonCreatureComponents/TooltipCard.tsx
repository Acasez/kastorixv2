import type { KeyboardEvent, MouseEvent, ReactNode } from "react";
import Tooltip from "../Tooltip";

type TooltipCardProps = {
  name: string;
  content: ReactNode;
  children: ReactNode;
  className: string;
  onActivate?: () => void;
  onRemove?: () => void;
  ariaLabel?: string;
};

export default function TooltipCard({
  name,
  content,
  children,
  className,
  onActivate,
  onRemove,
  ariaLabel,
}: TooltipCardProps) {
  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    onActivate?.();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    if (
      event.target !== event.currentTarget &&
      (event.target as HTMLElement).closest("button")
    ) {
      return;
    }
    onActivate?.();
  };

  const handleContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    if ((event.target as HTMLElement).closest("button")) return;
    onRemove?.();
  };

  return (
    <Tooltip content={content} contentClassName="whitespace-normal">
      <div
        role={onActivate ? "button" : undefined}
        tabIndex={onActivate ? 0 : undefined}
        onClick={onActivate ? handleClick : undefined}
        onKeyDown={onActivate ? handleKeyDown : undefined}
        onContextMenu={onRemove ? handleContextMenu : undefined}
        aria-label={ariaLabel ?? (onActivate ? name : undefined)}
        className={className}
      >
        {children}
      </div>
    </Tooltip>
  );
}
