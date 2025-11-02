import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const adminLoginSchema = z.object({
  username: z.string().min(1, "Usuario requerido"),
  password: z.string().min(1, "Contraseña requerida"),
});

type AdminLoginFormValues = z.infer<typeof adminLoginSchema>;

export function AdminLoginButton() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Ocultar el botón si el usuario es universidad o admin
  const isUniversityOrAdmin = user?.role === "admin" || user?.role === "university_admin" || user?.role === "university_agent";
  
  if (isUniversityOrAdmin) {
    return null;
  }

  const form = useForm<AdminLoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (formData: AdminLoginFormValues) => {
      const res = await apiRequest("POST", "/api/admin/login", formData);
      return await res.json();
    },
    onSuccess: async () => {
      // Invalidate auth query to fetch with new session cookie
      await queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      
      toast({
        title: "Login exitoso",
        description: "Bienvenido, administrador",
      });
      setOpen(false);
      form.reset();
      
      // Small delay to ensure cookie is set before navigation
      setTimeout(() => {
        setLocation("/admin");
      }, 100);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error de autenticación",
        description: error.message || "Credenciales inválidas",
      });
    },
  });

  const onSubmit = (data: AdminLoginFormValues) => {
    loginMutation.mutate(data);
  };

  return (
    <>
      <Button
        variant="default"
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 z-[9999] gap-2 shadow-xl"
        style={{ position: 'fixed', bottom: '5rem', right: '1rem' }}
        data-testid="button-admin-login"
      >
        <Shield className="w-4 h-4" />
        Administrador
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md" data-testid="dialog-admin-login">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Acceso de Administrador
            </DialogTitle>
            <DialogDescription>
              Ingresa tus credenciales de administrador para acceder al panel de control.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Usuario</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="text"
                        placeholder="Unisam2025"
                        autoComplete="username"
                        data-testid="input-admin-username"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contraseña</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="password"
                        placeholder="••••••••"
                        autoComplete="current-password"
                        data-testid="input-admin-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setOpen(false);
                    form.reset();
                  }}
                  className="flex-1"
                  data-testid="button-admin-cancel"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={loginMutation.isPending}
                  className="flex-1"
                  data-testid="button-admin-submit"
                >
                  {loginMutation.isPending ? "Ingresando..." : "Ingresar"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
