import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, SlidersHorizontal } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface Filter {
  id: string;
  label: string;
  category: string;
}

interface FiltersBarProps {
  onFilterChange?: (filters: string[]) => void;
}

export function FiltersBar({ onFilterChange }: FiltersBarProps) {
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);

  const filterOptions = [
    { id: "madrid", label: "Madrid", category: "Ciudad" },
    { id: "barcelona", label: "Barcelona", category: "Ciudad" },
    { id: "publica", label: "Pública", category: "Tipo" },
    { id: "privada", label: "Privada", category: "Tipo" },
    { id: "presencial", label: "Presencial", category: "Modalidad" },
    { id: "online", label: "Online", category: "Modalidad" },
    { id: "erasmus", label: "Erasmus+", category: "Extras" },
    { id: "housing", label: "Alojamiento", category: "Extras" },
  ];

  const toggleFilter = (filterId: string) => {
    const newFilters = selectedFilters.includes(filterId)
      ? selectedFilters.filter((id) => id !== filterId)
      : [...selectedFilters, filterId];
    setSelectedFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  const clearFilters = () => {
    setSelectedFilters([]);
    onFilterChange?.([]);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" data-testid="button-open-filters">
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filtros
              {selectedFilters.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {selectedFilters.length}
                </Badge>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Filtros</SheetTitle>
              <SheetDescription>
                Refina tu búsqueda según tus preferencias
              </SheetDescription>
            </SheetHeader>
            <div className="mt-6 space-y-6">
              {["Ciudad", "Tipo", "Modalidad", "Extras"].map((category) => (
                <div key={category} className="space-y-3">
                  <h4 className="font-semibold text-sm">{category}</h4>
                  <div className="space-y-2">
                    {filterOptions
                      .filter((f) => f.category === category)
                      .map((filter) => (
                        <div key={filter.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={filter.id}
                            checked={selectedFilters.includes(filter.id)}
                            onCheckedChange={() => toggleFilter(filter.id)}
                            data-testid={`checkbox-filter-${filter.id}`}
                          />
                          <Label htmlFor={filter.id} className="cursor-pointer">
                            {filter.label}
                          </Label>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
            {selectedFilters.length > 0 && (
              <Button
                variant="outline"
                className="w-full mt-6"
                onClick={clearFilters}
                data-testid="button-clear-filters"
              >
                Limpiar filtros
              </Button>
            )}
          </SheetContent>
        </Sheet>

        {selectedFilters.map((filterId) => {
          const filter = filterOptions.find((f) => f.id === filterId);
          return (
            <Badge
              key={filterId}
              variant="secondary"
              className="gap-1 pl-3 pr-2 py-1.5 cursor-pointer hover-elevate"
              data-testid={`badge-active-filter-${filterId}`}
            >
              {filter?.label}
              <X
                className="h-3 w-3"
                onClick={() => toggleFilter(filterId)}
              />
            </Badge>
          );
        })}
      </div>
    </div>
  );
}
