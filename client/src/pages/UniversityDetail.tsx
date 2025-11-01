import { useRoute, Link, useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Gallery } from "@/components/Gallery";
import { Testimonial } from "@/components/Testimonial";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { MapPin, Euro, GraduationCap, Globe, Calendar, Users, Home, Award, MessageCircle } from "lucide-react";
import modernCampus from "@assets/generated_images/Modern_university_campus_exterior_9545a14a.png";
import historicCampus from "@assets/generated_images/Historic_university_building_facade_2d6aa889.png";
import library from "@assets/generated_images/University_library_study_space_1aceafac.png";
import heroImage from "@assets/generated_images/Hero_students_collaboration_campus_d79539e6.png";
import femaleAvatar from "@assets/generated_images/Female_student_testimonial_portrait_6c28e50e.png";

// University data catalog - TODO: Replace with API call when backend is ready
const UNIVERSITIES: Record<string, any> = {
  ucm: {
    id: 1,
    slug: "ucm",
    name: "Universidad Complutense de Madrid",
    type: "pública",
    city: "Madrid",
    neighborhood: "Ciudad Universitaria",
    description: "La Universidad Complutense de Madrid es una de las universidades más antiguas y prestigiosas de España, con una rica historia que se remonta al siglo XIII. Ofrece una amplia variedad de programas académicos y cuenta con instalaciones de primer nivel.",
    images: [modernCampus, historicCampus, library, heroImage],
    estimatedPrice: "1.500€/año",
    gradeRequirement: "8.5",
    modalities: ["Presencial", "Semipresencial"],
    languages: ["Español", "Inglés"],
    programs: 80,
    students: 76000,
    foundedYear: 1293,
    erasmus: true,
    housing: true,
    sports: true,
    ranking: "Top 10 España",
    scholarships: ["Beca General del Ministerio", "Becas propias UCM", "Ayudas al estudio"],
    reviews: [
      {
        name: "Ana Martínez",
        city: "Madrid",
        text: "Excelente universidad con profesores muy preparados. Las instalaciones son modernas y el ambiente estudiantil es increíble.",
        rating: 5,
        avatarUrl: femaleAvatar,
      },
      {
        name: "David López",
        city: "Toledo",
        text: "Gran experiencia universitaria. La oferta de grados es muy amplia y hay muchas oportunidades de prácticas.",
        rating: 4,
      },
    ],
  },
};

export default function UniversityDetail() {
  const [, params] = useRoute("/universidad/:slug");
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Get university data from slug - dynamically selects the correct university
  const slug = params?.slug || "ucm";
  const university = UNIVERSITIES[slug];

  // Handle university not found
  if (!university) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-8 text-center">
            <h1 className="text-2xl font-bold mb-2">Universidad no encontrada</h1>
            <p className="text-muted-foreground mb-6">
              No pudimos encontrar información sobre esta universidad
            </p>
            <Button asChild>
              <Link href="/universidades">
                <span className="cursor-pointer">Ver todas las universidades</span>
              </Link>
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  // Contact university mutation
  const contactUniversityMutation = useMutation({
    mutationFn: async () => {
      // Create a lead (expects string universityId - uses slug)
      const leadRes = await apiRequest("POST", "/api/leads", {
        universityId: university.slug,
      });
      const lead = await leadRes.json();

      // Create a conversation (expects integer universityId - uses database ID)
      const convRes = await apiRequest("POST", "/api/conversations", {
        universityId: university.id,
        subject: `Consulta sobre ${university.name}`,
      });
      const conversation = await convRes.json();

      return { lead, conversation };
    },
    onSuccess: () => {
      toast({
        title: "¡Contacto iniciado!",
        description: "Ya puedes conversar con la universidad en tu bandeja de mensajes",
      });
      setLocation("/mensajes");
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo contactar con la universidad",
      });
    },
  });

  const handleContact = () => {
    if (!isAuthenticated) {
      toast({
        title: "Inicia sesión",
        description: "Debes iniciar sesión para contactar con universidades",
      });
      window.location.href = "/api/login";
      return;
    }
    contactUniversityMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-card border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-4">
            <Link href="/universidades">
              <span className="text-sm text-muted-foreground hover:text-foreground cursor-pointer" data-testid="link-back">
                ← Volver a universidades
              </span>
            </Link>
          </div>
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-3" data-testid="text-university-name">
                {university.name}
              </h1>
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge data-testid="badge-type">{university.type}</Badge>
                {university.modalities.map((mod) => (
                  <Badge key={mod} variant="secondary" data-testid={`badge-modality-${mod.toLowerCase()}`}>
                    {mod}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span data-testid="text-location">{university.city}, {university.neighborhood}</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Button
                onClick={handleContact}
                disabled={contactUniversityMutation.isPending}
                className="w-full md:w-auto"
                data-testid="button-contact-university"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                {contactUniversityMutation.isPending ? "Contactando..." : "Contactar universidad"}
              </Button>
              <Link href="/test">
                <Button variant="outline" className="w-full md:w-auto" data-testid="button-take-test">
                  Hacer Test para ver tu ajuste
                </Button>
              </Link>
              <Button variant="outline" className="w-full md:w-auto" data-testid="button-save">
                Guardar
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h2 className="text-2xl font-bold mb-4">Galería</h2>
              <Gallery images={university.images} />
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">Sobre la universidad</h2>
              <p className="text-muted-foreground leading-relaxed" data-testid="text-description">
                {university.description}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">Becas y financiación</h2>
              <Card className="p-6">
                <ul className="space-y-2">
                  {university.scholarships.map((scholarship, index) => (
                    <li key={index} className="flex items-start gap-2" data-testid={`text-scholarship-${index}`}>
                      <Award className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                      <span>{scholarship}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">Opiniones de estudiantes</h2>
              <div className="space-y-4">
                {university.reviews.map((review, index) => (
                  <Testimonial key={index} {...review} />
                ))}
              </div>
            </section>
          </div>

          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24">
              <h3 className="text-xl font-semibold mb-6">Datos clave</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Euro className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Precio anual</p>
                    <p className="font-semibold" data-testid="text-price">{university.estimatedPrice}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <GraduationCap className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Nota de corte</p>
                    <p className="font-semibold" data-testid="text-grade">{university.gradeRequirement}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Globe className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Idiomas</p>
                    <p className="font-semibold" data-testid="text-languages">{university.languages.join(", ")}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Fundada</p>
                    <p className="font-semibold" data-testid="text-founded">{university.foundedYear}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Estudiantes</p>
                    <p className="font-semibold" data-testid="text-students">{university.students.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Award className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Ranking</p>
                    <p className="font-semibold" data-testid="text-ranking">{university.ranking}</p>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-6 border-t space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Programa Erasmus+</span>
                  <Badge variant={university.erasmus ? "default" : "secondary"} data-testid="badge-erasmus">
                    {university.erasmus ? "Sí" : "No"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Alojamiento</span>
                  <Badge variant={university.housing ? "default" : "secondary"} data-testid="badge-housing">
                    {university.housing ? "Disponible" : "No"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Instalaciones deportivas</span>
                  <Badge variant={university.sports ? "default" : "secondary"} data-testid="badge-sports">
                    {university.sports ? "Sí" : "No"}
                  </Badge>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
