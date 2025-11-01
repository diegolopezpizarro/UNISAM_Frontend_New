import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Euro, GraduationCap, Globe } from "lucide-react";
import { Link } from "wouter";

export interface University {
  id: string;
  name: string;
  slug: string;
  type: "pública" | "privada";
  city: string;
  imageUrl?: string;
  estimatedPrice: string;
  gradeRequirement: string;
  modalities: string[];
  languages: string[];
  matchPercentage?: number;
}

interface UniversityCardProps {
  university: University;
  showMatch?: boolean;
}

export function UniversityCard({ university, showMatch }: UniversityCardProps) {
  return (
    <Card className="overflow-hidden hover-elevate transition-all group" data-testid={`card-university-${university.slug}`}>
      <div className="aspect-video bg-muted relative overflow-hidden">
        {university.imageUrl && (
          <img
            src={university.imageUrl}
            alt={university.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        )}
        {showMatch && university.matchPercentage !== undefined && (
          <div className="absolute top-3 right-3 bg-primary text-primary-foreground px-3 py-1.5 rounded-full font-bold text-sm" data-testid="badge-match-percentage">
            {university.matchPercentage}% match
          </div>
        )}
      </div>
      <div className="p-5 space-y-4">
        <div>
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-semibold text-lg line-clamp-1" data-testid="text-university-name">
              {university.name}
            </h3>
            <Badge variant="secondary" data-testid="badge-university-type">{university.type}</Badge>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1" data-testid="text-university-city">
              <MapPin className="h-4 w-4" />
              {university.city}
            </span>
            <span className="flex items-center gap-1" data-testid="text-university-price">
              <Euro className="h-4 w-4" />
              {university.estimatedPrice}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
          <span className="flex items-center gap-1" data-testid="text-university-grade">
            <GraduationCap className="h-4 w-4" />
            Nota: {university.gradeRequirement}
          </span>
          {university.languages && university.languages.length > 0 && (
            <span className="flex items-center gap-1" data-testid="text-university-language">
              <Globe className="h-4 w-4" />
              {university.languages.join(", ")}
            </span>
          )}
        </div>
        {university.modalities && university.modalities.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {university.modalities.map((modality) => (
              <Badge key={modality} variant="outline" className="text-xs" data-testid={`badge-modality-${modality.toLowerCase()}`}>
                {modality}
              </Badge>
            ))}
          </div>
        )}
        <Link href={`/universidad/${university.slug}`}>
          <Button variant="outline" className="w-full" data-testid="button-view-university">
            Ver ficha completa
          </Button>
        </Link>
      </div>
    </Card>
  );
}
