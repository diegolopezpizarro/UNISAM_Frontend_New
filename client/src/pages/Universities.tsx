import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { UniversityCard } from "@/components/UniversityCard";
import { FiltersBar } from "@/components/FiltersBar";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Universities() {
  const [filters, setFilters] = useState<string[]>([]);

  const { data: universities = [], isLoading } = useQuery({
    queryKey: ['/api/universities'],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-16">
            <p className="text-xl text-muted-foreground">Cargando universidades...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-page-title">
            Explora Universidades
          </h1>
          <p className="text-lg text-muted-foreground">
            Descubre las mejores universidades de España
          </p>
        </div>

        <div className="mb-8">
          <FiltersBar onFilterChange={setFilters} />
        </div>

        <div className="mb-6 bg-primary/10 border border-primary/20 rounded-lg p-4">
          <p className="text-sm text-center">
            💡 <strong>Tip:</strong> Haz el{" "}
            <Link href="/test">
              <span className="underline font-semibold text-primary cursor-pointer" data-testid="link-test-cta">
                Test de Compatibilidad
              </span>
            </Link>{" "}
            para ver tu % de match con cada universidad
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {universities.map((university) => (
            <UniversityCard key={university.id} university={university} />
          ))}
        </div>

        {universities.length === 0 && (
          <div className="text-center py-16">
            <p className="text-xl text-muted-foreground mb-4">
              No hay universidades publicadas aún
            </p>
            <Button variant="outline" onClick={() => setFilters([])} data-testid="button-clear-filters">
              Limpiar filtros
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
