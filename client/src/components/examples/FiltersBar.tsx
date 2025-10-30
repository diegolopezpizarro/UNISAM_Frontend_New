import { FiltersBar } from "../FiltersBar";

export default function FiltersBarExample() {
  return (
    <div className="p-6">
      <FiltersBar onFilterChange={(filters) => console.log("Filters changed:", filters)} />
    </div>
  );
}
