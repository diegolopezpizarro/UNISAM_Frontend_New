import { cn } from "@/lib/utils";

interface ProgressBarDemoProps {
  currentStep: number;
  totalSteps: number;
  label?: string;
  className?: string;
}

export function ProgressBarDemo({ 
  currentStep, 
  totalSteps, 
  label,
  className 
}: ProgressBarDemoProps) {
  const percentage = (currentStep / totalSteps) * 100;
  
  return (
    <div className={cn("w-full max-w-md space-y-2", className)} data-testid="progress-bar-demo">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">
          {label || `Pregunta ${currentStep} de ${totalSteps}`}
        </span>
        <span className="font-semibold">{Math.round(percentage)}%</span>
      </div>
      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
        <div 
          className="h-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
