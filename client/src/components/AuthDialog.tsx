import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Building2, UserPlus } from "lucide-react";
import { useLocation } from "wouter";

interface AuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthDialog({ open, onOpenChange }: AuthDialogProps) {
  const [, setLocation] = useLocation();

  const handleStudentRegister = () => {
    onOpenChange(false);
    window.location.href = "/api/login";
  };

  const handleStudentLogin = () => {
    onOpenChange(false);
    window.location.href = "/api/login";
  };

  const handleUniversityAccess = () => {
    onOpenChange(false);
    setLocation("/universidad/login");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Bienvenido a UNISAM</DialogTitle>
          <DialogDescription>
            Selecciona cómo deseas acceder a la plataforma
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <button
            onClick={handleStudentRegister}
            className="text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg"
            data-testid="card-student-register"
          >
            <Card className="hover-elevate transition-all h-full">
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <UserPlus className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg">Registrarme como estudiante</CardTitle>
                    <CardDescription className="mt-1.5">
                      Crea tu cuenta, realiza el test de compatibilidad y descubre tu universidad ideal
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md text-center font-medium">
                  Crear cuenta de estudiante
                </div>
              </CardContent>
            </Card>
          </button>

          <button
            onClick={handleStudentLogin}
            className="text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg"
            data-testid="card-student-login"
          >
            <Card className="hover-elevate transition-all h-full">
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <GraduationCap className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg">Iniciar sesión como estudiante</CardTitle>
                    <CardDescription className="mt-1.5">
                      Accede a tus resultados, favoritos y mensajes con universidades
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="w-full px-4 py-2 border border-input bg-background rounded-md text-center font-medium">
                  Acceder con mi cuenta
                </div>
              </CardContent>
            </Card>
          </button>

          <button
            onClick={handleUniversityAccess}
            className="text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg"
            data-testid="card-university-access"
          >
            <Card className="hover-elevate transition-all h-full">
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg bg-secondary/10">
                    <Building2 className="h-6 w-6 text-secondary-foreground" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg">Acceso universitario</CardTitle>
                    <CardDescription className="mt-1.5">
                      Portal CRM para gestionar leads y conversaciones con estudiantes
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="w-full px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-center font-medium">
                  Acceder como universidad
                </div>
              </CardContent>
            </Card>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
