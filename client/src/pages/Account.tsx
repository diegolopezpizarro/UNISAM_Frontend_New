import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Account() {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-page-title">
            Tu cuenta
          </h1>
          <p className="text-muted-foreground">
            {isLogin ? "Accede a tu cuenta para ver tus resultados guardados" : "Crea una cuenta gratuita para guardar tus resultados"}
          </p>
        </div>

        <Card className="p-8">
          <Tabs value={isLogin ? "login" : "register"} onValueChange={(val) => setIsLogin(val === "login")}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login" data-testid="tab-login">Iniciar sesión</TabsTrigger>
              <TabsTrigger value="register" data-testid="tab-register">Registrarse</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email-login">Email</Label>
                <Input id="email-login" type="email" placeholder="tu@email.com" data-testid="input-email-login" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-login">Contraseña</Label>
                <Input id="password-login" type="password" placeholder="••••••••" data-testid="input-password-login" />
              </div>
              <Button className="w-full" data-testid="button-submit-login">
                Iniciar sesión
              </Button>
              <div className="text-center">
                <a href="#" className="text-sm text-primary hover:underline" data-testid="link-forgot-password">
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
            </TabsContent>

            <TabsContent value="register" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre completo</Label>
                <Input id="name" placeholder="Juan Pérez" data-testid="input-name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email-register">Email</Label>
                <Input id="email-register" type="email" placeholder="tu@email.com" data-testid="input-email-register" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-register">Contraseña</Label>
                <Input id="password-register" type="password" placeholder="••••••••" data-testid="input-password-register" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-confirm">Confirmar contraseña</Label>
                <Input id="password-confirm" type="password" placeholder="••••••••" data-testid="input-password-confirm" />
              </div>
              <Button className="w-full" data-testid="button-submit-register">
                Crear cuenta
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                Al registrarte, aceptas nuestros{" "}
                <a href="/legal/terminos" className="text-primary hover:underline">
                  términos de servicio
                </a>{" "}
                y{" "}
                <a href="/legal/privacidad" className="text-primary hover:underline">
                  política de privacidad
                </a>
              </p>
            </TabsContent>
          </Tabs>
        </Card>

        <div className="mt-8 p-6 bg-muted/50 rounded-lg text-center">
          <p className="text-sm text-muted-foreground">
            <strong>Nota:</strong> Esta es una interfaz de demostración. En la versión completa, podrás crear una cuenta real para guardar tus resultados, comparaciones y preferencias.
          </p>
        </div>
      </div>
    </div>
  );
}
