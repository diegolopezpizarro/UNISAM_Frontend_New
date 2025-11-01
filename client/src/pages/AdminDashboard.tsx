import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Shield, Plus, CheckCircle, XCircle } from "lucide-react";
import { format } from "date-fns";

const invitationCodeSchema = z.object({
  code: z.string().min(6, "El código debe tener al menos 6 caracteres"),
  universityName: z.string().min(3, "El nombre de universidad debe tener al menos 3 caracteres"),
});

type InvitationCodeFormValues = z.infer<typeof invitationCodeSchema>;

interface InvitationCode {
  id: number;
  code: string;
  universityName: string;
  used: boolean;
  usedByEmail: string | null;
  createdAt: string;
  usedAt: string | null;
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("invitation-codes");

  // Check if user is authenticated as admin
  const { data: user, isLoading: isLoadingUser } = useQuery({
    queryKey: ['/api/auth/user'],
  });

  const form = useForm<InvitationCodeFormValues>({
    resolver: zodResolver(invitationCodeSchema),
    defaultValues: {
      code: "",
      universityName: "",
    },
  });

  // Fetch invitation codes
  const { data: invitationCodes = [], isLoading: isLoadingCodes } = useQuery<InvitationCode[]>({
    queryKey: ['/api/admin/invitation-codes'],
  });

  // Create invitation code mutation
  const createCodeMutation = useMutation({
    mutationFn: async (formData: InvitationCodeFormValues) => {
      const res = await apiRequest("POST", "/api/admin/invitation-codes", formData);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Código creado",
        description: "El código de invitación fue creado exitosamente",
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/invitation-codes'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo crear el código de invitación",
      });
    },
  });

  const onSubmit = (data: InvitationCodeFormValues) => {
    createCodeMutation.mutate(data);
  };

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!isLoadingUser && (!user || (user as any).role !== 'admin')) {
      setLocation('/');
    }
  }, [isLoadingUser, user, setLocation]);

  if (isLoadingUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Cargando...</p>
      </div>
    );
  }

  if (!user || (user as any).role !== 'admin') {
    return null;
  }

  return (
    <>
      <Helmet>
        <title>Panel de Administración - UNISAM</title>
        <meta name="description" content="Panel de administración de UNISAM" />
      </Helmet>

      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Panel de Administración</h1>
          </div>
          <p className="text-muted-foreground">
            Administra códigos de invitación, universidades, cursos y contenido
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="invitation-codes" data-testid="tab-invitation-codes">
              Códigos de Invitación
            </TabsTrigger>
            <TabsTrigger value="universities" data-testid="tab-universities">
              Universidades
            </TabsTrigger>
            <TabsTrigger value="courses" data-testid="tab-courses">
              Cursos
            </TabsTrigger>
            <TabsTrigger value="blog" data-testid="tab-blog">
              Blog
            </TabsTrigger>
            <TabsTrigger value="content" data-testid="tab-content">
              Contenido
            </TabsTrigger>
          </TabsList>

          <TabsContent value="invitation-codes" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Crear Código de Invitación
                </CardTitle>
                <CardDescription>
                  Crea un nuevo código de invitación vinculado a una universidad específica
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="code"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Código de Invitación</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="UCM2025"
                              data-testid="input-code"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="universityName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre de Universidad</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Universidad Complutense de Madrid"
                              data-testid="input-university-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      disabled={createCodeMutation.isPending}
                      data-testid="button-create-code"
                    >
                      {createCodeMutation.isPending ? "Creando..." : "Crear Código"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Códigos de Invitación</CardTitle>
                <CardDescription>
                  Lista de todos los códigos de invitación creados
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingCodes ? (
                  <p className="text-muted-foreground text-center py-8">Cargando códigos...</p>
                ) : invitationCodes.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No hay códigos de invitación creados
                  </p>
                ) : (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Código</TableHead>
                          <TableHead>Universidad</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead>Usado Por</TableHead>
                          <TableHead>Creado</TableHead>
                          <TableHead>Usado</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {invitationCodes.map((code) => (
                          <TableRow key={code.id} data-testid={`row-code-${code.id}`}>
                            <TableCell className="font-mono font-semibold">
                              {code.code}
                            </TableCell>
                            <TableCell>{code.universityName}</TableCell>
                            <TableCell>
                              {code.used ? (
                                <Badge variant="secondary" className="gap-1">
                                  <CheckCircle className="w-3 h-3" />
                                  Usado
                                </Badge>
                              ) : (
                                <Badge variant="default" className="gap-1">
                                  <XCircle className="w-3 h-3" />
                                  Disponible
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-sm">
                              {code.usedByEmail || "-"}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {format(new Date(code.createdAt), "dd/MM/yyyy HH:mm")}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {code.usedAt
                                ? format(new Date(code.usedAt), "dd/MM/yyyy HH:mm")
                                : "-"}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="universities">
            <Card>
              <CardHeader>
                <CardTitle>Gestión de Universidades</CardTitle>
                <CardDescription>Administra el catálogo de universidades</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-center py-8">
                  Funcionalidad próximamente
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="courses">
            <Card>
              <CardHeader>
                <CardTitle>Gestión de Cursos</CardTitle>
                <CardDescription>Administra el catálogo de cursos y grados</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-center py-8">
                  Funcionalidad próximamente
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="blog">
            <Card>
              <CardHeader>
                <CardTitle>Gestión de Blog</CardTitle>
                <CardDescription>Administra publicaciones del blog</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-center py-8">
                  Funcionalidad próximamente
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content">
            <Card>
              <CardHeader>
                <CardTitle>Gestión de Contenido</CardTitle>
                <CardDescription>
                  Administra contenido general de la plataforma
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-center py-8">
                  Funcionalidad próximamente
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
