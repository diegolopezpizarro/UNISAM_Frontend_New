import { useState } from "react";
import { ConversationList } from "@/components/ConversationList";
import { MessageThread } from "@/components/MessageThread";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { MessageCircle } from "lucide-react";

export default function Messages() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);

  // Redirect to login if not authenticated
  if (!isLoading && !isAuthenticated) {
    setLocation("/");
    return null;
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Mis Mensajes</h1>
        <p className="text-muted-foreground">
          Conversa con las universidades que te interesan
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[calc(100vh-250px)]">
        {/* Conversations sidebar */}
        <Card className="md:col-span-1 flex flex-col overflow-hidden">
          <div className="border-b p-4">
            <h2 className="font-semibold flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              Conversaciones
            </h2>
          </div>
          <div className="flex-1 overflow-hidden">
            <ConversationList
              selectedId={selectedConversationId}
              onSelectConversation={setSelectedConversationId}
            />
          </div>
        </Card>

        {/* Messages panel */}
        <Card className="md:col-span-2 flex flex-col overflow-hidden">
          {selectedConversationId ? (
            <MessageThread conversationId={selectedConversationId} />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">
                  Selecciona una conversación
                </h3>
                <p className="text-sm text-muted-foreground">
                  Elige una conversación de la lista para ver los mensajes
                </p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
