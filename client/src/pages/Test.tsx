import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { ProgressBar } from "@/components/ProgressBar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Test() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const totalSteps = 7;
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const interests = [
    "Tecnología", "Ciencias", "Arte y Diseño", "Negocios",
    "Salud", "Derecho", "Educación", "Ingeniería"
  ];

  const saveTestMutation = useMutation({
    mutationFn: async (testData: { answers: Record<string, any> }) => {
      return await apiRequest("POST", "/api/test-results", testData);
    },
    onSuccess: () => {
      toast({
        title: "Resultados guardados",
        description: "Tus respuestas se han guardado correctamente. Puedes verlas en tu cuenta.",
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
      if (isAuthenticated) {
        saveTestMutation.mutate({ answers });
      } else {
        setLocation("/resultados");
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleInterestToggle = (interest: string) => {
    const current = answers.interests || [];
    const updated = current.includes(interest)
      ? current.filter((i: string) => i !== interest)
      : [...current, interest];
    setAnswers({ ...answers, interests: updated });
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <ProgressBar currentStep={currentStep} totalSteps={totalSteps} />
        </div>

        <Card className="p-6 md:p-8">
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  ¿Cuáles son tus áreas de interés?
                </h2>
                <p className="text-muted-foreground">
                  Selecciona todas las que te interesen
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {interests.map((interest) => (
                  <Badge
                    key={interest}
                    variant={answers.interests?.includes(interest) ? "default" : "outline"}
                    className="py-3 px-4 cursor-pointer text-center justify-center hover-elevate"
                    onClick={() => handleInterestToggle(interest)}
                    data-testid={`badge-interest-${interest.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  ¿Qué tipo de campus prefieres?
                </h2>
                <p className="text-muted-foreground">
                  Piensa en el ambiente que te gustaría tener
                </p>
              </div>
              <RadioGroup value={answers.campusType} onValueChange={(value) => setAnswers({ ...answers, campusType: value })}>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="urbano" id="urbano" data-testid="radio-campus-urbano" />
                    <Label htmlFor="urbano" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Campus urbano</div>
                      <div className="text-sm text-muted-foreground">En el centro de grandes ciudades, con mucha vida cultural</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="mediano" id="mediano" data-testid="radio-campus-mediano" />
                    <Label htmlFor="mediano" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Ciudad mediana</div>
                      <div className="text-sm text-muted-foreground">Ambiente universitario equilibrado y accesible</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="pequeno" id="pequeno" data-testid="radio-campus-pequeno" />
                    <Label htmlFor="pequeno" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Campus tranquilo</div>
                      <div className="text-sm text-muted-foreground">Ambiente más íntimo y centrado en los estudios</div>
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  ¿Cuál es tu presupuesto anual estimado?
                </h2>
                <p className="text-muted-foreground">
                  Incluye matrícula, alojamiento y gastos de vida
                </p>
              </div>
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-primary" data-testid="text-budget-value">
                    {answers.budget || 5000}€/año
                  </p>
                </div>
                <Slider
                  min={1000}
                  max={20000}
                  step={500}
                  value={[answers.budget || 5000]}
                  onValueChange={(value) => setAnswers({ ...answers, budget: value[0] })}
                  data-testid="slider-budget"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>1.000€</span>
                  <span>20.000€</span>
                </div>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  ¿En qué idiomas te gustaría estudiar?
                </h2>
                <p className="text-muted-foreground">
                  Selecciona todos los que domines
                </p>
              </div>
              <div className="space-y-3">
                {["Español", "Inglés", "Catalán", "Francés"].map((lang) => (
                  <div key={lang} className="flex items-center space-x-3 p-4 border rounded-lg">
                    <Checkbox
                      id={lang}
                      checked={answers.languages?.includes(lang)}
                      onCheckedChange={(checked) => {
                        const current = answers.languages || [];
                        const updated = checked
                          ? [...current, lang]
                          : current.filter((l: string) => l !== lang);
                        setAnswers({ ...answers, languages: updated });
                      }}
                      data-testid={`checkbox-language-${lang.toLowerCase()}`}
                    />
                    <Label htmlFor={lang} className="flex-1 cursor-pointer font-medium">
                      {lang}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  ¿Qué modalidad de estudio prefieres?
                </h2>
                <p className="text-muted-foreground">
                  Elige la que mejor se adapte a tu estilo de vida
                </p>
              </div>
              <RadioGroup value={answers.modality} onValueChange={(value) => setAnswers({ ...answers, modality: value })}>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="presencial" id="presencial" data-testid="radio-modality-presencial" />
                    <Label htmlFor="presencial" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Presencial</div>
                      <div className="text-sm text-muted-foreground">Clases en campus, interacción directa</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="online" id="online" data-testid="radio-modality-online" />
                    <Label htmlFor="online" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Online</div>
                      <div className="text-sm text-muted-foreground">Totalmente a distancia, máxima flexibilidad</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="mixta" id="mixta" data-testid="radio-modality-mixta" />
                    <Label htmlFor="mixta" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Semipresencial</div>
                      <div className="text-sm text-muted-foreground">Combina lo mejor de ambos formatos</div>
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            </div>
          )}

          {currentStep === 6 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  ¿Cómo prefieres aprender?
                </h2>
                <p className="text-muted-foreground">
                  Identifica tu estilo de aprendizaje predominante
                </p>
              </div>
              <RadioGroup value={answers.learningStyle} onValueChange={(value) => setAnswers({ ...answers, learningStyle: value })}>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="visual" id="visual" data-testid="radio-learning-visual" />
                    <Label htmlFor="visual" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Visual</div>
                      <div className="text-sm text-muted-foreground">Diagramas, gráficos y presentaciones</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="auditivo" id="auditivo" data-testid="radio-learning-auditivo" />
                    <Label htmlFor="auditivo" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Auditivo</div>
                      <div className="text-sm text-muted-foreground">Clases magistrales y discusiones</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover-elevate cursor-pointer">
                    <RadioGroupItem value="practico" id="practico" data-testid="radio-learning-practico" />
                    <Label htmlFor="practico" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Práctico</div>
                      <div className="text-sm text-muted-foreground">Proyectos, laboratorios y experiencias hands-on</div>
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            </div>
          )}

          {currentStep === 7 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-question-title">
                  ¿Cuál es tu nota media aproximada?
                </h2>
                <p className="text-muted-foreground">
                  Esto nos ayuda a mostrarte opciones realistas
                </p>
              </div>
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-primary" data-testid="text-grade-value">
                    {answers.grade || 7.0}
                  </p>
                </div>
                <Slider
                  min={5}
                  max={10}
                  step={0.1}
                  value={[answers.grade || 7.0]}
                  onValueChange={(value) => setAnswers({ ...answers, grade: value[0] })}
                  data-testid="slider-grade"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>5.0</span>
                  <span>10.0</span>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 p-4 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground text-center">
              💡 <strong>Recuerda:</strong> No hay respuestas buenas o malas. Sé honesto para obtener los mejores resultados.
            </p>
          </div>

          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 1}
              data-testid="button-back"
            >
              Atrás
            </Button>
            <Button 
              onClick={handleNext} 
              disabled={saveTestMutation.isPending}
              data-testid="button-next"
            >
              {saveTestMutation.isPending 
                ? "Guardando..." 
                : currentStep === totalSteps 
                  ? "Ver resultados" 
                  : "Siguiente"}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
