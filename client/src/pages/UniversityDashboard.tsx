import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Users, MessageSquare, LogOut, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import type { UniversityLead } from "@shared/schema";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface UniversitySession {
  universityName: string;
  email: string;
  role: string;
}

export default function UniversityDashboard() {
  const { data: session, isLoading: sessionLoading } = useQuery<UniversitySession>({
    queryKey: ["/api/universidad/session"],
    retry: false,
  });

  const { data: leads = [], isLoading: leadsLoading } = useQuery<UniversityLead[]>({
    queryKey: ["/api/universidad/leads"],
    enabled: !!session,
  });

  const handleLogout = () => {
    window.location.href = "/api/universidad/logout";
  };

  if (sessionLoading) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-32 w-full mb-6" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-8 text-center">
            <Building2 className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h1 className="text-2xl font-bold mb-2">Acceso denegado</h1>
            <p className="text-muted-foreground mb-6">
              Debes iniciar sesión como universidad
            </p>
            <Button asChild data-testid="button-go-to-login">
              <a href="/universidad/login">Ir a login universitario</a>
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  const newLeads = leads.filter((l) => l.status === "new").length;
  const contactedLeads = leads.filter((l) => l.status === "contacted").length;
  const convertedLeads = leads.filter((l) => l.status === "converted").length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "new":
        return <Badge variant="default">Nuevo</Badge>;
      case "contacted":
        return <Badge variant="secondary">Contactado</Badge>;
      case "converted":
        return <Badge className="bg-emerald-700">Convertido</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Building2 className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-xl font-bold" data-testid="text-university-name">
                  {session.universityName}
                </h1>
                <p className="text-sm text-muted-foreground" data-testid="text-university-email">
                  {session.email}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" asChild data-testid="button-conversations">
                <Link href="/universidad/conversaciones">
                  <MessageSquare className="h-5 w-5 mr-2" />
                  Conversaciones
                </Link>
              </Button>
              <Button variant="ghost" onClick={handleLogout} data-testid="button-logout">
                <LogOut className="h-5 w-5 mr-2" />
                Cerrar sesión
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Dashboard CRM</h2>
          <p className="text-muted-foreground">
            Gestiona tus leads y conversaciones con estudiantes interesados
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Leads Nuevos</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-new-leads">
                {newLeads}
              </div>
              <p className="text-xs text-muted-foreground">Requieren atención</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Contactados</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-contacted-leads">
                {contactedLeads}
              </div>
              <p className="text-xs text-muted-foreground">En conversación</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Convertidos</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-converted-leads">
                {convertedLeads}
              </div>
              <p className="text-xs text-muted-foreground">Estudiantes captados</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Leads Recientes</CardTitle>
            <CardDescription>
              Estudiantes que han mostrado interés en tu universidad
            </CardDescription>
          </CardHeader>
          <CardContent>
            {leadsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : leads.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Aún no tienes leads</p>
              </div>
            ) : (
              <div className="space-y-3">
                {leads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                    data-testid={`lead-card-${lead.id}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <p className="font-medium" data-testid={`lead-student-${lead.id}`}>
                          Estudiante #{lead.userId.slice(0, 8)}
                        </p>
                        {getStatusBadge(lead.status)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <p>ID Universidad: {lead.universityId}</p>
                        <p>
                          Contacto:{" "}
                          {format(new Date(lead.createdAt!), "d MMM yyyy, HH:mm", {
                            locale: es,
                          })}
                        </p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/universidad/conversaciones">
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Ver conversación
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
