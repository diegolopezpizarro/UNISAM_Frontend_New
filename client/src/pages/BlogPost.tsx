import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar, Clock, ArrowLeft } from "lucide-react";

export default function BlogPost() {
  const [, params] = useRoute("/blog/:slug");

  const slug = params?.slug || "";
  const { data: post, isLoading } = useQuery({
    queryKey: [`/api/blog-posts/${slug}`],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-16">
            <p className="text-xl text-muted-foreground">Cargando artículo...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-8 text-center">
            <h1 className="text-2xl font-bold mb-2">Artículo no encontrado</h1>
            <p className="text-muted-foreground mb-6">
              No pudimos encontrar este artículo
            </p>
            <Button asChild>
              <Link href="/blog">
                <span className="cursor-pointer">Volver al blog</span>
              </Link>
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  const tempPost = {
    title: post.title || "Sin título",
    category: post.category || "General",
    date: post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('es-ES') : "",
    readTime: "5 min",
    coverImage: post.coverImageUrl,
    content: post.bodyMdx || `

## 1. Calidad académica y reputación

La calidad de la enseñanza es fundamental. Investiga:
- Rankings universitarios nacionales e internacionales
- Tasa de empleabilidad de los graduados
- Reconocimiento de títulos y acreditaciones
- Calidad del profesorado y su dedicación a la docencia

## 2. Oferta de programas

Asegúrate de que la universidad ofrezca:
- El grado que te interesa con especialidades relevantes
- Programas de doble titulación si te interesan
- Opciones de máster y posgrado para continuar tu formación
- Flexibilidad para cambiar de especialización

## 3. Ubicación y entorno

La ubicación influye en tu experiencia diaria:
- Proximidad a tu hogar o disponibilidad de alojamiento
- Tamaño de la ciudad (urbana, mediana, pequeña)
- Coste de vida en la zona
- Ambiente estudiantil y actividades culturales
- Conexiones de transporte

## 4. Coste y financiación

El aspecto económico es crucial:
- Tasas de matrícula anuales
- Coste de alojamiento y manutención
- Becas disponibles (generales, por mérito, por necesidad)
- Opciones de financiación y préstamos
- Posibilidades de trabajo a tiempo parcial

## 5. Instalaciones y recursos

Las instalaciones afectan tu aprendizaje:
- Bibliotecas y recursos digitales
- Laboratorios y equipamiento tecnológico
- Espacios de estudio y zonas comunes
- Instalaciones deportivas
- Servicios de orientación y apoyo

## 6. Oportunidades internacionales

En un mundo globalizado, considera:
- Programas de intercambio (Erasmus+)
- Dobles titulaciones internacionales
- Idiomas de enseñanza disponibles
- Convenios con universidades extranjeras
- Experiencias de prácticas internacionales

## 7. Red de contactos y empleabilidad

Tu futuro profesional importa:
- Servicio de orientación profesional
- Programas de prácticas en empresas
- Eventos de networking con empresas
- Red de antiguos alumnos
- Tasa de inserción laboral

## Conclusión

Recuerda que no existe la universidad "perfecta" universal. La mejor universidad para ti es aquella que se alinea con tus objetivos personales, académicos y profesionales, además de adaptarse a tu situación económica y personal.

Utiliza herramientas como UNISAM para comparar diferentes opciones de forma objetiva y toma una decisión informada. Tu futuro lo agradecerá.
    `,
  };

  const tableOfContents: string[] = [];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-card border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link href="/blog">
            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 cursor-pointer" data-testid="link-back">
              <ArrowLeft className="h-4 w-4" />
              Volver al blog
            </span>
          </Link>
          <Badge className="mb-4" data-testid="badge-category">{tempPost.category}</Badge>
          <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-post-title">
            {tempPost.title}
          </h1>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1" data-testid="text-post-date">
              <Calendar className="h-4 w-4" />
              {tempPost.date}
            </span>
            <span className="flex items-center gap-1" data-testid="text-post-readtime">
              <Clock className="h-4 w-4" />
              {tempPost.readTime} de lectura
            </span>
          </div>
        </div>
      </div>

      {tempPost.coverImage && (
        <div className="w-full aspect-video bg-muted max-w-4xl mx-auto">
          <img
            src={tempPost.coverImage}
            alt={tempPost.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {tableOfContents.length > 0 && (
            <aside className="lg:col-span-1">
              <Card className="p-6 sticky top-24">
                <h3 className="font-semibold mb-4">Contenido</h3>
                <nav className="space-y-2">
                  {tableOfContents.map((item, index) => (
                    <a
                      key={index}
                      href={`#section-${index + 1}`}
                      className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                      data-testid={`toc-item-${index}`}
                    >
                      {index + 1}. {item}
                    </a>
                  ))}
                </nav>
              </Card>
            </aside>
          )}

          <article className={tableOfContents.length > 0 ? "lg:col-span-3 prose prose-lg max-w-none" : "lg:col-span-4 prose prose-lg max-w-none"}>
            <div className="space-y-6" data-testid="article-content" dangerouslySetInnerHTML={{ __html: tempPost.content.split('\n').map((line: string) => {
              if (line.startsWith('## ')) {
                return `<h2 class="text-2xl font-bold mt-8 mb-4">${line.substring(3)}</h2>`;
              } else if (line.startsWith('- ')) {
                return `<li class="ml-6">${line.substring(2)}</li>`;
              } else if (line.trim() === '') {
                return '<br />';
              } else {
                return `<p class="text-muted-foreground leading-relaxed">${line}</p>`;
              }
            }).join('') }} />

            <div className="mt-12 p-6 bg-primary/10 border border-primary/20 rounded-lg">
              <h3 className="text-xl font-semibold mb-3">
                ¿Listo para encontrar tu universidad ideal?
              </h3>
              <p className="text-muted-foreground mb-4">
                Haz nuestro test en 8 minutos y descubre qué universidades se adaptan mejor a ti
              </p>
              <Link href="/test">
                <Button data-testid="button-cta-test">
                  Comenzar el test
                </Button>
              </Link>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
