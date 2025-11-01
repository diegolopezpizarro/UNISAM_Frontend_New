import { useRoute, Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Clock, Euro, GraduationCap, Building2, BookOpen } from "lucide-react";

export default function DegreeDetail() {
  const [, params] = useRoute("/grado/:slug");

  const degree = {
    name: "Grado en Ingeniería Informática",
    university: "Universidad Complutense de Madrid",
    universitySlug: "complutense-madrid",
    category: "Ingeniería y Tecnología",
    duration: "4 años",
    estimatedPrice: "1.500€/año",
    gradeRequirement: "9.2",
    description: "El Grado en Ingeniería Informática proporciona una formación sólida en fundamentos teóricos y prácticos de la informática. Los estudiantes adquieren competencias en desarrollo de software, sistemas, redes, inteligencia artificial y ciberseguridad.",
    competencies: [
      "Desarrollo de software y aplicaciones",
      "Gestión de bases de datos",
      "Administración de redes y sistemas",
      "Inteligencia artificial y machine learning",
      "Ciberseguridad y protección de datos",
      "Desarrollo web y móvil",
    ],
    careerOpportunities: [
      "Desarrollador de software",
      "Ingeniero de sistemas",
      "Analista de datos",
      "Consultor IT",
      "Especialista en ciberseguridad",
      "Arquitecto de software",
    ],
    admission: {
      requirements: "Bachillerato en Ciencias y Tecnología o equivalente",
      exams: "Selectividad (EvAU) con ponderación en Matemáticas y Física",
      deadline: "Julio 2024",
    },
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-card border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-4">
            <Link href="/grados">
              <span className="text-sm text-muted-foreground hover:text-foreground cursor-pointer" data-testid="link-back">
                ← Volver a grados
              </span>
            </Link>
          </div>
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-3" data-testid="text-degree-name">
                {degree.name}
              </h1>
              <div className="flex items-center gap-2 text-muted-foreground mb-4">
                <Building2 className="h-4 w-4" />
                <Link href={`/universidad/${degree.universitySlug}`}>
                  <span className="hover:underline cursor-pointer" data-testid="link-university">
                    {degree.university}
                  </span>
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge data-testid="badge-category">{degree.category}</Badge>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Link href="/test">
                <Button className="w-full md:w-auto" data-testid="button-take-test">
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
              <h2 className="text-2xl font-bold mb-4">Descripción</h2>
              <p className="text-muted-foreground leading-relaxed" data-testid="text-description">
                {degree.description}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">Competencias que adquirirás</h2>
              <Card className="p-6">
                <ul className="space-y-2">
                  {degree.competencies.map((competency, index) => (
                    <li key={index} className="flex items-start gap-2" data-testid={`text-competency-${index}`}>
                      <BookOpen className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                      <span>{competency}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">Salidas profesionales</h2>
              <Card className="p-6">
                <ul className="space-y-2">
                  {degree.careerOpportunities.map((career, index) => (
                    <li key={index} className="flex items-start gap-2" data-testid={`text-career-${index}`}>
                      <GraduationCap className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                      <span>{career}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">Requisitos de admisión</h2>
              <Card className="p-6 space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Requisitos académicos</h4>
                  <p className="text-muted-foreground" data-testid="text-admission-requirements">
                    {degree.admission.requirements}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Pruebas de acceso</h4>
                  <p className="text-muted-foreground" data-testid="text-admission-exams">
                    {degree.admission.exams}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Plazo de inscripción</h4>
                  <p className="text-muted-foreground" data-testid="text-admission-deadline">
                    {degree.admission.deadline}
                  </p>
                </div>
              </Card>
            </section>
          </div>

          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24">
              <h3 className="text-xl font-semibold mb-6">Datos clave</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Duración</p>
                    <p className="font-semibold" data-testid="text-duration">{degree.duration}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Euro className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Precio anual</p>
                    <p className="font-semibold" data-testid="text-price">{degree.estimatedPrice}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <GraduationCap className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Nota de corte</p>
                    <p className="font-semibold" data-testid="text-grade">{degree.gradeRequirement}</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
