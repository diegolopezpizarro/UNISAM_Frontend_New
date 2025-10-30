export default function LegalTerms() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-8" data-testid="text-page-title">
          Términos de Servicio
        </h1>
        <div className="prose prose-lg max-w-none space-y-6 text-muted-foreground">
          <p>
            <strong>Última actualización:</strong> Marzo 2024
          </p>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">1. Aceptación de términos</h2>
            <p>
              Al acceder y usar UNISAM, aceptas estar sujeto a estos términos de servicio. Si no estás de acuerdo con alguna parte de los términos, no debes usar nuestros servicios.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">2. Descripción del servicio</h2>
            <p>
              UNISAM es una plataforma que proporciona información sobre universidades y programas académicos en España, junto con un servicio de matching personalizado basado en las preferencias del usuario.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">3. Uso del servicio</h2>
            <p>
              Te comprometes a:
            </p>
            <ul className="list-disc ml-6 space-y-2">
              <li>Proporcionar información veraz y precisa</li>
              <li>No usar el servicio para fines ilegales o no autorizados</li>
              <li>No intentar acceder a áreas restringidas del servicio</li>
              <li>No interferir con la seguridad del servicio</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">4. Limitación de responsabilidad</h2>
            <p>
              UNISAM proporciona información con fines orientativos. No garantizamos la admisión en ninguna institución educativa ni la exactitud absoluta de toda la información proporcionada. Las decisiones finales son responsabilidad del usuario.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">5. Propiedad intelectual</h2>
            <p>
              Todo el contenido, diseño, logotipos y materiales en UNISAM son propiedad de la empresa o sus licenciantes y están protegidos por leyes de propiedad intelectual.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">6. Modificaciones</h2>
            <p>
              Nos reservamos el derecho de modificar estos términos en cualquier momento. Los cambios serán efectivos al ser publicados en esta página.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">7. Contacto</h2>
            <p>
              Para preguntas sobre estos términos, contáctanos en{" "}
              <a href="mailto:legal@unisam.es" className="text-primary hover:underline">
                legal@unisam.es
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
