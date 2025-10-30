import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Scale, X } from "lucide-react";

interface CompareItem {
  id: string;
  name: string;
  type: string;
  city: string;
  price: string;
  gradeRequirement: string;
  matchPercentage?: number;
}

interface CompareDrawerProps {
  items?: CompareItem[];
}

export function CompareDrawer({ items = [] }: CompareDrawerProps) {
  const [compareList, setCompareList] = useState<CompareItem[]>(items);

  const removeItem = (id: string) => {
    setCompareList(compareList.filter((item) => item.id !== id));
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" data-testid="button-compare">
          <Scale className="h-4 w-4 mr-2" />
          Comparar ({compareList.length})
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Comparar opciones</SheetTitle>
          <SheetDescription>
            Selecciona hasta 3 opciones para comparar lado a lado
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-4">
          {compareList.length === 0 ? (
            <p className="text-center text-muted-foreground py-8" data-testid="text-compare-empty">
              No hay elementos para comparar
            </p>
          ) : (
            compareList.map((item) => (
              <div
                key={item.id}
                className="border rounded-lg p-4 space-y-3"
                data-testid={`compare-item-${item.id}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1" data-testid="text-compare-item-name">{item.name}</h4>
                    <p className="text-sm text-muted-foreground" data-testid="text-compare-item-city">
                      {item.city}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => removeItem(item.id)}
                    data-testid={`button-remove-compare-${item.id}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tipo:</span>
                    <Badge variant="secondary" data-testid="badge-compare-type">{item.type}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Precio:</span>
                    <span className="font-medium" data-testid="text-compare-price">{item.price}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Nota corte:</span>
                    <span className="font-medium" data-testid="text-compare-grade">{item.gradeRequirement}</span>
                  </div>
                  {item.matchPercentage !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Match:</span>
                      <span className="font-bold text-primary" data-testid="text-compare-match">
                        {item.matchPercentage}%
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
