import { useState } from "react";
import { ChatbotModal } from "../ChatbotModal";
import { Button } from "@/components/ui/button";

export default function ChatbotModalExample() {
  const [open, setOpen] = useState(false);

  return (
    <div className="p-6">
      <Button onClick={() => setOpen(true)}>Abrir Chat</Button>
      <ChatbotModal open={open} onOpenChange={setOpen} />
    </div>
  );
}
