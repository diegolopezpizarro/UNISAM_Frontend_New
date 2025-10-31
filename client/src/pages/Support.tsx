import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChatbotModal } from "@/components/ChatbotModal";
import { MessageCircle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function Support() {
  const [chatOpen, setChatOpen] = useState(false);

  const faqs = [
    {
      question: "¿Cómo funciona el test de compatibilidad?",
      answer: "Nuestro test analiza tus preferencias académicas, de estilo de vida y objetivos profesionales en aproximadamente 8 minutos. Utilizamos un algoritmo inteligente que compara tus respuestas con las características de más de 1000 universidades para ofrecerte un porcentaje de compatibilidad personalizado.",
    },
    {
      question: "¿Es gratuito usar UNISAM?",
      answer: "Sí, el test de compatibilidad y la exploración de universidades son completamente gratuitos. Nuestro objetivo es hacer la información sobre educación superior accesible para todos.",
    },
    {
      question: "¿Qué pasa con mis datos personales?",
      answer: "Cumplimos estrictamente con el RGPD. Tus datos se utilizan únicamente para generar tus resultados personalizados y nunca se comparten con terceros sin tu consentimiento. Puedes solicitar la eliminación de tus datos en cualquier momento desde tu cuenta.",
    },
    {
      question: "¿Con qué frecuencia se actualizan los datos de las universidades?",
      answer: "Actualizamos nuestra base de datos constantemente. La información sobre precios, notas de corte y requisitos se revisa al inicio de cada ciclo académico, mientras que las descripciones y características generales se verifican trimestralmente.",
    },
    {
      question: "¿Puedo guardar mis resultados?",
      answer: "Sí, puedes crear una cuenta gratuita para guardar tus resultados, comparar hasta 3 universidades y volver a consultar la información cuando quieras.",
    },
    {
      question: "¿El test considera mi situación económica?",
      answer: "Sí, una de las preguntas del test aborda tu presupuesto estimado. Esto nos permite recomendarte opciones que se ajusten a tu situación financiera e informarte sobre becas y ayudas disponibles.",
    },
    {
      question: "¿Puedo repetir el test?",
      answer: "Absolutamente. Puedes repetir el test tantas veces como quieras. Es normal que tus preferencias cambien con el tiempo, y queremos que siempre tengas acceso a recomendaciones actualizadas.",
    },
    {
      question: "¿UNISAM está afiliado a alguna universidad?",
      answer: "No, somos completamente independientes. No recibimos comisiones ni pagos de universidades por recomendarlas. Nuestra única prioridad es ayudarte a encontrar la mejor opción para ti.",
    },
    {
      question: "¿Qué hago si tengo problemas técnicos?",
      answer: "Puedes contactarnos a través del chat de IA o enviarnos un email a soporte@unisam.es. Respondemos todas las consultas en menos de 24 horas.",
    },
    {
      question: "¿Incluyen universidades privadas?",
      answer: "Sí, nuestra base de datos incluye tanto universidades públicas como privadas en España. El test te mostrará ambos tipos según tu compatibilidad, y siempre indicamos claramente el tipo de institución y sus costes.",
    },
  ];

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-page-title">
            Centro de Soporte
          </h1>
          <p className="text-lg text-muted-foreground">
            Encuentra respuestas a las preguntas más frecuentes
          </p>
        </div>

        <Card className="p-6 mb-12 bg-primary/10 border-primary/20">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold mb-2">
                ¿Necesitas ayuda personalizada?
              </h3>
              <p className="text-sm text-muted-foreground">
                Nuestro asistente con IA puede responder tus preguntas específicas
              </p>
            </div>
            <Button onClick={() => setChatOpen(true)} data-testid="button-open-chat">
              <MessageCircle className="h-4 w-4 mr-2" />
              Habla con UNISAM (IA)
            </Button>
          </div>
        </Card>

        <section>
          <h2 className="text-2xl font-bold mb-6">Preguntas frecuentes</h2>
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border rounded-lg px-6" data-testid={`faq-${index}`}>
                <AccordionTrigger className="text-left font-semibold hover:no-underline" data-testid="accordion-trigger">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed" data-testid="accordion-content">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <div className="mt-12 p-8 bg-card border rounded-lg text-center">
          <h3 className="text-xl font-semibold mb-3">
            ¿No encontraste lo que buscabas?
          </h3>
          <p className="text-muted-foreground mb-6">
            Contáctanos directamente en{" "}
            <a href="mailto:soporte@unisam.es" className="text-primary hover:underline">
              soporte@unisam.es
            </a>
          </p>
          <p className="text-sm text-muted-foreground">
            Respondemos todas las consultas en menos de 24 horas
          </p>
        </div>
      </div>

      <ChatbotModal open={chatOpen} onOpenChange={setChatOpen} />
    </div>
  );
}
