export default function LegalPrivacy() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-8" data-testid="text-page-title">
          Política de Privacidad
        </h1>
        <div className="prose prose-lg max-w-none space-y-6 text-muted-foreground">
          <p>
            <strong>Última actualización:</strong> Marzo 2024
          </p>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">1. Información que recopilamos</h2>
            <p>
              En UNISAM recopilamos información que nos proporcionas directamente al completar nuestro test de compatibilidad, crear una cuenta o contactarnos. Esta información puede incluir nombre, email, preferencias educativas y respuestas al cuestionario.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">2. Cómo usamos tu información</h2>
            <p>
              Utilizamos la información recopilada para:
            </p>
            <ul className="list-disc ml-6 space-y-2">
              <li>Proporcionarte recomendaciones personalizadas de universidades</li>
              <li>Mejorar nuestros servicios y algoritmo de matching</li>
              <li>Comunicarnos contigo sobre actualizaciones relevantes</li>
              <li>Cumplir con obligaciones legales</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">3. Compartir información</h2>
            <p>
              No vendemos ni compartimos tu información personal con terceros con fines de marketing. Solo compartimos datos cuando es necesario para proporcionar nuestros servicios o cuando la ley lo requiere.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">4. Tus derechos</h2>
            <p>
              Bajo el RGPD, tienes derecho a:
            </p>
            <ul className="list-disc ml-6 space-y-2">
              <li>Acceder a tus datos personales</li>
              <li>Rectificar información inexacta</li>
              <li>Solicitar la eliminación de tus datos</li>
              <li>Oponerte al procesamiento de tus datos</li>
              <li>Portabilidad de datos</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">5. Seguridad</h2>
            <p>
              Implementamos medidas de seguridad técnicas y organizativas apropiadas para proteger tu información personal contra acceso no autorizado, pérdida o destrucción.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">6. Contacto</h2>
            <p>
              Si tienes preguntas sobre esta política de privacidad, contáctanos en{" "}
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
