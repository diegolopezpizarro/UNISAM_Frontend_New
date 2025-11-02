import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Brain, Database, Shield, TrendingUp } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function Methodology() {
  const { user } = useAuth();
  const { data: contentPage, isLoading } = useQuery({
    queryKey: ['/api/content-pages/metodologia'],
  });
  
  const isStudent = !user?.role || (user.role !== "admin" && user.role !== "university_admin" && user.role !== "university_agent");

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-16">
            <p className="text-xl text-muted-foreground">Cargando...</p>
          </div>
        </div>
      </div>
    );
  }

  if (contentPage) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-page-title">
              {contentPage.title}
            </h1>
            {contentPage.subtitle && (
              <p className="text-lg text-muted-foreground">
                {contentPage.subtitle}
              </p>
            )}
          </div>
          <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: contentPage.bodyMdx || '' }} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-page-title">
            Nuestra Metodología
          </h1>
          <p className="text-lg text-muted-foreground">
            Cómo funciona nuestro algoritmo de matching universitario
          </p>
        </div>

        <div className="space-y-12">
          <section>
            <h2 className="text-2xl font-bold mb-4">¿Cómo calculamos tu % de match?</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Nuestro algoritmo de matching analiza múltiples dimensiones de tus preferencias y las compara con las características de cada universidad y programa. El resultado es un porcentaje de compatibilidad que te ayuda a tomar decisiones informadas.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              No se trata solo de números: consideramos tus intereses, estilo de vida, objetivos profesionales y circunstancias personales para ofrecerte recomendaciones verdaderamente personalizadas.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-6">Factores que analizamos</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <Brain className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-lg font-semibold mb-2">Intereses Académicos</h3>
                <p className="text-sm text-muted-foreground">
                  Analizamos tus áreas de interés y las emparejamos con la oferta académica, especializaciones y enfoque pedagógico de cada institución.
                </p>
              </Card>
              <Card className="p-6">
                <Database className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-lg font-semibold mb-2">Datos Objetivos</h3>
                <p className="text-sm text-muted-foreground">
                  Consideramos datos como nota de corte, precio, ubicación, idiomas de enseñanza, modalidad y requisitos de acceso para filtrar opciones realistas.
                </p>
              </Card>
              <Card className="p-6">
                <TrendingUp className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-lg font-semibold mb-2">Estilo de Vida</h3>
                <p className="text-sm text-muted-foreground">
                  Evaluamos tus preferencias sobre el tipo de campus, tamaño de ciudad, actividades extracurriculares y ambiente estudiantil.
                </p>
              </Card>
              <Card className="p-6">
                <Shield className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-lg font-semibold mb-2">Objetivos Profesionales</h3>
                <p className="text-sm text-muted-foreground">
                  Tenemos en cuenta la empleabilidad, red de contactos, programas de prácticas y oportunidades internacionales que ofrece cada institución.
                </p>
              </Card>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Fuentes de datos</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Nuestra base de datos se nutre de múltiples fuentes verificadas:
            </p>
            <ul className="space-y-2 text-muted-foreground ml-6">
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>Información oficial de universidades y centros de educación superior</span>
              </li>
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>Datos del Ministerio de Educación y organismos públicos</span>
              </li>
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>Rankings universitarios nacionales e internacionales</span>
              </li>
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>Opiniones y valoraciones de estudiantes actuales y graduados</span>
              </li>
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>Actualizaciones continuas para mantener la información al día</span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Privacidad y protección de datos</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Cumplimos estrictamente con el RGPD (Reglamento General de Protección de Datos). Tus respuestas y datos personales:
            </p>
            <ul className="space-y-2 text-muted-foreground ml-6">
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>Se utilizan exclusivamente para calcular tus resultados personalizados</span>
              </li>
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>Nunca se comparten con terceros sin tu consentimiento explícito</span>
              </li>
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>Se almacenan de forma segura y encriptada</span>
              </li>
              <li className="flex items-start gap-2">
                <span>•</span>
                <span>Puedes solicitar su eliminación en cualquier momento</span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">Mejora continua</h2>
            <p className="text-muted-foreground leading-relaxed">
              Nuestro algoritmo está en constante evolución. Analizamos el feedback de usuarios, incorporamos nuevos datos y refinamos nuestros criterios de matching para ofrecerte siempre las recomendaciones más precisas y útiles.
            </p>
          </section>

          {isStudent && (
            <div className="mt-12 p-8 bg-primary text-primary-foreground rounded-lg text-center">
              <h3 className="text-2xl font-bold mb-3">
                Descubre tu universidad ideal
              </h3>
              <p className="mb-6 opacity-90">
                Prueba nuestro test y obtén recomendaciones personalizadas en 8 minutos
              </p>
              <Link href="/test">
                <Button size="lg" variant="secondary" data-testid="button-cta-test">
                  Hacer el test ahora
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
