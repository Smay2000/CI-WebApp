import "./_group.css";
import { ClipsCard } from "./_shared/ClipsCard";

export function CardUnsaved() {
  return <ClipsCard initialStage="applied" initialDialog initialHover={false} />;
}
