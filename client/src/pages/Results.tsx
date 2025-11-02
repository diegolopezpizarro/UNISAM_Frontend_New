import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { MatchBadge } from "@/components/MatchBadge";
import { UniversityCard } from "@/components/UniversityCard";
import { Button } from "@/components/ui/button";
import { CompareDrawer } from "@/components/CompareDrawer";
import { ChatbotModal } from "@/components/ChatbotModal";
import { Share2, Save, MessageCircle, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import modernCampus from "@assets/generated_images/Modern_university_campus_exterior_9545a14a.png";
import historicCampus from "@assets/generated_images/Historic_university_building_facade_2d6aa889.png";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Results() {
  const [chatOpen, setChatOpen] = useState(false);
  const [cachedAnswers, setCachedAnswers] = useState<any>(null);
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  // Check for cached test answers in localStorage
  useEffect(() => {
    const cached = localStorage.getItem('unisam_test_answers');
    if (cached) {
      try {
        const data = JSON.parse(cached);
        setCachedAnswers(data);
      } catch (error) {
        console.error('Error parsing cached answers:', error);
      }
    }
  }, []);

  // Fetch latest test results with university recommendations
  const { data: testResult, isLoading, error } = useQuery({
    queryKey: ['/api/test-results/latest'],
    enabled: isAuthenticated,
  });

  // Check if we have test data from either source
  const hasTestData = testResult || cachedAnswers;

  // Get recommended universities from test result or use fallback data
  const topMatches = (testResult as any)?.recommendedUniversities || [
    {
      id: "complutense-madrid",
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
      id: "barcelona",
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
  ];

  // Calculate average match percentage
  const averageMatch = topMatches.length > 0
    ? Math.round(topMatches.reduce((sum: number, u: any) => sum + u.matchPercentage, 0) / topMatches.length)
    : 87;

  // Mutation to save all top universities as favorites
  const saveAllFavoritesMutation = useMutation({
    mutationFn: async () => {
      const promises = topMatches.map((uni: any) =>
        apiRequest("POST", "/api/favorites", {
          universityId: uni.id,
        })
      );
      return Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
      toast({
        title: "Universidades guardadas",
        description: `Hemos guardado ${topMatches.length} universidades en tus favoritos`,
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error al guardar",
        description: error.message || "No pudimos guardar las universidades",
      });
    },
  });

  const handleSave = () => {
    if (!isAuthenticated) {
      toast({
        title: "Inicia sesión para guardar",
        description: "Crea una cuenta para guardar tus resultados",
        variant: "destructive",
      });
      setLocation("/");
      return;
    }

    saveAllFavoritesMutation.mutate();
  };

  const handleShare = () => {
    toast({
      title: "Enlace copiado",
      description: "Comparte tus resultados con quien quieras",
    });
  };

  if (isLoading && !cachedAnswers) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Cargando tus resultados...</p>
        </div>
      </div>
    );
  }

  // Show empty state only if no data from either source
  if (!hasTestData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">No tienes resultados guardados</h2>
          <p className="text-muted-foreground mb-6">Completa el test de compatibilidad para ver tus universidades recomendadas</p>
          <Link href="/test">
            <Button>Hacer test</Button>
          </Link>
        </div>
      </div>
    );
  }
  
  // Show banner if using cached data (not authenticated or not synced)
  const showCacheBanner = cachedAnswers && (!isAuthenticated || (error && cachedAnswers && !cachedAnswers.synced));

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {showCacheBanner && (
          <div className="mb-6 p-4 bg-primary/10 border border-primary/20 rounded-lg text-center">
            <p className="font-medium text-primary">
              💾 Tus respuestas están guardadas localmente. 
              {!isAuthenticated ? (
                <> <Link href="/" className="underline font-semibold">Inicia sesión</Link> para guardarlas permanentemente.</>
              ) : (
                <> Estamos sincronizando tus resultados...</>
              )}
            </p>
          </div>
        )}
        
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-6" data-testid="text-results-title">
            ¡Tus resultados están listos!
          </h1>
          <MatchBadge percentage={averageMatch} size="lg" />
          <p className="text-lg text-muted-foreground mt-6 max-w-2xl mx-auto">
            Basándonos en tus respuestas, hemos encontrado las universidades que mejor se adaptan a ti
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-12">
          <CompareDrawer
            items={topMatches.slice(0, 2).map((u: any) => ({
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
            {topMatches.map((university: any) => (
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
