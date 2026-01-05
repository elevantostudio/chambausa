import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";

const Auth = () => {
  const [searchParams] = useSearchParams();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [civilName, setCivilName] = useState("");
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  const { signIn, signUp, resetPassword, updatePassword } = useAuth();
  const { toast } = useToast();

  // Check if user is coming from password reset link
  useEffect(() => {
    const isReset = searchParams.get('reset');
    if (isReset === 'true') {
      setIsResettingPassword(true);
      setIsLogin(true);
    }
  }, [searchParams]);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({
        title: "Email requerido",
        description: "Por favor ingresa tu email para resetear la contraseña",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    const { error } = await resetPassword(email);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Email enviado",
        description: "Revisa tu correo para el link de restablecimiento. Si no lo ves, revisa tu carpeta de spam.",
      });
      setShowForgotPassword(false);
    }
    setLoading(false);
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast({
        title: "Error",
        description: "Las contraseñas no coinciden",
        variant: "destructive",
      });
      return;
    }

    if (newPassword.length < 6) {
      toast({
        title: "Contraseña muy corta",
        description: "La contraseña debe tener al menos 6 caracteres",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    const { error } = await updatePassword(newPassword);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Contraseña actualizada",
        description: "Tu contraseña ha sido actualizada exitosamente",
      });
      setIsResettingPassword(false);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isResettingPassword) {
        await handlePasswordReset(e);
        return;
      }

      if (showForgotPassword) {
        await handleForgotPassword(e);
        return;
      }

      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) {
          toast({
            title: "Error de acceso",
            description: error.message,
            variant: "destructive",
          });
        }
      } else {
        if (!ageConfirmed) {
          toast({
            title: "Confirmación requerida",
            description: "Debes confirmar que eres mayor de 18 años para continuar con el Protocolo",
            variant: "destructive",
          });
          setLoading(false);
          return;
        }

        if (!civilName.trim()) {
          toast({
            title: "Campo requerido",
            description: "Debes proporcionar tu nombre civil",
            variant: "destructive",
          });
          setLoading(false);
          return;
        }

        const { data, error } = await signUp(email, password, civilName);
        if (error) {
          toast({
            title: "Error de registro",
            description: error.message,
            variant: "destructive",
          });
        } else {
          // Send registration webhook to Make.com (non-blocking)
          try {
            const { supabase } = await import("@/integrations/supabase/client");
            await supabase.functions.invoke('send-registration-webhook', {
              body: { email, civilName }
            });
          } catch (webhookError) {
            // Log but don't show error to user
            console.log('Webhook notification failed:', webhookError);
          }

          if (data?.user && !data.session) {
            toast({
              title: "Confirma tu correo",
              description: "Registro exitoso. Revisa tu bandeja de entrada (o spam) para confirmar tu cuenta y acceder al Protocolo.",
            });
            setIsLogin(true); // Switch to login view so they can login after confirming
          } else {
            toast({
              title: "Bienvenida al Protocolo",
              description: "Tu ritual comienza ahora.",
            });
          }
        }
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Terminal Header */}
        <div className="text-center space-y-2">
          <img
            src="/logo_Scarborn_Oct_2025.png"
            alt="Scarborn Protocol"
            className="h-16 md:h-20 w-auto mx-auto"
          />
          <p className="text-sm text-muted-foreground tracking-widest">
            SISTEMA DE ACCESO RESTRINGIDO
          </p>
        </div>

        {/* Auth Form */}
        <div className="border border-border bg-card p-8 ritual-glow">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-secondary uppercase tracking-wide text-xs">
                Identificador de Correo
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-background border-border focus:border-primary transition-colors"
                placeholder="tu@correo.com"
              />
            </div>

            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="civilName" className="text-secondary uppercase tracking-wide text-xs">
                  Nombre Civil
                </Label>
                <Input
                  id="civilName"
                  type="text"
                  value={civilName}
                  onChange={(e) => setCivilName(e.target.value)}
                  required={!isLogin}
                  className="bg-background border-border focus:border-primary transition-colors"
                  placeholder="Tu nombre actual"
                />
              </div>
            )}

            {isResettingPassword ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-secondary uppercase tracking-wide text-xs">
                    Nueva Contraseña
                  </Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    className="bg-background border-border focus:border-primary transition-colors"
                    placeholder="••••••••"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-secondary uppercase tracking-wide text-xs">
                    Confirmar Nueva Contraseña
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="bg-background border-border focus:border-primary transition-colors"
                    placeholder="••••••••"
                  />
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="password" className="text-secondary uppercase tracking-wide text-xs">
                  Código de Acceso
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required={!showForgotPassword}
                  disabled={showForgotPassword}
                  className="bg-background border-border focus:border-primary transition-colors"
                  placeholder="••••••••"
                />
              </div>
            )}

            {!isLogin && (
              <div className="flex items-start space-x-3 p-3 border border-primary/30 bg-primary/5 ritual-glow">
                <Checkbox
                  id="ageConfirm"
                  checked={ageConfirmed}
                  onCheckedChange={(checked) => setAgeConfirmed(checked as boolean)}
                  className="mt-0.5"
                />
                <Label
                  htmlFor="ageConfirm"
                  className="text-xs uppercase tracking-wide text-muted-foreground hover:text-secondary transition-colors cursor-pointer leading-relaxed"
                >
                  Confirmo que soy mayor de 18 años y acepto entrar al Protocolo SCARBORN
                </Label>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading || (!isLogin && !ageConfirmed && !showForgotPassword && !isResettingPassword) || (isResettingPassword && (!newPassword || !confirmPassword))}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold uppercase tracking-wider transition-all ritual-glow"
            >
              {loading
                ? "PROCESANDO..."
                : isResettingPassword
                  ? "ACTUALIZAR CONTRASEÑA"
                  : showForgotPassword
                    ? "ENVIAR LINK DE RESET"
                    : isLogin
                      ? "INICIAR RITUAL"
                      : "COMENZAR PROTOCOLO"}
            </Button>
          </form>

          {/* Toggle and Forgot Password */}
          <div className="mt-6 space-y-3 text-center">
            {isLogin && !showForgotPassword && !isResettingPassword && (
              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="block w-full text-sm text-primary hover:text-primary/80 transition-colors underline font-medium"
              >
                ¿Olvidaste tu contraseña?
              </button>
            )}
            {showForgotPassword && (
              <button
                type="button"
                onClick={() => {
                  setShowForgotPassword(false);
                  setIsResettingPassword(false);
                }}
                className="block w-full text-sm text-muted-foreground hover:text-secondary transition-colors"
              >
                Volver a iniciar sesión
              </button>
            )}
            {!showForgotPassword && !isResettingPassword && (
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setAgeConfirmed(false);
                }}
                className="text-sm text-muted-foreground hover:text-secondary transition-colors"
              >
                {isLogin
                  ? "¿Primera vez? Inicia tu ritual aquí"
                  : "¿Ya tienes acceso? Ingresa aquí"}
              </button>
            )}
            {isResettingPassword && (
              <button
                type="button"
                onClick={() => {
                  setIsResettingPassword(false);
                  setNewPassword("");
                  setConfirmPassword("");
                }}
                className="text-sm text-muted-foreground hover:text-secondary transition-colors"
              >
                Cancelar
              </button>
            )}
          </div>
        </div>

        {/* Age Restriction Warning */}
        <div className="text-center space-y-1 border border-destructive/30 bg-destructive/5 p-4 ritual-glow">
          <p className="text-sm font-bold text-destructive uppercase tracking-wider">
            Contenido explícito. Solo para mayores de 18 años.
          </p>
          <p className="text-xs text-muted-foreground italic">
            Al continuar, confirmas que estás lista para cruzar tu propio límite.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
