import { Hero } from "@/components/Hero";
import { BenefitCard } from "@/components/BenefitCard";
import { Testimonial } from "@/components/Testimonial";
import { KPIBar } from "@/components/KPIBar";
import { PostCard } from "@/components/PostCard";
import { Target, Euro, Zap, CheckCircle2, TrendingUp, Users } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import femaleAvatar from "@assets/generated_images/Female_student_testimonial_portrait_6c28e50e.png";
import maleAvatar from "@assets/generated_images/Male_student_testimonial_portrait_da9fa038.png";
import libraryImage from "@assets/generated_images/University_library_study_space_1aceafac.png";

export default function Home() {
  const blogPosts = [
    {
      id: "1",
      title: "Cómo elegir la universidad adecuada: 7 factores clave",
      slug: "como-elegir-universidad",
      description: "Descubre los aspectos más importantes a considerar al seleccionar tu futura universidad.",
      category: "Guías",
      date: "15 Mar 2024",
      readTime: "5 min",
      coverImage: libraryImage,
    },
    {
      id: "2",
      title: "Becas universitarias en España: Guía completa 2024",
      slug: "becas-universitarias-espana",
      description: "Todo lo que necesitas saber sobre becas, ayudas y financiación para tu carrera universitaria.",
      category: "Becas",
      date: "10 Mar 2024",
      readTime: "8 min",
    },
    {
      id: "3",
      title: "Las mejores ciudades universitarias de España",
      slug: "mejores-ciudades-universitarias",
      description: "Exploramos las ciudades españolas con mejor ambiente estudiantil y calidad de vida.",
      category: "Ciudades",
      date: "5 Mar 2024",
      readTime: "6 min",
    },
  ];

  return (
    <div className="flex flex-col">
      <Hero />

      <section className="py-16 md:py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Cómo funciona
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Encontrar tu universidad ideal es más fácil de lo que piensas
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
                <span className="text-2xl font-bold">1</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Haz el test</h3>
              <p className="text-muted-foreground">
                Responde preguntas sobre tus intereses, preferencias y objetivos en 8 minutos
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
                <span className="text-2xl font-bold">2</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Recibe tu % de match</h3>
              <p className="text-muted-foreground">
                Obtén resultados personalizados con porcentajes de compatibilidad reales
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
                <span className="text-2xl font-bold">3</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Compara y guarda</h3>
              <p className="text-muted-foreground">
                Compara hasta 3 opciones, guarda tus favoritas y toma la mejor decisión
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Por qué UNISAM
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Diseñado para facilitar una de las decisiones más importantes de tu vida
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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
        </div>
      </section>

      <KPIBar />

      <section className="py-16 md:py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Lo que dicen nuestros usuarios
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Miles de estudiantes ya han encontrado su camino con UNISAM
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Testimonial
              name="María García"
              city="Madrid"
              text="UNISAM me ayudó a encontrar la universidad perfecta en solo 10 minutos. El test es muy completo y los resultados fueron super precisos."
              rating={5}
              avatarUrl={femaleAvatar}
            />
            <Testimonial
              name="Carlos Ruiz"
              city="Barcelona"
              text="Increíble herramienta. Me ahorró muchísimo tiempo comparando opciones y pude tomar una decisión informada sobre mi futuro."
              rating={5}
              avatarUrl={maleAvatar}
            />
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Recursos útiles
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Lee nuestras guías para tomar las mejores decisiones sobre tu futuro
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {blogPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/blog">
              <Button variant="outline" size="lg" data-testid="button-view-blog">
                Ver todos los artículos
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Nuestra metodología
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Nuestro algoritmo analiza múltiples factores para ofrecerte los resultados más precisos: tus intereses académicos, preferencias de estilo de vida, presupuesto, ubicación preferida y objetivos profesionales.
          </p>
          <Link href="/metodologia">
            <Button variant="outline" size="lg" data-testid="button-view-methodology">
              Conoce más sobre nuestra metodología
            </Button>
          </Link>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            ¿Listo para encontrar tu universidad ideal?
          </h2>
          <p className="text-lg mb-8 opacity-90">
            Únete a miles de estudiantes que ya han descubierto su camino
          </p>
          <Link href="/test">
            <Button size="lg" variant="secondary" className="text-lg px-8 py-6 h-auto" data-testid="button-cta-final">
              Comenzar el test ahora
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
