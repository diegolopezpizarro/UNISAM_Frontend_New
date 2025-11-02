import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { ProgressBar } from "@/components/ProgressBar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Test() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const totalSteps = 17;
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const saveTestMutation = useMutation({
    mutationFn: async (testData: { answers: Record<string, any> }) => {
      return await apiRequest("POST", "/api/test-results", testData);
    },
    onSuccess: () => {
      // Clear localStorage after successful backend save to prevent duplicate syncs
      localStorage.removeItem('unisam_test_answers');
      
      toast({
        title: "Resultados guardados",
        description: "Tus respuestas se han guardado correctamente.",
      });
      setLocation("/resultados");
    },
    onError: (error) => {
      console.error("Error saving test results:", error);
      toast({
        title: "Error al guardar",
        description: "No pudimos guardar tus respuestas, pero aún puedes ver los resultados.",
        variant: "destructive",
      });
      setLocation("/resultados");
    },
  });

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      // Save to localStorage for anonymous users or as backup
      localStorage.setItem('unisam_test_answers', JSON.stringify({
        answers,
        completedAt: new Date().toISOString(),
        synced: false
      }));
      
      if (isAuthenticated) {
        saveTestMutation.mutate({ answers });
      } else {
        // For anonymous users, show results based on localStorage
        toast({
          title: "Test completado",
          description: "Inicia sesión para guardar tus resultados permanentemente.",
        });
        setLocation("/resultados");
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 0: return true;
      case 1: return answers.areasInteres && answers.areasInteres.trim().length > 0;
      case 2: return answers.vidaUniversitaria && answers.vidaUniversitaria.trim().length > 0;
      case 3: return answers.ubicacion !== undefined;
      case 4: return answers.tipoCiudad !== undefined;
      case 5: return answers.aperturaCultural !== undefined;
      case 6: return answers.intercambio !== undefined;
      case 7: return answers.valores !== undefined;
      case 8: return answers.actividadesExtras !== undefined;
      case 9: return answers.estiloTrabajo !== undefined;
      case 10: return answers.notaMedia !== undefined && answers.notaMedia >= 0 && answers.notaMedia <= 14;
      case 11: return true;
      case 12: return answers.beca !== undefined;
      case 13: return answers.trabajarEstudiando !== undefined;
      case 14: return answers.clima !== undefined;
      case 15: return answers.presupuesto !== undefined && answers.presupuesto > 0;
      case 16: return answers.valoresPersonales && answers.valoresPersonales.trim().length > 0;
      case 17: return true;
      default: return false;
    }
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {currentStep > 0 && currentStep < 17 && (
          <div className="mb-8">
            <ProgressBar currentStep={currentStep} totalSteps={16} />
          </div>
        )}

        <Card className="p-6 md:p-8">
          {currentStep === 0 && (
            <div className="space-y-6 text-center">
              <div className="text-6xl mb-4">👋</div>
              <h2 className="text-3xl font-bold" data-testid="text-welcome-title">
                ¡Hola! Qué gusto tenerte por aquí.
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Antes de mostrarte universidades, quiero conocerte un poco más. No hay respuestas correctas o incorrectas 😉
              </p>
              <div className="pt-6">
                <Button 
                  size="lg" 
                  onClick={handleNext}
                  data-testid="button-start"
                >
                  ¡Vamos allá!
                </Button>
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  Para empezar fácil ✨ ¿Qué áreas o temas te llaman más la atención últimamente?
                </h2>
                <p className="text-muted-foreground">
                  No tienes que decidir tu carrera todavía. Solo cuéntame qué te despierta curiosidad.
                </p>
              </div>
              <Textarea
                placeholder="Por ejemplo: tecnología, arte, deportes, ciencias sociales..."
                value={answers.areasInteres || ""}
                onChange={(e) => setAnswers({ ...answers, areasInteres: e.target.value })}
                className="min-h-24"
                data-testid="textarea-areas-interes"
              />
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Genial. Todos empezamos por algo que nos genera curiosidad."
                </p>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  Imagina tu vida universitaria ideal 🏫 ¿Cómo te gustaría que fuera tu día a día?
                </h2>
                <p className="text-muted-foreground">
                  Puedes mencionar el ambiente, ritmo, actividades, o lo que más te emociona vivir.
                </p>
              </div>
              <Textarea
                placeholder="Describe tu día universitario ideal..."
                value={answers.vidaUniversitaria || ""}
                onChange={(e) => setAnswers({ ...answers, vidaUniversitaria: e.target.value })}
                className="min-h-32"
                data-testid="textarea-vida-universitaria"
              />
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Perfecto 🙌 Ahora veamos un poco sobre tu estilo de vida."
                </p>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  🌍 Si pudieras elegir, ¿te gustaría estudiar cerca de casa o vivir la experiencia de otra ciudad?
                </h2>
                <p className="text-muted-foreground">
                  Piensa en lo que te haría sentir más cómodo o emocionado.
                </p>
              </div>
              <RadioGroup 
                value={answers.ubicacion} 
                onValueChange={(value) => setAnswers({ ...answers, ubicacion: value })}
              >
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="cerca" id="cerca" data-testid="radio-ubicacion-cerca" />
                    <Label htmlFor="cerca" className="flex-1 cursor-pointer font-medium">
                      Cerca de casa
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="otra-ciudad" id="otra-ciudad" data-testid="radio-ubicacion-otra" />
                    <Label htmlFor="otra-ciudad" className="flex-1 cursor-pointer font-medium">
                      En otra ciudad
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="me-da-igual" id="me-da-igual" data-testid="radio-ubicacion-igual" />
                    <Label htmlFor="me-da-igual" className="flex-1 cursor-pointer font-medium">
                      Me da igual
                    </Label>
                  </div>
                </div>
              </RadioGroup>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Gracias, eso nos dice mucho sobre tu nivel de independencia."
                </p>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  🌆 ¿Dónde te ves más feliz estudiando? En una ciudad tranquila o en una con mucha vida y movimiento.
                </h2>
                <p className="text-muted-foreground">
                  Visualízate un momento ahí 😉
                </p>
              </div>
              <RadioGroup 
                value={answers.tipoCiudad} 
                onValueChange={(value) => setAnswers({ ...answers, tipoCiudad: value })}
              >
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="tranquila" id="tranquila" data-testid="radio-ciudad-tranquila" />
                    <Label htmlFor="tranquila" className="flex-1 cursor-pointer font-medium">
                      Ciudad tranquila
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="intermedia" id="intermedia" data-testid="radio-ciudad-intermedia" />
                    <Label htmlFor="intermedia" className="flex-1 cursor-pointer font-medium">
                      Ciudad intermedia
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="muy-activa" id="muy-activa" data-testid="radio-ciudad-activa" />
                    <Label htmlFor="muy-activa" className="flex-1 cursor-pointer font-medium">
                      Ciudad muy activa
                    </Label>
                  </div>
                </div>
              </RadioGroup>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Perfecto. Cada entorno ofrece una experiencia distinta."
                </p>
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  🌍 ¿Qué tanto disfrutas conocer nuevas culturas o gente diferente a ti?
                </h2>
                <p className="text-muted-foreground">
                  (1 = prefiero lo conocido / 10 = me encanta conocer gente nueva)
                </p>
              </div>
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-4xl font-bold text-primary" data-testid="text-apertura-value">
                    {answers.aperturaCultural || 5}
                  </p>
                </div>
                <Slider
                  min={1}
                  max={10}
                  step={1}
                  value={[answers.aperturaCultural || 5]}
                  onValueChange={(value) => setAnswers({ ...answers, aperturaCultural: value[0] })}
                  data-testid="slider-apertura-cultural"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>1 (Prefiero lo conocido)</span>
                  <span>10 (Me encanta)</span>
                </div>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Muy bien. Eso nos ayuda a entender tu nivel de apertura cultural."
                </p>
              </div>
            </div>
          )}

          {currentStep === 6 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  🚀 ¿Te gustaría vivir una experiencia fuera del país durante la carrera?
                </h2>
                <p className="text-muted-foreground">
                  (intercambio, prácticas, voluntariado, etc.) Imagina cómo sería aprender en otro lugar 🌎
                </p>
              </div>
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-4xl font-bold text-primary" data-testid="text-intercambio-value">
                    {answers.intercambio || 5}
                  </p>
                </div>
                <Slider
                  min={1}
                  max={10}
                  step={1}
                  value={[answers.intercambio || 5]}
                  onValueChange={(value) => setAnswers({ ...answers, intercambio: value[0] })}
                  data-testid="slider-intercambio"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>1 (No me interesa)</span>
                  <span>10 (Me encantaría)</span>
                </div>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Perfecto ✈️. Anotado."
                </p>
              </div>
            </div>
          )}

          {currentStep === 7 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  💭 ¿Te gustaría que la universidad respetara o compartiera tus valores personales?
                </h2>
                <p className="text-muted-foreground">
                  No hay respuestas buenas o malas, solo tu forma de verlo.
                </p>
              </div>
              <RadioGroup 
                value={answers.valores} 
                onValueChange={(value) => setAnswers({ ...answers, valores: value })}
              >
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="si" id="valores-si" data-testid="radio-valores-si" />
                    <Label htmlFor="valores-si" className="flex-1 cursor-pointer font-medium">
                      Sí
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="no" id="valores-no" data-testid="radio-valores-no" />
                    <Label htmlFor="valores-no" className="flex-1 cursor-pointer font-medium">
                      No
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="me-da-igual" id="valores-igual" data-testid="radio-valores-igual" />
                    <Label htmlFor="valores-igual" className="flex-1 cursor-pointer font-medium">
                      Me da igual
                    </Label>
                  </div>
                </div>
              </RadioGroup>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Gracias. Tu forma de ver la vida también cuenta mucho."
                </p>
              </div>
            </div>
          )}

          {currentStep === 8 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  🏃 ¿Qué tan importante es para ti participar en actividades, deportes o clubes fuera de clase?
                </h2>
                <p className="text-muted-foreground">
                  (1 = nada importante / 10 = muy importante)
                </p>
              </div>
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-4xl font-bold text-primary" data-testid="text-actividades-value">
                    {answers.actividadesExtras || 5}
                  </p>
                </div>
                <Slider
                  min={1}
                  max={10}
                  step={1}
                  value={[answers.actividadesExtras || 5]}
                  onValueChange={(value) => setAnswers({ ...answers, actividadesExtras: value[0] })}
                  data-testid="slider-actividades-extras"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>1 (Nada importante)</span>
                  <span>10 (Muy importante)</span>
                </div>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Ok 👌 Esto nos dice cómo te gusta integrarte en la comunidad."
                </p>
              </div>
            </div>
          )}

          {currentStep === 9 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  ⚖️ En tu entorno ideal, ¿te motivan más los retos individuales o los logros en equipo?
                </h2>
                <p className="text-muted-foreground">
                  Piensa en lo que te hace sentir más realizado.
                </p>
              </div>
              <RadioGroup 
                value={answers.estiloTrabajo} 
                onValueChange={(value) => setAnswers({ ...answers, estiloTrabajo: value })}
              >
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="individual" id="individual" data-testid="radio-trabajo-individual" />
                    <Label htmlFor="individual" className="flex-1 cursor-pointer font-medium">
                      Retos individuales
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="equipo" id="equipo" data-testid="radio-trabajo-equipo" />
                    <Label htmlFor="equipo" className="flex-1 cursor-pointer font-medium">
                      Logros en equipo
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="ambos" id="ambos" data-testid="radio-trabajo-ambos" />
                    <Label htmlFor="ambos" className="flex-1 cursor-pointer font-medium">
                      Ambos
                    </Label>
                  </div>
                </div>
              </RadioGroup>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Perfecto. Equilibrio importante para entender tu estilo de aprendizaje."
                </p>
              </div>
            </div>
          )}

          {currentStep === 10 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  📊 ¿Recuerdas tu nota aproximada de bachillerato o EVAU?
                </h2>
                <p className="text-muted-foreground">
                  No pasa nada si no la sabes exacta.
                </p>
              </div>
              <div className="space-y-4">
                <Input
                  type="number"
                  min="0"
                  max="14"
                  step="0.1"
                  placeholder="Ej: 8.5"
                  value={answers.notaMedia || ""}
                  onChange={(e) => setAnswers({ ...answers, notaMedia: parseFloat(e.target.value) || 0 })}
                  data-testid="input-nota-media"
                />
                <p className="text-sm text-muted-foreground">
                  Escala de 0 a 14 (incluyendo fase específica)
                </p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Anotado. Esto nos ayudará a ajustar tus opciones académicas."
                </p>
              </div>
            </div>
          )}

          {currentStep === 11 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  📜 ¿Tienes alguna certificación o curso extra que quieras mencionar?
                </h2>
                <p className="text-muted-foreground">
                  (IB, TOEFL, idiomas, etc.) Puedes escribir una o varias.
                </p>
              </div>
              <Textarea
                placeholder="Ej: TOEFL 95, certificado B2 inglés, IB..."
                value={answers.certificaciones || ""}
                onChange={(e) => setAnswers({ ...answers, certificaciones: e.target.value })}
                className="min-h-24"
                data-testid="textarea-certificaciones"
              />
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Perfecto 👏. Toda experiencia suma."
                </p>
              </div>
            </div>
          )}

          {currentStep === 12 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  🎓 ¿Cuentas con alguna beca actualmente o estás pensando solicitar una?
                </h2>
                <p className="text-muted-foreground">
                  Esto nos ayuda a considerar tus opciones reales.
                </p>
              </div>
              <RadioGroup 
                value={answers.beca} 
                onValueChange={(value) => setAnswers({ ...answers, beca: value })}
              >
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="si" id="beca-si" data-testid="radio-beca-si" />
                    <Label htmlFor="beca-si" className="flex-1 cursor-pointer font-medium">
                      Sí
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="no" id="beca-no" data-testid="radio-beca-no" />
                    <Label htmlFor="beca-no" className="flex-1 cursor-pointer font-medium">
                      No
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="en-proceso" id="beca-proceso" data-testid="radio-beca-proceso" />
                    <Label htmlFor="beca-proceso" className="flex-1 cursor-pointer font-medium">
                      En proceso
                    </Label>
                  </div>
                </div>
              </RadioGroup>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Gracias 💡. Anotado para el perfil financiero."
                </p>
              </div>
            </div>
          )}

          {currentStep === 13 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  💼 ¿Qué tan importante es para ti poder trabajar o hacer prácticas mientras estudias?
                </h2>
                <p className="text-muted-foreground">
                  (1 = nada importante / 10 = muy importante)
                </p>
              </div>
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-4xl font-bold text-primary" data-testid="text-trabajar-value">
                    {answers.trabajarEstudiando || 5}
                  </p>
                </div>
                <Slider
                  min={1}
                  max={10}
                  step={1}
                  value={[answers.trabajarEstudiando || 5]}
                  onValueChange={(value) => setAnswers({ ...answers, trabajarEstudiando: value[0] })}
                  data-testid="slider-trabajar-estudiando"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>1 (Nada importante)</span>
                  <span>10 (Muy importante)</span>
                </div>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Muy bien. Eso define qué tipo de universidad se adapta mejor a ti."
                </p>
              </div>
            </div>
          )}

          {currentStep === 14 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  ☀️ ¿En qué tipo de clima te sientes más cómodo para estudiar y vivir?
                </h2>
                <p className="text-muted-foreground">
                  No hay clima perfecto, solo el que encaja contigo 😄
                </p>
              </div>
              <RadioGroup 
                value={answers.clima} 
                onValueChange={(value) => setAnswers({ ...answers, clima: value })}
              >
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="frio" id="frio" data-testid="radio-clima-frio" />
                    <Label htmlFor="frio" className="flex-1 cursor-pointer font-medium">
                      Frío
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="templado" id="templado" data-testid="radio-clima-templado" />
                    <Label htmlFor="templado" className="flex-1 cursor-pointer font-medium">
                      Templado
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="calido" id="calido" data-testid="radio-clima-calido" />
                    <Label htmlFor="calido" className="flex-1 cursor-pointer font-medium">
                      Cálido
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="sin-preferencia" id="sin-preferencia" data-testid="radio-clima-sin-preferencia" />
                    <Label htmlFor="sin-preferencia" className="flex-1 cursor-pointer font-medium">
                      Sin preferencia
                    </Label>
                  </div>
                </div>
              </RadioGroup>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Perfecto. Ya casi terminamos 🌤️."
                </p>
              </div>
            </div>
          )}

          {currentStep === 15 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  💰 Pensando en todo (vivienda, comida, matrícula...), ¿cuál sería el presupuesto mensual aproximado con el que te sentirías cómodo?
                </h2>
                <p className="text-muted-foreground">
                  Puedes responder con una cantidad o rango.
                </p>
              </div>
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-primary" data-testid="text-presupuesto-value">
                    {answers.presupuesto || 800}€/mes
                  </p>
                </div>
                <Slider
                  min={300}
                  max={2500}
                  step={50}
                  value={[answers.presupuesto || 800]}
                  onValueChange={(value) => setAnswers({ ...answers, presupuesto: value[0] })}
                  data-testid="slider-presupuesto"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>300€</span>
                  <span>2.500€</span>
                </div>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Perfecto, esto nos ayuda a mostrarte opciones realistas."
                </p>
              </div>
            </div>
          )}

          {currentStep === 16 && (
            <div className="space-y-6">
              <div className="text-center mb-4">
                <div className="text-5xl mb-4">🌱</div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  ¡Ya casi terminamos! 🌟 Cuéntame algo personal:
                </h2>
                <h3 className="text-xl font-semibold mb-2">
                  ¿Qué es lo que más valoras en una universidad?
                </h3>
                <p className="text-muted-foreground">
                  El ambiente, la calidad, las personas, la libertad… o algo distinto que solo tú tengas en mente.
                </p>
              </div>
              <Textarea
                placeholder="Cuéntame qué es lo más importante para ti..."
                value={answers.valoresPersonales || ""}
                onChange={(e) => setAnswers({ ...answers, valoresPersonales: e.target.value })}
                className="min-h-32"
                data-testid="textarea-valores-personales"
              />
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "Increíble 🤍 Gracias por compartir tu visión."
                </p>
              </div>
            </div>
          )}

          {currentStep === 17 && (
            <div className="space-y-6 text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-3xl font-bold" data-testid="text-complete-title">
                ¡Listo! Con tus respuestas podremos mostrarte las universidades que mejor encajan contigo.
              </h2>
              <p className="text-muted-foreground">
                (Puedes revisar o editar tus respuestas si lo deseas usando el botón "Atrás")
              </p>
              <div className="pt-6">
                <Button 
                  size="lg" 
                  onClick={handleNext}
                  disabled={saveTestMutation.isPending}
                  data-testid="button-see-results"
                >
                  {saveTestMutation.isPending ? "Guardando..." : "Ver mis resultados 🔍"}
                </Button>
              </div>
            </div>
          )}

          {currentStep > 0 && currentStep < 17 && (
            <div className="flex justify-between mt-8 pt-6 border-t">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={currentStep === 0}
                data-testid="button-back"
              >
                Atrás
              </Button>
              <Button 
                onClick={handleNext} 
                disabled={!isStepValid()}
                data-testid="button-next"
              >
                Siguiente
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
