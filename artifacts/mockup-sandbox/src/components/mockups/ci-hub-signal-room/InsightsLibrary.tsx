import "./_group.css";
import { LibraryView } from "./_shared/LibraryView";
import { Rail } from "./_shared/Shell";

export function InsightsLibrary() {
  return (
    <div className="sr">
      <Rail active="library" />
      <LibraryView />
    </div>
  );
}
