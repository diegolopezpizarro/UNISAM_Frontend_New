import { DegreeCard } from "../DegreeCard";

export default function DegreeCardExample() {
  const degree = {
    id: "1",
    name: "Grado en Ingeniería Informática",
    slug: "ingenieria-informatica-ucm",
    university: "Universidad Complutense de Madrid",
    universitySlug: "complutense-madrid",
    category: "Ingeniería y Tecnología",
    duration: "4 años",
    estimatedPrice: "1.500€/año",
    gradeRequirement: "9.2",
    matchPercentage: 92,
  };

  return (
    <div className="max-w-sm p-6">
      <DegreeCard degree={degree} showMatch />
    </div>
  );
}
