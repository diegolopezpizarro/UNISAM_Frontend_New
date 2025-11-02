import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import heroImage from "@assets/generated_images/Hero_students_collaboration_campus_d79539e6.png";
import { useAuth } from "@/hooks/useAuth";

export function Hero() {
  const { user } = useAuth();
  const isStudent = !user?.role || (user.role !== "admin" && user.role !== "university_admin" && user.role !== "university_agent");
  
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${heroImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-20 md:py-32">
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white mb-6 tracking-tight" data-testid="text-hero-title">
          Encuentra tu universidad ideal en{" "}
          <span className="relative">
            menos de 7 minutos
            <span 
              className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[hsl(var(--color-warm-accent))] to-transparent"
              style={{ transform: 'translateY(8px)' }}
            ></span>
          </span>
        </h1>
        <p className="text-lg sm:text-xl md:text-2xl text-white/90 mb-10 max-w-2xl mx-auto" data-testid="text-hero-subtitle">
          Test gratuito con resultados personalizados basados en tu personalidad
        </p>
        {isStudent && (
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/test">
              <button
                className="hero-cta-button inline-flex items-center justify-center gap-3 text-[22px] font-semibold px-10 py-4 bg-primary text-white rounded-xl shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/50 focus-visible:ring-offset-2"
                data-testid="button-hero-cta-primary"
              >
                Descubre tu universidad
                <ArrowRight className="cta-arrow h-6 w-6" />
              </button>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
