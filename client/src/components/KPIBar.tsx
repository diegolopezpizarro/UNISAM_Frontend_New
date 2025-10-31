import { Users, GraduationCap, Building2, Star } from "lucide-react";

export function KPIBar() {
  const kpis = [
    { icon: Users, label: "Estudiantes", value: "+12,000" },
    { icon: GraduationCap, label: "Grados", value: "+6000" },
    { icon: Building2, label: "Universidades", value: "+1000" },
    { icon: Star, label: "Valoración", value: "4.8/5" },
  ];

  return (
    <div className="bg-card border-y py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {kpis.map((kpi, index) => (
            <div key={index} className="text-center" data-testid={`kpi-${kpi.label.toLowerCase()}`}>
              <kpi.icon className="h-8 w-8 mx-auto mb-2 text-primary" />
              <p className="text-2xl md:text-3xl font-bold mb-1" data-testid="text-kpi-value">{kpi.value}</p>
              <p className="text-sm text-muted-foreground" data-testid="text-kpi-label">{kpi.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
