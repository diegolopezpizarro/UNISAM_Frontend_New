import { BenefitCard } from "../BenefitCard";
import { Target, Euro, Zap } from "lucide-react";

export default function BenefitCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
      <BenefitCard
        icon={Target}
        title="Matching personalizado"
        description="Algoritmo inteligente que analiza tus preferencias y te conecta con las opciones perfectas"
      />
      <BenefitCard
        icon={Euro}
        title="Becas y finanzas integradas"
        description="Información clara sobre costes, becas disponibles y opciones de financiación"
      />
      <BenefitCard
        icon={Zap}
        title="UX rápida y clara"
        description="Proceso simple de 8 minutos que te ahorra semanas de investigación"
      />
    </div>
  );
}
