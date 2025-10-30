import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import heroImage from "@assets/generated_images/Hero_students_collaboration_campus_d79539e6.png";

export function Hero() {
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
          Tu camino claro hacia la universidad ideal
        </h1>
        <p className="text-lg sm:text-xl md:text-2xl text-white/90 mb-10 max-w-2xl mx-auto" data-testid="text-hero-subtitle">
          En 8 minutos descubre tu % de match y ahorra semanas de dudas
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link href="/test">
            <Button size="lg" className="text-lg px-8 py-6 h-auto" data-testid="button-hero-cta-primary">
              Descubre tu Universidad
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link href="/universidades">
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-8 py-6 h-auto bg-white/10 backdrop-blur border-white/30 text-white hover:bg-white/20"
              data-testid="button-hero-cta-secondary"
            >
              Explorar universidades
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
