import { useState } from "react";
import { MatchBadge } from "@/components/MatchBadge";
import { UniversityCard } from "@/components/UniversityCard";
import { Button } from "@/components/ui/button";
import { CompareDrawer } from "@/components/CompareDrawer";
import { ChatbotButton } from "@/components/ChatbotButton";
import { ChatbotModal } from "@/components/ChatbotModal";
import { Share2, Save, MessageCircle } from "lucide-react";
import { Link } from "wouter";
import modernCampus from "@assets/generated_images/Modern_university_campus_exterior_9545a14a.png";
import historicCampus from "@assets/generated_images/Historic_university_building_facade_2d6aa889.png";
import { useToast } from "@/hooks/use-toast";

export default function Results() {
  const [chatOpen, setChatOpen] = useState(false);
  const { toast } = useToast();

  const topMatches = [
    {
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
    },
    {
      id: "2",
      name: "Universidad de Barcelona",
      slug: "barcelona",
      type: "pública" as const,
      city: "Barcelona",
      imageUrl: historicCampus,
      estimatedPrice: "1.800€/año",
      gradeRequirement: "8.8",
      modalities: ["Presencial"],
      languages: ["Español", "Catalán", "Inglés"],
      matchPercentage: 82,
    },
    {
      id: "3",
      name: "Universidad Carlos III de Madrid",
      slug: "carlos-iii",
      type: "pública" as const,
      city: "Madrid",
      estimatedPrice: "1.600€/año",
      gradeRequirement: "9.0",
      modalities: ["Presencial"],
      languages: ["Español", "Inglés"],
      matchPercentage: 78,
    },
    {
      id: "4",
      name: "Universidad Politécnica de Valencia",
      slug: "upv",
      type: "pública" as const,
      city: "Valencia",
      estimatedPrice: "1.400€/año",
      gradeRequirement: "8.2",
      modalities: ["Presencial", "Semipresencial"],
      languages: ["Español", "Valenciano"],
      matchPercentage: 75,
    },
    {
      id: "5",
      name: "IE University",
      slug: "ie-university",
      type: "privada" as const,
      city: "Madrid",
      estimatedPrice: "25.000€/año",
      gradeRequirement: "8.0",
      modalities: ["Presencial", "Online"],
      languages: ["Inglés", "Español"],
      matchPercentage: 71,
    },
  ];

  const handleSave = () => {
    toast({
      title: "Resultados guardados",
      description: "Podrás acceder a ellos desde tu cuenta",
    });
  };

  const handleShare = () => {
    toast({
      title: "Enlace copiado",
      description: "Comparte tus resultados con quien quieras",
    });
  };

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-6" data-testid="text-results-title">
            ¡Tus resultados están listos!
          </h1>
          <MatchBadge percentage={87} size="lg" />
          <p className="text-lg text-muted-foreground mt-6 max-w-2xl mx-auto">
            Basándonos en tus respuestas, hemos encontrado las universidades que mejor se adaptan a ti
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-12">
          <CompareDrawer
            items={topMatches.slice(0, 2).map(u => ({
              id: u.id,
              name: u.name,
              type: u.type === "pública" ? "Pública" : "Privada",
              city: u.city,
              price: u.estimatedPrice,
              gradeRequirement: u.gradeRequirement,
              matchPercentage: u.matchPercentage,
            }))}
          />
          <Button variant="outline" onClick={handleSave} data-testid="button-save-results">
            <Save className="h-4 w-4 mr-2" />
            Guardar resultados
          </Button>
          <Button variant="outline" onClick={handleShare} data-testid="button-share-results">
            <Share2 className="h-4 w-4 mr-2" />
            Compartir
          </Button>
          <Button variant="outline" onClick={() => setChatOpen(true)} data-testid="button-chat-ia">
            <MessageCircle className="h-4 w-4 mr-2" />
            Habla con UNISAM (IA)
          </Button>
        </div>

        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Top 5 universidades para ti</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {topMatches.map((university) => (
              <UniversityCard
                key={university.id}
                university={university}
                showMatch
              />
            ))}
          </div>
        </div>

        <div className="bg-card p-8 rounded-lg text-center border">
          <h3 className="text-xl font-semibold mb-3">
            ¿Quieres explorar más opciones?
          </h3>
          <p className="text-muted-foreground mb-6">
            Usa nuestros filtros avanzados para refinar tu búsqueda
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/universidades">
              <Button variant="outline" data-testid="button-explore-universities">
                Explorar universidades
              </Button>
            </Link>
            <Link href="/grados">
              <Button variant="outline" data-testid="button-explore-degrees">
                Explorar grados
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <ChatbotModal open={chatOpen} onOpenChange={setChatOpen} />
    </div>
  );
}
