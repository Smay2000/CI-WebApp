import "./_group.css";
import { CardFrame } from "./_shared/CardDrawer";
import { backorderCard } from "./_shared/cards";

export function InsightCard() {
  return <CardFrame card={backorderCard} />;
}
