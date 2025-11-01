import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, LogOut, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { ConversationList } from "@/components/ConversationList";
import { MessageThread } from "@/components/MessageThread";

interface UniversitySession {
  universityName: string;
  email: string;
  role: string;
}

export default function UniversityConversations() {
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);

  const { data: session, isLoading: sessionLoading } = useQuery<UniversitySession>({
    queryKey: ["/api/universidad/session"],
    retry: false,
  });

  const handleLogout = () => {
    window.location.href = "/api/universidad/logout";
  };

  if (sessionLoading) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-32 w-full mb-6" />
          <Skeleton className="h-96 w-full" />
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
              <Button variant="ghost" asChild data-testid="button-dashboard">
                <Link href="/universidad/dashboard">
                  <ArrowLeft className="h-5 w-5 mr-2" />
                  Dashboard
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
        <div className="mb-6">
          <h2 className="text-3xl font-bold mb-2">Conversaciones</h2>
          <p className="text-muted-foreground">
            Gestiona las conversaciones con estudiantes interesados
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Bandeja de entrada</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-[350px_1fr] gap-4">
              <div className="border-r pr-4">
                <ConversationList
                  apiEndpoint="/api/universidad/conversations"
                  onSelectConversation={setSelectedConversationId}
                  selectedId={selectedConversationId}
                />
              </div>
              <div>
                {selectedConversationId ? (
                  <MessageThread conversationId={selectedConversationId} />
                ) : (
                  <div className="flex items-center justify-center h-96 text-muted-foreground">
                    <p>Selecciona una conversación para ver los mensajes</p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
