import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, Clock, Euro, GraduationCap } from "lucide-react";
import { Link } from "wouter";

export interface Degree {
  id: string;
  name: string;
  slug: string;
  university: string;
  universitySlug: string;
  category: string;
  duration: string;
  estimatedPrice: string;
  gradeRequirement: string;
  matchPercentage?: number;
}

interface DegreeCardProps {
  degree: Degree;
  showMatch?: boolean;
}

export function DegreeCard({ degree, showMatch }: DegreeCardProps) {
  return (
    <Card className="overflow-hidden hover-elevate transition-all p-5 space-y-4" data-testid={`card-degree-${degree.slug}`}>
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-lg line-clamp-2" data-testid="text-degree-name">
            {degree.name}
          </h3>
          {showMatch && degree.matchPercentage !== undefined && (
            <Badge className="bg-primary text-primary-foreground shrink-0" data-testid="badge-degree-match">
              {degree.matchPercentage}%
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground flex items-center gap-1" data-testid="text-degree-university">
          <Building2 className="h-4 w-4" />
          {degree.university}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary" data-testid="badge-degree-category">{degree.category}</Badge>
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">
        <span className="flex items-center gap-1" data-testid="text-degree-duration">
          <Clock className="h-4 w-4" />
          {degree.duration}
        </span>
        <span className="flex items-center gap-1" data-testid="text-degree-price">
          <Euro className="h-4 w-4" />
          {degree.estimatedPrice}
        </span>
        <span className="flex items-center gap-1 col-span-2" data-testid="text-degree-grade">
          <GraduationCap className="h-4 w-4" />
          Nota de corte: {degree.gradeRequirement}
        </span>
      </div>
      <Link href={`/grado/${degree.slug}`}>
        <Button variant="outline" className="w-full" data-testid="button-view-degree">
          Ver detalles
        </Button>
      </Link>
    </Card>
  );
}
