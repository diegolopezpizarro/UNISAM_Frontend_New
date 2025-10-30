import { UniversityCard } from "../UniversityCard";
import modernCampus from "@assets/generated_images/Modern_university_campus_exterior_9545a14a.png";

export default function UniversityCardExample() {
  const university = {
    id: "1",
    name: "Universidad Complutense de Madrid",
    slug: "complutense-madrid",
    type: "pública" as const,
    city: "Madrid",
    imageUrl: modernCampus,
    estimatedPrice: "1.500€/año",
    gradeRequirement: "8.5",
    modalities: ["Presencial", "Semipresencial"],
    languages: ["Español", "Inglés"],
    matchPercentage: 87,
  };

  return (
    <div className="max-w-sm p-6">
      <UniversityCard university={university} showMatch />
    </div>
  );
}
