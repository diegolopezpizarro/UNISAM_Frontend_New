import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface DeleteConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  itemName: string;
  onConfirm: () => Promise<void>;
}

export function DeleteConfirmationDialog({
  open,
  onOpenChange,
  title,
  description,
  itemName,
  onConfirm,
}: DeleteConfirmationDialogProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    if (!password) {
      setError("Por favor ingresa tu contraseña");
      return;
    }

    setIsVerifying(true);
    setError("");

    try {
      // Verify password with backend
      const verifyResponse = await apiRequest(
        "POST",
        "/api/admin/verify-password",
        { password }
      );
      const verifyData = await verifyResponse.json() as { valid: boolean };

      if (!verifyData.valid) {
        setError("Contraseña incorrecta");
        setIsVerifying(false);
        return;
      }

      // Password is valid, proceed with deletion
      setIsVerifying(false);
      setIsDeleting(true);

      try {
        await onConfirm();
        
        // Reset state and close dialog
        setPassword("");
        setError("");
        onOpenChange(false);
      } catch (deleteError: any) {
        setError(deleteError.message || "Error al eliminar");
      } finally {
        setIsDeleting(false);
      }
    } catch (error: any) {
      setError(error.message || "Error al verificar contraseña");
      setIsVerifying(false);
    }
  };

  const handleCancel = () => {
    setPassword("");
    setError("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-delete-confirmation">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>¡Advertencia!</strong> Esta acción es irreversible y eliminará
            permanentemente <strong>{itemName}</strong> de la base de datos.
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-password">
              Confirma tu contraseña de administrador
            </Label>
            <Input
              id="admin-password"
              type="password"
              placeholder="Ingresa tu contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleConfirm();
                }
              }}
              disabled={isVerifying || isDeleting}
              data-testid="input-admin-password"
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={isVerifying || isDeleting}
            data-testid="button-cancel-delete"
          >
            Cancelar
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={isVerifying || isDeleting}
            data-testid="button-confirm-delete"
          >
            {isVerifying
              ? "Verificando..."
              : isDeleting
              ? "Eliminando..."
              : "Eliminar Permanentemente"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
