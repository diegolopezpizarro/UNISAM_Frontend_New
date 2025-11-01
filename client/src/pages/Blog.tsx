import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { PostCard } from "@/components/PostCard";
import { Badge } from "@/components/ui/badge";

export default function Blog() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['/api/blog-posts'],
  });

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(new Set(posts.map((post: any) => post.category)));
    return ["Todos", ...uniqueCategories];
  }, [posts]);

  const filteredPosts = selectedCategory && selectedCategory !== "Todos"
    ? posts.filter((post: any) => post.category === selectedCategory)
    : posts;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-16">
            <p className="text-xl text-muted-foreground">Cargando artículos...</p>
          </div>
        </div>
      </div>
    );
  }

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
          {filteredPosts.map((post: any) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <div className="text-center py-16">
            <p className="text-xl text-muted-foreground">
              No hay artículos publicados aún
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
