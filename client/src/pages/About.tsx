import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Target, Users, Lightbulb, Heart } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function About() {
  const { user } = useAuth();
  const { data: contentPage, isLoading } = useQuery({
    queryKey: ['/api/content-pages/sobre-unisam'],
  });
  
  const isStudent = !user?.role || (user.role !== "admin" && user.role !== "university_admin" && user.role !== "university_agent");

  const team = [
    { name: "Ana García", role: "CEO & Co-fundadora", initials: "AG" },
    { name: "Carlos Ruiz", role: "CTO & Co-fundador", initials: "CR" },
    { name: "María López", role: "Head of Data Science", initials: "ML" },
    { name: "David Sánchez", role: "Head of Product", initials: "DS" },
  ];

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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-page-title">
              {contentPage.title}
            </h1>
            {contentPage.subtitle && (
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-page-title">
            Sobre UNISAM
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Ayudamos a miles de estudiantes a encontrar su camino hacia la universidad ideal
          </p>
        </div>

        <div className="max-w-3xl mx-auto mb-16">
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-4">Nuestra historia</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              UNISAM nació de una necesidad real: hacer que el proceso de elección de universidad sea más simple, transparente y efectivo. Nuestros fundadores experimentaron de primera mano la ansiedad y confusión que rodea esta importante decisión.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Fundada en 2023, hemos ayudado a más de 12,000 estudiantes a descubrir su universidad ideal mediante nuestro innovador sistema de matching personalizado. Nuestra misión es clara: empoderar a cada estudiante con la información y herramientas necesarias para tomar decisiones informadas sobre su futuro.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-6">Nuestros valores</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <Target className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-lg font-semibold mb-2">Precisión</h3>
                <p className="text-sm text-muted-foreground">
                  Nos comprometemos a ofrecer datos precisos y actualizados para que puedas confiar en nuestras recomendaciones.
                </p>
              </Card>
              <Card className="p-6">
                <Users className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-lg font-semibold mb-2">Transparencia</h3>
                <p className="text-sm text-muted-foreground">
                  Creemos en la información clara y accesible. Sin letra pequeña, sin sorpresas.
                </p>
              </Card>
              <Card className="p-6">
                <Lightbulb className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-lg font-semibold mb-2">Innovación</h3>
                <p className="text-sm text-muted-foreground">
                  Mejoramos constantemente nuestras herramientas con tecnología de vanguardia y feedback de usuarios.
                </p>
              </Card>
              <Card className="p-6">
                <Heart className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-lg font-semibold mb-2">Empatía</h3>
                <p className="text-sm text-muted-foreground">
                  Entendemos que elegir universidad es estresante. Estamos aquí para hacerlo más fácil.
                </p>
              </Card>
            </div>
          </section>
        </div>

        <section className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-4">Nuestro equipo</h2>
            <p className="text-muted-foreground">
              Profesionales apasionados por la educación y la tecnología
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {team.map((member, index) => (
              <Card key={index} className="p-6 text-center" data-testid={`card-team-${index}`}>
                <div className="w-20 h-20 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  {member.initials}
                </div>
                <h3 className="font-semibold mb-1" data-testid="text-team-name">{member.name}</h3>
                <p className="text-sm text-muted-foreground" data-testid="text-team-role">{member.role}</p>
              </Card>
            ))}
          </div>
        </section>

        <div className="max-w-3xl mx-auto">
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-4">Nuestro impacto</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div>
                <p className="text-3xl font-bold text-primary mb-2">12,000+</p>
                <p className="text-sm text-muted-foreground">Estudiantes ayudados</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-primary mb-2">+1000</p>
                <p className="text-sm text-muted-foreground">Universidades</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-primary mb-2">+6000</p>
                <p className="text-sm text-muted-foreground">Grados disponibles</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-primary mb-2">4.8/5</p>
                <p className="text-sm text-muted-foreground">Valoración media</p>
              </div>
            </div>
          </section>

          {isStudent && (
            <div className="p-8 bg-primary text-primary-foreground rounded-lg text-center">
              <h3 className="text-2xl font-bold mb-3">
                Únete a miles de estudiantes
              </h3>
              <p className="mb-6 opacity-90">
                Descubre tu universidad ideal en solo 8 minutos
              </p>
              <Link href="/test">
                <Button size="lg" variant="secondary" data-testid="button-cta-test">
                  Comenzar ahora
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
