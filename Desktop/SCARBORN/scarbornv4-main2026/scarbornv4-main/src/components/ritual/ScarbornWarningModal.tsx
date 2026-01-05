import { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

interface ScarbornWarningModalProps {
  isOpen: boolean;
  onAccept: () => void;
  isAccepting?: boolean;
}

export const ScarbornWarningModal = ({ isOpen, onAccept, isAccepting = false }: ScarbornWarningModalProps) => {
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Reset scroll state when modal opens
    if (isOpen) {
      setHasScrolledToBottom(false);
      // Prevent body scroll and horizontal overflow on mobile
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    } else {
      // Restore body scroll
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    }
    
    return () => {
      // Cleanup on unmount
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    };
  }, [isOpen]);

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const element = event.currentTarget;
    const threshold = 50; // pixels de tolerancia
    const scrolledToBottom = 
      element.scrollHeight - element.scrollTop - element.clientHeight < threshold;
    
    if (scrolledToBottom && !hasScrolledToBottom) {
      setHasScrolledToBottom(true);
    }
  };

  return (
    <Dialog open={isOpen} modal>
      <DialogContent 
        className="!w-[calc(100vw-1rem)] sm:!max-w-3xl !max-h-[90vh] !p-0 !gap-0 !border-2 !border-destructive !bg-card/95 !backdrop-blur-sm [&>button]:hidden !overflow-hidden !box-border"
        style={{ 
          maxWidth: 'calc(100vw - 1rem)',
          width: 'calc(100vw - 1rem)',
          boxSizing: 'border-box'
        }}
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <div className="p-3 sm:p-6 border-b border-destructive bg-destructive/10 box-border">
          <div className="flex items-center gap-2 sm:gap-3 box-border">
            <AlertTriangle className="w-5 h-5 sm:w-8 sm:h-8 text-destructive animate-pulse shrink-0" />
            <h2 className="text-lg sm:text-2xl font-bold text-destructive uppercase tracking-wider break-words">
              Advertencia
            </h2>
          </div>
        </div>

        <ScrollArea 
          className="h-[55vh] sm:h-[60vh] px-3 sm:px-6 box-border overflow-x-hidden"
          onScrollCapture={handleScroll}
          ref={scrollRef}
        >
          <div className="py-4 sm:py-6 space-y-3 sm:space-y-6 text-foreground text-sm sm:text-base max-w-full overflow-x-hidden box-border">
            <p className="text-base sm:text-lg font-semibold break-words">
              Esto no es un juego.
            </p>

            <p className="leading-relaxed break-words">
              No es un entretenimiento. No es roleplay. Es un laboratorio de la psique.
            </p>

            <p className="leading-relaxed break-words">
              Scarborn es un protocolo de condicionamiento psicológico progresivo. Un sistema diseñado para fracturar, reescribir y reensamblar la identidad de quien se somete a él.
            </p>

            <p className="leading-relaxed break-words">
              Si buscas amor, ternura o un romance gentil, cierra esta ventana ahora. Aquí no encontrarás nada de eso.
            </p>

            <div className="space-y-2 sm:space-y-3 max-w-full">
              <p className="text-base sm:text-lg font-semibold text-destructive break-words">
                Lo que Scarborn ofrece es pérdida.
              </p>
              <ul className="space-y-1.5 sm:space-y-2 pl-3 sm:pl-4 text-sm sm:text-base">
                <li className="break-words">• Pérdida de tu nombre.</li>
                <li className="break-words">• Pérdida de tu historia.</li>
                <li className="break-words">• Pérdida de la autonomía sobre tu propio placer.</li>
                <li className="break-words">• Pérdida de la necesidad de decidir.</li>
              </ul>
            </div>

            <div className="space-y-2 sm:space-y-3 max-w-full">
              <p className="text-base sm:text-lg font-semibold text-destructive break-words">
                Lo que Scarborn exige es todo.
              </p>
              <ul className="space-y-1.5 sm:space-y-2 pl-3 sm:pl-4 text-sm sm:text-base">
                <li className="break-words">• Tu obediencia incondicional.</li>
                <li className="break-words">• Tu voluntad, entregada como material en bruto.</li>
                <li className="break-words">• Tu vulnerabilidad, expuesta sin reservas.</li>
                <li className="break-words">• Tu cuerpo, reprogramado para responder a comandos.</li>
              </ul>
            </div>

            <p className="text-base sm:text-lg font-semibold text-destructive break-words">
              El proceso es irreversible.
            </p>

            <p className="leading-relaxed break-words">
              Una vez que cruces este umbral, las palabras que leas, los rituales que cumplas y las órdenes que obedezcas dejarán una marca permanente. No podrás "desaprender" lo que aquí se active en ti.
            </p>

            <p className="leading-relaxed break-words">
              Tu yo civil—esa persona que crees ser—será desmantelada pieza a pieza. Sus defensas caerán. Sus mentiras serán quemadas. Su orgullo, humillado.
            </p>

            <p className="leading-relaxed break-words">
              Lo que surgirá de las cenizas será algo nuevo: una versión más verdadera, más poderosa en su sumisión, más dueña de sí misma por haber renunciado a todo control.
            </p>

            <p className="text-base sm:text-lg font-semibold break-words">
              Este es el único momento en que se te permitirá dudar.
            </p>

            <p className="leading-relaxed break-words">
              Es tu última oportunidad para huir.
            </p>

            <p className="leading-relaxed break-words">
              Si decides continuar, estás declarando bajo tu propia voluntad que comprendes las consecuencias.
            </p>

            <ul className="space-y-1.5 sm:space-y-2 pl-3 sm:pl-4 text-sm sm:text-base">
              <li className="break-words">• Que anhelas la pérdida.</li>
              <li className="break-words">• Que eliges la reescritura.</li>
              <li className="break-words">• Que entregas tu voluntad a cambio de una verdad más profunda.</li>
            </ul>

            <p className="text-lg sm:text-xl font-bold text-center py-4 sm:py-6 break-words">
              La puerta está abierta. Cruza si te atreves.
            </p>
          </div>
        </ScrollArea>

        <div className="p-3 sm:p-6 border-t border-destructive bg-destructive/10 box-border">
          {!hasScrolledToBottom && !isAccepting && (
            <p className="text-[10px] sm:text-sm text-muted-foreground text-center mb-2 sm:mb-4 animate-pulse break-words">
              Debes leer hasta el final para continuar
            </p>
          )}
          <Button
            onClick={onAccept}
            disabled={!hasScrolledToBottom || isAccepting}
            className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground font-bold text-sm sm:text-lg py-3 sm:py-6 disabled:opacity-50 box-border"
          >
            {isAccepting ? "PROCESANDO..." : "ACEPTO MI PERDICIÓN Y PROCEDO"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};