import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepItemProps {
  icon: LucideIcon;
  title: string;
  description: string;
  stepNumber?: number;
  className?: string;
}

export function StepItem({ 
  icon: Icon, 
  title, 
  description, 
  stepNumber,
  className 
}: StepItemProps) {
  return (
    <div 
      className={cn("text-center space-y-3", className)}
      data-testid={`step-item-${stepNumber || title.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-2">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="text-muted-foreground text-base">{description}</p>
    </div>
  );
}
