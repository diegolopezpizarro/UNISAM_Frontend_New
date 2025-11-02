import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { GraduationCap, Building2 } from "lucide-react";
import { useLocation } from "wouter";

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Contraseña requerida"),
});

const registerSchema = z.object({
  universityName: z.string().min(2, "Nombre de universidad requerido"),
  email: z.string().email("Email inválido"),
  password: z.string().min(8, "Contraseña debe tener al menos 8 caracteres"),
  invitationCode: z.string().min(1, "Código de invitación requerido"),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export default function UniversityLogin() {
  const [isRegister, setIsRegister] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { universityName: "", email: "", password: "", invitationCode: "" },
  });

  // Reset forms when switching between login/register to clear browser autofill
  useEffect(() => {
    if (isRegister) {
      registerForm.reset();
    } else {
      loginForm.reset();
    }
  }, [isRegister, registerForm, loginForm]);

  const loginMutation = useMutation({
    mutationFn: async (data: LoginForm) => {
      const res = await apiRequest("POST", "/api/universidad/login", data);
      return res.json();
    },
    onSuccess: () => {
      // Invalidate auth cache so Navbar detects the new session
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      
      toast({
        title: "Inicio de sesión exitoso",
        description: "Bienvenido al portal universitario",
      });
      setLocation("/universidad/dashboard");
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error de autenticación",
        description: error.message || "Email o contraseña incorrectos",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterForm) => {
      const res = await apiRequest("POST", "/api/universidad/register", data);
      return res.json();
    },
    onSuccess: () => {
      // Invalidate auth cache so Navbar detects the new session
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      
      toast({
        title: "Registro exitoso",
        description: "Cuenta universitaria creada correctamente",
      });
      setLocation("/universidad/dashboard");
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error de registro",
        description: error.message || "No se pudo crear la cuenta",
      });
    },
  });

  const onLoginSubmit = (data: LoginForm) => {
    loginMutation.mutate(data);
  };

  const onRegisterSubmit = (data: RegisterForm) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Building2 className="h-12 w-12 text-primary" />
            <GraduationCap className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Portal Universitario</h1>
          <p className="text-muted-foreground">
            Gestiona tus leads y conversaciones con estudiantes
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{isRegister ? "Crear cuenta universitaria" : "Iniciar sesión"}</CardTitle>
            <CardDescription>
              {isRegister
                ? "Registra tu universidad para empezar a recibir leads"
                : "Accede al CRM y panel de control"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isRegister ? (
              <Form {...registerForm} key="register-form">
                <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4" autoComplete="off">
                  <FormField
                    control={registerForm.control}
                    name="universityName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre de la Universidad</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Universidad de Madrid"
                            autoComplete="nope-university-name"
                            name="university-institution-name"
                            data-testid="input-university-name"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={registerForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email institucional</FormLabel>
                        <FormControl>
                          <Input
                            type="text"
                            placeholder="admin@universidad.es"
                            autoComplete="nope-institutional-email"
                            name="institution-email-address"
                            data-testid="input-register-email"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={registerForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contraseña</FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="••••••••"
                            autoComplete="nope-new-password"
                            name="institution-password"
                            data-testid="input-register-password"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={registerForm.control}
                    name="invitationCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Código de invitación</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="UNISAM2025"
                            autoComplete="nope-invitation-code"
                            name="institution-invitation-code"
                            data-testid="input-invitation-code"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={registerMutation.isPending}
                    data-testid="button-register-submit"
                  >
                    {registerMutation.isPending ? "Creando cuenta..." : "Crear cuenta"}
                  </Button>
                </form>
              </Form>
            ) : (
              <Form {...loginForm} key="login-form">
                <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                  <FormField
                    control={loginForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="admin@universidad.es"
                            data-testid="input-login-email"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={loginForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contraseña</FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="••••••••"
                            data-testid="input-login-password"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={loginMutation.isPending}
                    data-testid="button-login-submit"
                  >
                    {loginMutation.isPending ? "Iniciando sesión..." : "Iniciar sesión"}
                  </Button>
                </form>
              </Form>
            )}

            <div className="mt-4 text-center">
              <Button
                variant="ghost"
                onClick={() => setIsRegister(!isRegister)}
                data-testid="button-toggle-register"
              >
                {isRegister
                  ? "¿Ya tienes cuenta? Inicia sesión"
                  : "¿No tienes cuenta? Regístrate"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          <p>¿Eres estudiante?</p>
          <Button variant="ghost" asChild>
            <a href="/" data-testid="link-student-portal">
              Ir al portal de estudiantes
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
