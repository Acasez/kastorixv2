import { getCompactResistances } from "../../../utils/characterResistances";
import ResistanceMarker from "./ResistanceMarker";

interface ResistanceDisplayProps {
  resistances: Record<string, number>;
}

export default function ResistanceDisplay({
  resistances,
}: ResistanceDisplayProps) {
  return (
    <div className=" mb-2">
      <h1 className="text-striking text-center text-3xl underline mb-2">
        Resistances
      </h1>
      <div className="flex flex-wrap w-max max-w-120 gap-1">
        {Object.entries(getCompactResistances(resistances))
          .filter(([, value]) => value > 0)
          .map(([type, value]) => (
            <ResistanceMarker key={type} damageType={type} value={value} />
          ))}
      </div>
    </div>
  );
}
