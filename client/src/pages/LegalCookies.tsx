export default function LegalCookies() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-8" data-testid="text-page-title">
          Política de Cookies
        </h1>
        <div className="prose prose-lg max-w-none space-y-6 text-muted-foreground">
          <p>
            <strong>Última actualización:</strong> Marzo 2024
          </p>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">1. ¿Qué son las cookies?</h2>
            <p>
              Las cookies son pequeños archivos de texto que se almacenan en tu dispositivo cuando visitas un sitio web. Nos ayudan a mejorar tu experiencia, recordar tus preferencias y analizar el uso del sitio.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">2. Tipos de cookies que usamos</h2>
            
            <h3 className="text-xl font-semibold text-foreground mb-2">Cookies esenciales</h3>
            <p>
              Necesarias para el funcionamiento básico del sitio. Incluyen cookies de sesión, autenticación y seguridad.
            </p>

            <h3 className="text-xl font-semibold text-foreground mb-2 mt-4">Cookies de preferencias</h3>
            <p>
              Guardan tus preferencias como el idioma, tema claro/oscuro y configuraciones personalizadas.
            </p>

            <h3 className="text-xl font-semibold text-foreground mb-2 mt-4">Cookies analíticas</h3>
            <p>
              Nos ayudan a entender cómo los usuarios interactúan con nuestro sitio para mejorar la experiencia. Usamos Google Analytics de forma anónima.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">3. Gestión de cookies</h2>
            <p>
              Puedes controlar y/o eliminar las cookies según desees. Puedes eliminar todas las cookies que ya están en tu dispositivo y configurar la mayoría de los navegadores para evitar que se instalen.
            </p>
            <p className="mt-2">
              Ten en cuenta que si eliminas las cookies o no aceptas las cookies futuras, es posible que no puedas acceder a ciertas áreas o funciones de nuestro sitio.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">4. Cookies de terceros</h2>
            <p>
              Algunos servicios de terceros que usamos (como Google Analytics) pueden colocar cookies en tu dispositivo. Estas están sujetas a las políticas de privacidad de esos proveedores.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">5. Más información</h2>
            <p>
              Si tienes preguntas sobre nuestra política de cookies, contáctanos en{" "}
              <a href="mailto:privacidad@unisam.es" className="text-primary hover:underline">
                privacidad@unisam.es
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
