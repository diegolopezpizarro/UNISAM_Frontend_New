interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

export function ProgressBar({ currentStep, totalSteps }: ProgressBarProps) {
  const progress = (currentStep / totalSteps) * 100;

  return (
    <div className="w-full" data-testid="progress-bar">
      <div className="flex justify-between items-center mb-2">
        <p className="text-sm font-medium" data-testid="text-progress-step">
          Paso {currentStep} de {totalSteps}
        </p>
        <p className="text-sm text-muted-foreground" data-testid="text-progress-percentage">
          {Math.round(progress)}%
        </p>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-300 rounded-full"
          style={{ width: `${progress}%` }}
          data-testid="progress-bar-fill"
        />
      </div>
    </div>
  );
}
