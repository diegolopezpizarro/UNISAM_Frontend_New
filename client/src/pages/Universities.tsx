import { useState } from "react";
import { UniversityCard } from "@/components/UniversityCard";
import { FiltersBar } from "@/components/FiltersBar";
import modernCampus from "@assets/generated_images/Modern_university_campus_exterior_9545a14a.png";
import historicCampus from "@assets/generated_images/Historic_university_building_facade_2d6aa889.png";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Universities() {
  const [filters, setFilters] = useState<string[]>([]);

  const universities = [
    {
      id: "1",
      name: "Universidad Complutense de Madrid",
      slug: "complutense-madrid",
      type: "pública" as const,
      city: "Madrid",
      imageUrl: modernCampus,
      estimatedPrice: "1.500€/año",
      gradeRequirement: "8.5",
      modalities: ["Presencial", "Semipresencial"],
      languages: ["Español", "Inglés"],
    },
    {
      id: "2",
      name: "Universidad de Barcelona",
      slug: "barcelona",
      type: "pública" as const,
      city: "Barcelona",
      imageUrl: historicCampus,
      estimatedPrice: "1.800€/año",
      gradeRequirement: "8.8",
      modalities: ["Presencial"],
      languages: ["Español", "Catalán", "Inglés"],
    },
    {
      id: "3",
      name: "Universidad Carlos III de Madrid",
      slug: "carlos-iii",
      type: "pública" as const,
      city: "Madrid",
      estimatedPrice: "1.600€/año",
      gradeRequirement: "9.0",
      modalities: ["Presencial"],
      languages: ["Español", "Inglés"],
    },
    {
      id: "4",
      name: "Universidad Politécnica de Valencia",
      slug: "upv",
      type: "pública" as const,
      city: "Valencia",
      estimatedPrice: "1.400€/año",
      gradeRequirement: "8.2",
      modalities: ["Presencial", "Semipresencial"],
      languages: ["Español", "Valenciano"],
    },
    {
      id: "5",
      name: "IE University",
      slug: "ie-university",
      type: "privada" as const,
      city: "Madrid",
      estimatedPrice: "25.000€/año",
      gradeRequirement: "8.0",
      modalities: ["Presencial", "Online"],
      languages: ["Inglés", "Español"],
    },
    {
      id: "6",
      name: "Universidad de Salamanca",
      slug: "salamanca",
      type: "pública" as const,
      city: "Salamanca",
      estimatedPrice: "1.300€/año",
      gradeRequirement: "7.5",
      modalities: ["Presencial"],
      languages: ["Español"],
    },
  ];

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
              No se encontraron universidades con estos filtros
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
