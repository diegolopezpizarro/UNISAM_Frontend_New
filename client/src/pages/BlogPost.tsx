import { useRoute, Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar, Clock, ArrowLeft } from "lucide-react";
import libraryImage from "@assets/generated_images/University_library_study_space_1aceafac.png";

export default function BlogPost() {
  const [, params] = useRoute("/blog/:slug");

  const post = {
    title: "Cómo elegir la universidad adecuada: 7 factores clave",
    category: "Guías",
    date: "15 Mar 2024",
    readTime: "5 min",
    coverImage: libraryImage,
    content: `
Elegir la universidad correcta es una de las decisiones más importantes que tomarás en tu vida. No solo afectará tu formación académica, sino también tu desarrollo personal y profesional. En esta guía, te presentamos los 7 factores clave que debes considerar.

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

  const tableOfContents = [
    "Calidad académica y reputación",
    "Oferta de programas",
    "Ubicación y entorno",
    "Coste y financiación",
    "Instalaciones y recursos",
    "Oportunidades internacionales",
    "Red de contactos y empleabilidad",
  ];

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
          <Badge className="mb-4" data-testid="badge-category">{post.category}</Badge>
          <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-post-title">
            {post.title}
          </h1>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1" data-testid="text-post-date">
              <Calendar className="h-4 w-4" />
              {post.date}
            </span>
            <span className="flex items-center gap-1" data-testid="text-post-readtime">
              <Clock className="h-4 w-4" />
              {post.readTime} de lectura
            </span>
          </div>
        </div>
      </div>

      {post.coverImage && (
        <div className="w-full aspect-video bg-muted max-w-4xl mx-auto">
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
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

          <article className="lg:col-span-3 prose prose-lg max-w-none">
            <div className="space-y-6" data-testid="article-content" dangerouslySetInnerHTML={{ __html: post.content.split('\n').map(line => {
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
