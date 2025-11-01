import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
            className="text-left w-full rounded-xl border bg-card border-card-border text-card-foreground shadow-sm hover-elevate transition-all"
            data-testid="card-student-register"
          >
            <div className="flex flex-col space-y-1.5 p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <UserPlus className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="text-lg font-semibold leading-none tracking-tight">
                    Registrarme como estudiante
                  </div>
                  <div className="text-sm text-muted-foreground mt-1.5">
                    Crea tu cuenta, realiza el test de compatibilidad y descubre tu universidad ideal
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 pt-0">
              <div className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md text-center font-medium">
                Crear cuenta de estudiante
              </div>
            </div>
          </button>

          <button
            onClick={handleStudentLogin}
            className="text-left w-full rounded-xl border bg-card border-card-border text-card-foreground shadow-sm hover-elevate transition-all"
            data-testid="card-student-login"
          >
            <div className="flex flex-col space-y-1.5 p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <GraduationCap className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="text-lg font-semibold leading-none tracking-tight">
                    Iniciar sesión como estudiante
                  </div>
                  <div className="text-sm text-muted-foreground mt-1.5">
                    Accede a tus resultados, favoritos y mensajes con universidades
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 pt-0">
              <div className="w-full px-4 py-2 border border-input bg-background rounded-md text-center font-medium">
                Acceder con mi cuenta
              </div>
            </div>
          </button>

          <button
            onClick={handleUniversityAccess}
            className="text-left w-full rounded-xl border bg-card border-card-border text-card-foreground shadow-sm hover-elevate transition-all"
            data-testid="card-university-access"
          >
            <div className="flex flex-col space-y-1.5 p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-secondary/10">
                  <Building2 className="h-6 w-6 text-secondary-foreground" />
                </div>
                <div className="flex-1">
                  <div className="text-lg font-semibold leading-none tracking-tight">
                    Acceso universitario
                  </div>
                  <div className="text-sm text-muted-foreground mt-1.5">
                    Portal CRM para gestionar leads y conversaciones con estudiantes
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 pt-0">
              <div className="w-full px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-center font-medium">
                Acceder como universidad
              </div>
            </div>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
