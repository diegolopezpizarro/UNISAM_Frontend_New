import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TrendingUp, GraduationCap } from "lucide-react";

interface CardResultProps {
  universityName: string;
  matchPercentage: number;
  location?: string;
  cost?: string;
  scholarships?: string;
  imageUrl?: string;
  className?: string;
}

export function CardResult({
  universityName,
  matchPercentage,
  location,
  cost,
  scholarships,
  imageUrl,
  className,
}: CardResultProps) {
  return (
    <Card 
      className={cn(
        "overflow-hidden hover-elevate transition-all duration-300",
        "rounded-xl shadow-md",
        className
      )}
      data-testid={`card-result-${universityName.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {imageUrl && (
        <div className="h-40 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
          <img 
            src={imageUrl} 
            alt={universityName}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      {!imageUrl && (
        <div className="h-40 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
          <GraduationCap className="h-20 w-20 text-primary" />
        </div>
      )}
      
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg">{universityName}</CardTitle>
          <Badge 
            className="shrink-0 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100 font-bold"
            data-testid="badge-match-percentage"
          >
            <TrendingUp className="h-3 w-3 mr-1" />
            {matchPercentage}% match
          </Badge>
        </div>
        {location && (
          <p className="text-sm text-muted-foreground">{location}</p>
        )}
      </CardHeader>
      
      <CardContent className="pt-0 space-y-2">
        {cost && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Coste anual:</span>
            <span className="font-semibold">{cost}</span>
          </div>
        )}
        {scholarships && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Becas:</span>
            <span className="font-semibold text-green-700 dark:text-green-400">{scholarships}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
