import { ButtonPrimary } from "@/components/ButtonPrimary";
import { CardResult } from "@/components/CardResult";
import { StepItem } from "@/components/StepItem";
import { ProgressBarDemo } from "@/components/ProgressBarDemo";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ArrowRight, 
  CheckCircle2, 
  TrendingUp, 
  Target, 
  Users,
  AlertCircle,
  Sparkles,
  Clock
} from "lucide-react";
import { Link } from "wouter";
import { useEffect, useState } from "react";
import campusImage from "@assets/generated_images/Modern_university_campus_exterior_9545a14a.png";
import femaleAvatar from "@assets/generated_images/Female_student_testimonial_portrait_6c28e50e.png";

export default function Home() {
  const [currentProgress, setCurrentProgress] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentProgress((prev) => (prev === 8 ? 1 : prev + 1));
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="flex flex-col">
      {/* BEAT 1: PROBLEMA (0-6s) */}
      <section 
        id="problema" 
        className="relative min-h-[80vh] flex items-center justify-center bg-gradient-to-b from-background to-card overflow-hidden"
      >
        {/* Visual: collage difuminado de opciones */}
        <div className="absolute inset-0 opacity-20 blur-sm">
          <div className="grid grid-cols-3 gap-4 p-8">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="bg-muted h-32 rounded-lg animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
          </div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-20">
          <div className="inline-flex items-center gap-2 bg-primary/5 text-primary px-5 py-2.5 rounded-full mb-8 border border-primary/10 shadow-sm backdrop-blur-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>
            <span className="font-semibold text-sm tracking-wide">Tu futuro universitario empieza aquí</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-10 leading-tight" data-testid="text-problema-title">
            Demasiadas opciones.
            <br />
            <span className="text-muted-foreground">Miedo a equivocarte.</span>
          </h1>
          
          <p 
            className="text-[20px] mb-12 max-w-3xl mx-auto leading-[1.4]"
            style={{ 
              color: '#374151',
              letterSpacing: '0.2px'
            }}
          >
            Más de 1000 centros universitarios y 6000 grados en España. ¿Por dónde empezar?
          </p>

          <Link 
            href="/test"
            className="hero-cta-button text-[22px] font-semibold px-8 py-6 rounded-xl text-white transition-all duration-300 inline-flex items-center gap-3 no-underline cursor-pointer"
            style={{
              backgroundColor: '#2563EB',
              boxShadow: '0px 4px 12px rgba(37, 99, 235, 0.4)',
            }}
            data-testid="button-hero-cta-main"
          >
            Descubre tu universidad
            <ArrowRight className="h-6 w-6" />
          </Link>
        </div>
      </section>

      {/* BEAT 2: SOLUCIÓN (6-18s) - Demo del test */}
      <section 
        id="solucion" 
        className="py-20 md:py-32 bg-background"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
              <Sparkles className="h-5 w-5" />
              <span className="font-medium">Tu camino claro en menos de 7 minutos</span>
            </div>
            
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Haz el test → Recibe tu match
            </h2>
            
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-12">
              Responde 8 preguntas simples y descubre tus mejores opciones
            </p>
          </div>

          {/* Demo interactiva del test */}
          <div className="max-w-2xl mx-auto">
            <Card className="p-8 shadow-xl border-2 border-primary/20">
              <CardContent className="space-y-8 p-0">
                <ProgressBarDemo currentStep={currentProgress} totalSteps={8} />
                
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold">
                    ¿Qué tipo de ambiente universitario prefieres?
                  </h3>
                  
                  <div className="space-y-3">
                    {[
                      "Ciudad grande con muchas oportunidades",
                      "Campus universitario tradicional",
                      "Ciudad mediana con buen equilibrio",
                      "Cerca de casa"
                    ].map((option, idx) => (
                      <button
                        key={idx}
                        className="w-full text-left p-4 rounded-lg border-2 border-border hover:border-primary hover:bg-primary/5 transition-all hover-elevate"
                        data-testid={`demo-option-${idx}`}
                      >
                        <span className="font-medium">{option}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>Tiempo estimado: menos de 7 minutos</span>
                </div>
              </CardContent>
            </Card>

            <div className="text-center mt-8">
              <Link href="/test">
                <ButtonPrimary className="text-lg px-8" data-testid="button-iniciar-test">
                  Iniciar mi test ahora
                  <ArrowRight className="h-5 w-5" />
                </ButtonPrimary>
              </Link>
            </div>
          </div>

          {/* Mini pasos */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
            <StepItem
              icon={CheckCircle2}
              title="Haz el test"
              description="Menos de 7 minutos"
              stepNumber={1}
            />
            <StepItem
              icon={TrendingUp}
              title="Recibe tu match"
              description="Tu % personalizado"
              stepNumber={2}
            />
            <StepItem
              icon={Target}
              title="Decide con claridad"
              description="Compara y elige"
              stepNumber={3}
            />
          </div>
        </div>
      </section>

      {/* BEAT 3: CONFIANZA (18-26s) - Social proof */}
      <section 
        id="confianza" 
        className="py-16 md:py-24 bg-primary/5 border-y"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-3xl md:text-4xl font-bold text-foreground mb-8">
              <Users className="inline-block h-10 w-10 mr-3 text-primary" />
              +12.000 estudiantes confían en UNISAM
            </p>
          </div>

          {/* Testimonio ultra breve */}
          <div className="max-w-2xl mx-auto">
            <Card className="p-6 shadow-lg">
              <CardContent className="p-0">
                <div className="flex items-start gap-4">
                  <img 
                    src={femaleAvatar} 
                    alt="María García"
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold">María García</span>
                      <span className="text-sm text-muted-foreground">• Madrid</span>
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className="text-yellow-500">★</span>
                        ))}
                      </div>
                    </div>
                    <p className="text-lg italic">
                      "Encontré mi universidad perfecta en minutos"
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pre-CTA: "¿Listo para tu match?" */}
      <section className="py-8 bg-gradient-to-b from-primary/5 to-background">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            ¿Listo para tu match?
          </h2>
        </div>
      </section>

      {/* BEAT 4: RESULTADO + CTA (26-40s) - Preview de resultados */}
      <section 
        id="resultado" 
        className="py-20 md:py-32 bg-background"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Así se verán tus resultados
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Recibe un % de match personalizado con cada universidad
            </p>
          </div>

          {/* Mock de resultados con CardResult */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <CardResult
              universityName="Universidad Complutense Madrid"
              matchPercentage={94}
              location="Madrid"
              cost="1.500€/año"
              scholarships="Disponibles"
              imageUrl={campusImage}
            />
            <CardResult
              universityName="Universidad de Barcelona"
              matchPercentage={89}
              location="Barcelona"
              cost="1.800€/año"
              scholarships="Becas 70%"
            />
            <CardResult
              universityName="Universidad de Valencia"
              matchPercentage={87}
              location="Valencia"
              cost="1.200€/año"
              scholarships="Disponibles"
            />
          </div>

          {/* CTA Final con micro-beneficio */}
          <div className="text-center space-y-6">
            <div className="inline-flex flex-col items-center gap-4 p-8 bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl border-2 border-primary/20">
              <h3 className="text-2xl md:text-3xl font-bold">
                Descubre tu universidad ideal
              </h3>
              <p className="text-muted-foreground text-lg">
                Resultados personalizados en menos de 7 minutos
              </p>
              <Link href="/test">
                <ButtonPrimary className="text-xl px-12 py-4 shadow-2xl" data-testid="button-cta-final">
                  Comenzar test gratuito
                  <ArrowRight className="h-6 w-6" />
                </ButtonPrimary>
              </Link>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  Gratis siempre
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  Sin registro
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  menos de 7 minutos
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sección de confianza adicional - KPIs */}
      <section className="py-12 bg-card border-y">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: "Estudiantes", value: "+12.000", icon: Users },
              { label: "Universidades", value: "+1000", icon: Target },
              { label: "Grados", value: "+6000", icon: TrendingUp },
              { label: "Valoración", value: "4.8/5", icon: Sparkles },
            ].map((kpi, index) => (
              <div key={index} className="text-center" data-testid={`kpi-${kpi.label.toLowerCase()}`}>
                <kpi.icon className="h-8 w-8 mx-auto mb-2 text-primary" />
                <p className="text-2xl md:text-3xl font-bold mb-1">{kpi.value}</p>
                <p className="text-sm text-muted-foreground">{kpi.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
