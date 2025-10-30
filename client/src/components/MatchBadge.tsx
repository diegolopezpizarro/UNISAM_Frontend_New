import { cn } from "@/lib/utils";

interface MatchBadgeProps {
  percentage: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function MatchBadge({ percentage, size = "md", className }: MatchBadgeProps) {
  const sizeClasses = {
    sm: "text-2xl",
    md: "text-4xl md:text-5xl",
    lg: "text-5xl md:text-6xl lg:text-7xl",
  };

  const getColor = (pct: number) => {
    if (pct >= 75) return "text-green-600";
    if (pct >= 50) return "text-primary";
    return "text-muted-foreground";
  };

  return (
    <div className={cn("text-center", className)} data-testid="match-badge">
      <div className={cn("font-extrabold", sizeClasses[size], getColor(percentage))} data-testid="text-match-percentage">
        {percentage}%
      </div>
      <p className="text-sm md:text-base text-muted-foreground font-medium" data-testid="text-match-label">
        Compatibilidad
      </p>
    </div>
  );
}
