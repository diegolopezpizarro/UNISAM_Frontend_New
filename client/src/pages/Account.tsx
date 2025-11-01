import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Heart, Send, User as UserIcon, LogIn } from "lucide-react";
import type { TestResult, Favorite, UniversityLead } from "@shared/schema";
import { Link } from "wouter";

export default function Account() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: testResults, isLoading: testResultsLoading } = useQuery<TestResult[]>({
    queryKey: ["/api/test-results"],
    enabled: isAuthenticated,
  });

  const { data: favorites, isLoading: favoritesLoading } = useQuery<Favorite[]>({
    queryKey: ["/api/favorites"],
    enabled: isAuthenticated,
  });

  const { data: leads, isLoading: leadsLoading } = useQuery<UniversityLead[]>({
    queryKey: ["/api/leads"],
    enabled: isAuthenticated,
  });

  const getUserInitials = () => {
    if (!user) return "U";
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-32 w-full mb-6" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-8 text-center">
            <div className="mb-6">
              <LogIn className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h1 className="text-2xl font-bold mb-2" data-testid="text-login-required">
                Inicia sesión para acceder
              </h1>
              <p className="text-muted-foreground">
                Necesitas una cuenta para ver tu dashboard personal
              </p>
            </div>
            <Button asChild className="w-full" data-testid="button-login-page">
              <a href="/api/login">Iniciar sesión</a>
            </Button>
            <p className="text-sm text-muted-foreground mt-4">
              Puedes iniciar sesión con Google, Apple, GitHub, X/Twitter o Email
            </p>
          </Card>
        </div>
      </div>
    );
  }

  const latestTest = testResults?.[0];

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="text-page-title">
            Mi Cuenta
          </h1>
          <p className="text-muted-foreground">
            Gestiona tus resultados, favoritos y contactos con universidades
          </p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <UserIcon className="h-5 w-5" />
                Perfil
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.email || "User"} />
                  <AvatarFallback className="text-lg">{getUserInitials()}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-semibold text-lg" data-testid="text-user-name-profile">
                    {user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : "Usuario"}
                  </p>
                  <p className="text-muted-foreground" data-testid="text-user-email-profile">
                    {user?.email}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Calendar className="h-5 w-5" />
                Resultados del Test
              </CardTitle>
              <CardDescription>
                {testResults && testResults.length > 0
                  ? `Has completado ${testResults.length} test${testResults.length > 1 ? 's' : ''} de compatibilidad`
                  : "Aún no has completado el test de compatibilidad"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {testResultsLoading ? (
                <Skeleton className="h-32 w-full" />
              ) : latestTest ? (
                <div className="space-y-4">
                  <div className="p-4 bg-muted rounded-lg" data-testid="card-latest-test">
                    <div className="flex justify-between items-start mb-3">
                      <p className="font-semibold">Último test completado</p>
                      <Badge variant="secondary">
                        {new Date(latestTest.createdAt!).toLocaleDateString('es-ES')}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      {(() => {
                        if (!latestTest.answers || typeof latestTest.answers !== 'object') return null;
                        const answers = latestTest.answers as Record<string, any>;
                        return (
                          <>
                            {Array.isArray(answers.interests) && answers.interests.length > 0 && (
                              <div>
                                <p className="text-muted-foreground mb-1">Intereses:</p>
                                <div className="flex flex-wrap gap-1">
                                  {answers.interests.slice(0, 2).map((interest: string) => (
                                    <Badge key={interest} variant="outline" className="text-xs">
                                      {interest}
                                    </Badge>
                                  ))}
                                  {answers.interests.length > 2 && (
                                    <Badge variant="outline" className="text-xs">
                                      +{answers.interests.length - 2}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            )}
                            {answers.budget && (
                              <div>
                                <p className="text-muted-foreground mb-1">Presupuesto:</p>
                                <p className="font-medium">{answers.budget}€/año</p>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link href="/resultados" className="flex-1">
                      <Button variant="default" className="w-full" data-testid="button-view-results">
                        Ver resultados
                      </Button>
                    </Link>
                    <Link href="/test" className="flex-1">
                      <Button variant="outline" className="w-full" data-testid="button-retake-test">
                        Repetir test
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">
                    Completa nuestro test de compatibilidad para recibir recomendaciones personalizadas
                  </p>
                  <Link href="/test">
                    <Button data-testid="button-start-test">
                      Hacer el test ahora
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Heart className="h-5 w-5" />
                Mis Favoritos
              </CardTitle>
              <CardDescription>
                {favorites && favorites.length > 0
                  ? `Tienes ${favorites.length} elemento${favorites.length > 1 ? 's' : ''} guardado${favorites.length > 1 ? 's' : ''}`
                  : "Aún no has guardado ninguna universidad o grado"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {favoritesLoading ? (
                <Skeleton className="h-24 w-full" />
              ) : favorites && favorites.length > 0 ? (
                <div className="space-y-2">
                  {favorites.map((fav) => (
                    <div
                      key={fav.id}
                      className="p-3 border rounded-lg flex justify-between items-center"
                      data-testid={`favorite-item-${fav.id}`}
                    >
                      <div>
                        <p className="font-medium">
                          {fav.universityId && fav.degreeId
                            ? `Universidad ${fav.universityId} - Grado ${fav.degreeId}`
                            : fav.universityId
                            ? `Universidad ${fav.universityId}`
                            : `Grado ${fav.degreeId}`}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Guardado el {new Date(fav.createdAt!).toLocaleDateString('es-ES')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">
                    Guarda universidades y grados para acceder rápidamente a ellos
                  </p>
                  <Link href="/universidades">
                    <Button variant="outline" data-testid="button-browse-universities">
                      Explorar universidades
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Send className="h-5 w-5" />
                Universidades Contactadas
              </CardTitle>
              <CardDescription>
                {leads && leads.length > 0
                  ? `Has contactado con ${leads.length} universidad${leads.length > 1 ? 'es' : ''}`
                  : "Aún no has contactado con ninguna universidad"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {leadsLoading ? (
                <Skeleton className="h-24 w-full" />
              ) : leads && leads.length > 0 ? (
                <div className="space-y-2">
                  {leads.map((lead) => (
                    <div
                      key={lead.id}
                      className="p-3 border rounded-lg flex justify-between items-center"
                      data-testid={`lead-item-${lead.id}`}
                    >
                      <div>
                        <p className="font-medium">Universidad {lead.universityId}</p>
                        <p className="text-xs text-muted-foreground">
                          Contactado el {new Date(lead.createdAt!).toLocaleDateString('es-ES')}
                        </p>
                      </div>
                      <Badge variant={lead.status === 'new' ? 'secondary' : 'default'}>
                        {lead.status === 'new' ? 'Nuevo' : lead.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">
                    Cuando contactes una universidad, aparecerá aquí
                  </p>
                  <Link href="/universidades">
                    <Button variant="outline" data-testid="button-find-universities">
                      Buscar universidades
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
