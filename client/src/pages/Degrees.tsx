import { useState } from "react";
import { DegreeCard } from "@/components/DegreeCard";
import { FiltersBar } from "@/components/FiltersBar";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Degrees() {
  const [filters, setFilters] = useState<string[]>([]);

  const degrees = [
    {
      id: "1",
      name: "Grado en Ingeniería Informática",
      slug: "ingenieria-informatica-ucm",
      university: "Universidad Complutense de Madrid",
      universitySlug: "complutense-madrid",
      category: "Ingeniería y Tecnología",
      duration: "4 años",
      estimatedPrice: "1.500€/año",
      gradeRequirement: "9.2",
    },
    {
      id: "2",
      name: "Grado en Administración y Dirección de Empresas",
      slug: "ade-ub",
      university: "Universidad de Barcelona",
      universitySlug: "barcelona",
      category: "Ciencias Sociales y Jurídicas",
      duration: "4 años",
      estimatedPrice: "1.800€/año",
      gradeRequirement: "8.5",
    },
    {
      id: "3",
      name: "Grado en Medicina",
      slug: "medicina-ucm",
      university: "Universidad Complutense de Madrid",
      universitySlug: "complutense-madrid",
      category: "Ciencias de la Salud",
      duration: "6 años",
      estimatedPrice: "2.000€/año",
      gradeRequirement: "12.5",
    },
    {
      id: "4",
      name: "Grado en Diseño Gráfico",
      slug: "diseno-grafico-upv",
      university: "Universidad Politécnica de Valencia",
      universitySlug: "upv",
      category: "Arte y Diseño",
      duration: "4 años",
      estimatedPrice: "1.400€/año",
      gradeRequirement: "7.8",
    },
    {
      id: "5",
      name: "Grado en Derecho",
      slug: "derecho-uc3m",
      university: "Universidad Carlos III de Madrid",
      universitySlug: "carlos-iii",
      category: "Ciencias Sociales y Jurídicas",
      duration: "4 años",
      estimatedPrice: "1.600€/año",
      gradeRequirement: "10.0",
    },
    {
      id: "6",
      name: "Grado en Psicología",
      slug: "psicologia-usal",
      university: "Universidad de Salamanca",
      universitySlug: "salamanca",
      category: "Ciencias de la Salud",
      duration: "4 años",
      estimatedPrice: "1.300€/año",
      gradeRequirement: "8.9",
    },
  ];

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-page-title">
            Explora Grados
          </h1>
          <p className="text-lg text-muted-foreground">
            Encuentra el programa académico perfecto para ti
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
            para ver tu % de match con cada grado
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {degrees.map((degree) => (
            <DegreeCard key={degree.id} degree={degree} />
          ))}
        </div>

        {degrees.length === 0 && (
          <div className="text-center py-16">
            <p className="text-xl text-muted-foreground mb-4">
              No se encontraron grados con estos filtros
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
