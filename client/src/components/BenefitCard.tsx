import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface BenefitCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function BenefitCard({ icon: Icon, title, description }: BenefitCardProps) {
  return (
    <Card className="p-6 hover-elevate transition-all" data-testid={`card-benefit-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="flex flex-col items-center text-center gap-4">
        <div className="p-3 rounded-xl bg-primary/10">
          <Icon className="h-8 w-8 text-primary" />
        </div>
        <h3 className="text-xl font-semibold" data-testid="text-benefit-title">{title}</h3>
        <p className="text-muted-foreground" data-testid="text-benefit-description">{description}</p>
      </div>
    </Card>
  );
}
