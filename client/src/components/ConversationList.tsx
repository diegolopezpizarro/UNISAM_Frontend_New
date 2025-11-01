import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { MessageCircle } from "lucide-react";

interface Conversation {
  id: number;
  studentId: string;
  universityId: number;
  subject: string | null;
  status: string;
  lastMessageAt: string | null;
  createdAt: string;
}

interface ConversationListProps {
  selectedId: number | null;
  onSelectConversation: (id: number) => void;
  apiEndpoint?: string; // Optional: defaults to student endpoint
}

export function ConversationList({ selectedId, onSelectConversation, apiEndpoint = "/api/conversations" }: ConversationListProps) {
  // Fetch conversations with polling every 10 seconds
  const { data: conversations = [], isLoading } = useQuery<Conversation[]>({
    queryKey: [apiEndpoint],
    refetchInterval: 10000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Cargando conversaciones...</p>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <MessageCircle className="w-12 h-12 text-muted-foreground mb-4" />
        <h3 className="font-medium text-lg mb-2">No tienes conversaciones</h3>
        <p className="text-sm text-muted-foreground">
          Contacta a una universidad desde su página de detalle para iniciar una conversación.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2 p-4 overflow-y-auto">
      {conversations.map((conversation) => (
        <Card
          key={conversation.id}
          className={`p-4 cursor-pointer hover-elevate active-elevate-2 ${
            selectedId === conversation.id ? "bg-accent" : ""
          }`}
          onClick={() => onSelectConversation(conversation.id)}
          data-testid={`conversation-${conversation.id}`}
        >
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-medium truncate flex-1">
              {conversation.subject || "Sin asunto"}
            </h3>
            {conversation.status === "active" && (
              <Badge variant="secondary" className="ml-2">
                Activa
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {conversation.lastMessageAt
              ? `Último mensaje: ${format(
                  new Date(conversation.lastMessageAt),
                  "d MMM, HH:mm",
                  { locale: es }
                )}`
              : `Creada: ${format(
                  new Date(conversation.createdAt),
                  "d MMM yyyy",
                  { locale: es }
                )}`}
          </p>
        </Card>
      ))}
    </div>
  );
}
