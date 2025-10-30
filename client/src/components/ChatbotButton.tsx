import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatbotButtonProps {
  onClick: () => void;
}

export function ChatbotButton({ onClick }: ChatbotButtonProps) {
  return (
    <Button
      size="icon"
      className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg"
      onClick={onClick}
      data-testid="button-chatbot"
    >
      <MessageCircle className="h-6 w-6" />
    </Button>
  );
}
