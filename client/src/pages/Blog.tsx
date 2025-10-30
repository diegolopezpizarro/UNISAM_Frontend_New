import { useState } from "react";
import { PostCard } from "@/components/PostCard";
import { Badge } from "@/components/ui/badge";
import libraryImage from "@assets/generated_images/University_library_study_space_1aceafac.png";

export default function Blog() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = ["Todos", "Guías", "Becas", "Ciudades", "Admisión", "Cómo elegir"];

  const posts = [
    {
      id: "1",
      title: "Cómo elegir la universidad adecuada: 7 factores clave",
      slug: "como-elegir-universidad",
      description: "Descubre los aspectos más importantes a considerar al seleccionar tu futura universidad y cómo evaluarlos correctamente.",
      category: "Guías",
      date: "15 Mar 2024",
      readTime: "5 min",
      coverImage: libraryImage,
    },
    {
      id: "2",
      title: "Becas universitarias en España: Guía completa 2024",
      slug: "becas-universitarias-espana",
      description: "Todo lo que necesitas saber sobre becas, ayudas y financiación para tu carrera universitaria en España.",
      category: "Becas",
      date: "10 Mar 2024",
      readTime: "8 min",
    },
    {
      id: "3",
      title: "Las mejores ciudades universitarias de España",
      slug: "mejores-ciudades-universitarias",
      description: "Exploramos las ciudades españolas con mejor ambiente estudiantil, calidad de vida y oportunidades.",
      category: "Ciudades",
      date: "5 Mar 2024",
      readTime: "6 min",
    },
    {
      id: "4",
      title: "Proceso de admisión universitaria: Paso a paso",
      slug: "proceso-admision-universitaria",
      description: "Guía completa del proceso de admisión a la universidad en España, desde la EvAU hasta la matrícula.",
      category: "Admisión",
      date: "1 Mar 2024",
      readTime: "10 min",
    },
    {
      id: "5",
      title: "Universidades públicas vs privadas: ¿Cuál elegir?",
      slug: "publicas-vs-privadas",
      description: "Analizamos las principales diferencias, ventajas y desventajas de cada opción para ayudarte a decidir.",
      category: "Cómo elegir",
      date: "25 Feb 2024",
      readTime: "7 min",
    },
    {
      id: "6",
      title: "Vivir en residencia universitaria: Pros y contras",
      slug: "residencia-universitaria",
      description: "Todo lo que necesitas saber sobre la vida en residencias universitarias y cómo elegir la mejor opción.",
      category: "Ciudades",
      date: "20 Feb 2024",
      readTime: "6 min",
    },
  ];

  const filteredPosts = selectedCategory && selectedCategory !== "Todos"
    ? posts.filter(post => post.category === selectedCategory)
    : posts;

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-page-title">
            Blog de UNISAM
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Recursos, guías y consejos para ayudarte a tomar las mejores decisiones sobre tu futuro universitario
          </p>
        </div>

        <div className="mb-8 flex flex-wrap gap-2 justify-center">
          {categories.map((category) => (
            <Badge
              key={category}
              variant={selectedCategory === category || (category === "Todos" && !selectedCategory) ? "default" : "outline"}
              className="cursor-pointer hover-elevate py-2 px-4"
              onClick={() => setSelectedCategory(category === "Todos" ? null : category)}
              data-testid={`badge-category-${category.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {category}
            </Badge>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <div className="text-center py-16">
            <p className="text-xl text-muted-foreground">
              No hay artículos en esta categoría
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
