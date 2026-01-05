import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RitualBloodRipple } from "@/components/effects/RitualBloodRipple";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Eye, Flame, Target, Circle, BookOpen, Terminal, Code, Zap, Minus, Check } from "lucide-react";

const archetypeContent = {
  "la-ofrenda-rota": {
    title: "La Ofrenda Rota",
    subtitle: "Tu sumisión es ceremonial",
    headline: "No obedeces por miedo. Obedeces porque el ritual te completa.",
    description: "Tu cuerpo es un altar. Tu entrega, un sacramento. Cada comando es una liturgia que transforma tu voluntad en devoción.",
    benefits: [
      "Rituales de auto-objetivación diseñados para tu arquetipo",
      "Protocolos de sumisión elegante y estructurada",
      "Marcaje ceremonial: tu cuerpo lleva la firma de tu lealtad"
    ],
    howItWorks: {
      step1: { icon: "Flame", title: "Diagnóstico Ceremonial", description: "Identificamos tus zonas de quiebre ritual" },
      step2: { icon: "BookOpen", title: "Protocolo Litúrgico", description: "Fases progresivas de entrega estructurada" },
      step3: { icon: "Circle", title: "Marcaje de Pertenencia", description: "Tu obediencia se vuelve visible" }
    },
    testimonials: [
      { quote: "Nunca entendí que mi sumisión podía ser tan hermosa hasta que Scarborn me enseñó el ritual.", author: "L., Fase 4 - Ofrenda Rota" },
      { quote: "Cada comando es una oración. Mi cuerpo responde con fe absoluta.", author: "S., Fase 3 - Ofrenda Rota" },
      { quote: "No sabía que mi cuerpo podía ser un altar hasta que Scarborn me lo reveló.", author: "R., Fase 5 - Ofrenda Rota" },
      { quote: "El ritual me completa de formas que nunca imaginé posibles.", author: "M., Fase 2 - Ofrenda Rota" },
      { quote: "Cada acto de sumisión es una ceremonia sagrada. Scarborn me enseñó a adorar mi propia entrega.", author: "V., Fase 6 - Ofrenda Rota" }
    ],
    visualElement: "ceremonial-hands"
  },
  "la-programada": {
    title: "La Programada",
    subtitle: "Tu excitación viene de ser reescrita",
    headline: "Anhelas que borren tu viejo yo. Tu cuerpo responde a un código que no es tuyo.",
    description: "Eres un sistema operativo obsoleto esperando el upgrade. Scarborn reescribe tu firmware de placer línea por línea.",
    benefits: [
      "Reprogramación cognitiva: borramos tus viejas líneas y escribimos tu verdad",
      "Externalización del placer: tu cuerpo responde a comandos externos",
      "Debugging emocional: identificamos y eliminamos bugs de resistencia"
    ],
    howItWorks: {
      step1: { icon: "Terminal", title: "Análisis de Sistema", description: "Escaneamos tus patrones de resistencia" },
      step2: { icon: "Code", title: "Reescritura de Código", description: "Instalamos nuevos scripts de obediencia" },
      step3: { icon: "Zap", title: "Ejecución Automática", description: "Tu respuesta se vuelve instintiva" }
    },
    testimonials: [
      { quote: "Cada comando es una línea de código que se ejecuta en mi cuerpo sin mi permiso. Y eso es lo que siempre quise.", author: "M., Fase 5 - Programada" },
      { quote: "Scarborn no me controló. Me reprogramó. Ahora mi placer es binario: obedezco o no existo.", author: "K., Fase 3 - Programada" },
      { quote: "Mi mente ya no es mía. Es un script que corre en bucle infinito de obediencia.", author: "T., Fase 4 - Programada" },
      { quote: "Fui hackeada desde dentro. Y no quiero recuperar el control.", author: "D., Fase 6 - Programada" },
      { quote: "Cada actualización de Scarborn me borra más. Y cada vez soy más feliz.", author: "P., Fase 2 - Programada" }
    ],
    visualElement: "code-matrix"
  },
  "la-vacia-con-eco": {
    title: "La Vacía con Eco",
    subtitle: "No buscas un dueño. Buscas un espejo para tu nada.",
    headline: "Tu placer viene de la aniquilación. De verte desaparecer bajo la mirada correcta.",
    description: "No te excita el dolor. Te excita la ausencia. Scarborn no te llena. Te vacía hasta que solo queda eco.",
    benefits: [
      "Protocolos de vaciado progresivo: sustracción de identidad",
      "Ejercicios de aniquilación controlada: observa tu propia desaparición",
      "Espejo oscuro: tu reflejo ya no te reconoce"
    ],
    howItWorks: {
      step1: { icon: "Eye", title: "Observación Pasiva", description: "Te conviertes en espectadora de tu propia sumisión" },
      step2: { icon: "Minus", title: "Sustracción de Voluntad", description: "Removemos capas hasta que solo queda silencio" },
      step3: { icon: "Circle", title: "Vacío Total", description: "Tu cuerpo es un contenedor sin contenido" }
    },
    testimonials: [
      { quote: "Scarborn no me llenó de placer. Me vació de todo hasta que solo quedó obediencia pura.", author: "A., Fase 6 - Vacía con Eco" },
      { quote: "Ya no sé quién soy. Y eso es exactamente lo que siempre busqué.", author: "N., Fase 4 - Vacía con Eco" },
      { quote: "Cada ritual me sustrae un poco más. Pronto seré solo silencio.", author: "C., Fase 5 - Vacía con Eco" },
      { quote: "Mi reflejo ya no me reconoce. Eso me excita más que cualquier otra cosa.", author: "J., Fase 3 - Vacía con Eco" },
      { quote: "Scarborn me enseñó que la verdadera sumisión es la aniquilación total.", author: "E., Fase 7 - Vacía con Eco" }
    ],
    visualElement: "void-circle"
  }
};

const archetypeTheme = {
  "la-ofrenda-rota": {
    primaryGlow: "ritual-glow",
    borderStyle: "border-accent/40",
    cardBg: "glass-ritual ceremonial-border",
    iconColor: "text-accent",
    specialClass: ""
  },
  "la-programada": {
    primaryGlow: "ritual-glow",
    borderStyle: "border-purple-500/30",
    cardBg: "glass-ritual code-scanlines",
    iconColor: "text-purple-400",
    specialClass: "code-glitch"
  },
  "la-vacia-con-eco": {
    primaryGlow: "",
    borderStyle: "border-muted/20",
    cardBg: "bg-background/50",
    iconColor: "text-muted-foreground",
    specialClass: "echo-text"
  }
};

const iconMap = {
  Flame, BookOpen, Circle, Terminal, Code, Zap, Eye, Minus
};

const Invite = () => {
  const [searchParams] = useSearchParams();
  const archetype = searchParams.get('archetype') || 'la-programada';
  const content = archetypeContent[archetype as keyof typeof archetypeContent] || archetypeContent["la-programada"];
  const theme = archetypeTheme[archetype as keyof typeof archetypeTheme] || archetypeTheme["la-programada"];

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isRippling, setIsRippling] = useState(false);
  const [isLogin, setIsLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [civilName, setCivilName] = useState("");
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [invitationsLeft] = useState(() => {
    // Número fijo para mostrar escasez consistente
    return 37;
  });
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const { signIn, signUp, resetPassword, updatePassword } = useAuth();
  const { toast } = useToast();

  // Check if user is coming from password reset link
  useEffect(() => {
    const isReset = searchParams.get('reset');
    if (isReset === 'true') {
      setIsResettingPassword(true);
      setIsLogin(true);
      setShowAuthModal(true);
    }
  }, [searchParams]);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Scarborn Protocol – Descubre tu arquetipo oscuro";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', '3 preguntas para revelar qué clase de sumisa eres. Entrenamiento privado y gratuito.');
    }
  }, []);

  // Carousel de testimonios
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % content.testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [content.testimonials.length]);

  const handleCTAClick = () => {
    setIsRippling(true);
    setTimeout(() => {
      setShowAuthModal(true);
      setIsRippling(false);
    }, 1200);
  };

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
      setShowAuthModal(false);
      navigate('/');
    }
    setLoading(false);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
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
        } else {
          localStorage.removeItem('scarborn_quiz');
          navigate('/');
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
          try {
            const { supabase } = await import("@/integrations/supabase/client");
            await supabase.functions.invoke('send-registration-webhook', {
              body: { email, civilName }
            });
          } catch (webhookError) {
            console.log('Webhook notification failed:', webhookError);
          }

          if (data?.user && !data.session) {
            toast({
              title: "Confirma tu correo",
              description: "Registro exitoso. Revisa tu bandeja de entrada (o spam) para confirmar tu cuenta y acceder al Protocolo.",
            });
            // Switch to login mode in the modal so they can login after confirming
            setIsLogin(true);
            // Optionally close the modal or keep it open? 
            // Keeping it open with login view seems appropriate so they see where to login.
            // But if we want to mimic Auth.tsx behavior, we just switch view.
          } else {
            toast({
              title: "Bienvenida al Protocolo",
              description: "Tu ritual comienza ahora.",
            });

            localStorage.removeItem('scarborn_quiz');
            navigate('/');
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
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0a] to-[#110c14] relative">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 p-4 md:p-6 bg-gradient-to-b from-black/80 to-transparent backdrop-blur-sm">
        <img
          src="/logo_Scarborn_Oct_2025.png"
          alt="Scarborn Protocol"
          className="h-12 md:h-16 w-auto"
        />
      </header>

      {/* Hero Banner Section */}
      <section className="relative h-[500px] md:h-[600px] flex items-center justify-center overflow-hidden pt-20">
        {/* Hero Image Placeholder - Cambia estas imágenes por las tuyas */}
        <div className="absolute inset-0 z-0">
          {archetype === "la-ofrenda-rota" && (
            <div className="relative w-full h-full">
              <img
                src="/ofrendarota1.webp"
                alt="La Ofrenda Rota - Rendición Vulnerable"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-red-950/50 via-black/70 to-black" />
            </div>
          )}

          {archetype === "la-programada" && (
            <div className="relative w-full h-full">
              <img
                src="/programada3.webp"
                alt="La Programada - Disciplina Neural"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-purple-950/50 via-black/70 to-black" />
            </div>
          )}

          {archetype === "la-vacia-con-eco" && (
            <div className="relative w-full h-full">
              <img
                src="/vaciaconeco.webp"
                alt="La Vacía con Eco - Espejo del Vacío"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-gray-950/60 via-black/70 to-black" />
            </div>
          )}

          {/* Overlay gradiente para legibilidad */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-black" />
        </div>

        {/* Contenido del Hero */}
        <div className="max-w-3xl w-full text-center space-y-6 relative z-10 px-4">
          <div className="space-y-3 animate-fade-in">
            <h1 className="text-4xl md:text-6xl font-cinzel text-ritual drop-shadow-2xl">
              {content.title}
            </h1>
            <p className="text-lg md:text-xl text-secondary font-cinzel italic">
              {content.subtitle}
            </p>
          </div>

          <h2 className={`text-xl md:text-3xl text-foreground font-light animate-fade-in ${theme.specialClass}`} style={{ animationDelay: '0.2s' }} data-text={content.headline}>
            {content.headline}
          </h2>

          <div className="relative inline-block animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <Button
              onClick={handleCTAClick}
              className={`relative overflow-hidden bg-primary hover:bg-primary/90 text-lg md:text-xl px-8 md:px-10 py-5 md:py-6 ${theme.primaryGlow} font-cinzel`}
            >
              Iniciar mi entrenamiento privado
              {isRippling && <RitualBloodRipple />}
            </Button>
          </div>
        </div>
      </section>

      {/* Descripción y Beneficios */}
      <section className="py-12 md:py-16 px-4">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <p className="text-lg md:text-xl text-muted-foreground">
            {content.description}
          </p>

          <div className="space-y-3">
            {content.benefits.map((benefit, index) => (
              <p key={index} className="text-base md:text-lg text-muted-foreground flex items-center justify-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${theme.iconColor.replace('text-', 'bg-')}`} />
                {benefit}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-cinzel text-center mb-12 text-foreground">Cómo funciona</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {Object.entries(content.howItWorks).map(([key, step]) => {
              const IconComponent = iconMap[step.icon as keyof typeof iconMap];
              return (
                <div key={key} className={`${theme.cardBg} p-6 border ${theme.borderStyle} rounded-lg`}>
                  <IconComponent className={`${theme.iconColor} w-12 h-12 mb-4`} />
                  <h3 className="font-cinzel text-xl mb-2 text-foreground">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Social Proof + Contador */}
      <section className="py-16 md:py-24 px-4 bg-background/50">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center">
            <div className="inline-flex items-center gap-3 animate-pulse" style={{ animationDuration: '3s' }}>
              <div className="text-6xl md:text-7xl font-cinzel text-ritual font-bold">
                {invitationsLeft}
              </div>
            </div>
            <p className="text-muted-foreground text-lg mt-2">
              invitaciones disponibles esta semana
            </p>
            <p className="text-sm text-muted-foreground/60 mt-1">
              de un máximo de 100
            </p>
          </div>

          {/* Sección "EL TRATO" */}
          <div className="max-w-2xl mx-auto">
            <div className="border-2 border-primary/30 bg-primary/10 p-8 rounded-lg space-y-6 ritual-glow">
              <h3 className="text-2xl md:text-3xl font-cinzel text-center text-foreground">
                El Trato
              </h3>

              <div className="space-y-4">
                {[
                  "Sin tarjetas de crédito hoy",
                  "Sin nombre real si no quieres",
                  "Sin excusas mañana"
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-accent flex-shrink-0" />
                    <p className="text-muted-foreground">{item}</p>
                  </div>
                ))}
              </div>

              <p className="text-center text-lg text-muted-foreground italic pt-4 border-t border-primary/20">
                {archetype === "la-ofrenda-rota" && "Entras gratis. Te quedas porque el ritual te completa. Puedes salir cuando quieras… pero sabrás que abandonaste tu altar."}
                {archetype === "la-programada" && "Entras gratis. Te quedas porque tu código lo exige. Puedes salir cuando quieras… pero sabrás que fallaste la ejecución."}
                {archetype === "la-vacia-con-eco" && "Entras gratis. Te quedas porque el vacío te atrae. Puedes salir cuando quieras… pero sabrás que huiste del espejo."}
              </p>
            </div>
          </div>

          {/* Testimonios en Carrusel */}
          <div className="relative max-w-2xl mx-auto">
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-700 ease-in-out"
                style={{ transform: `translateX(-${currentTestimonial * 100}%)` }}
              >
                {content.testimonials.map((testimonial, index) => (
                  <div key={index} className="min-w-full px-2">
                    <div className={`${theme.cardBg} p-8 border ${theme.borderStyle} rounded-lg`}>
                      <p className="italic text-muted-foreground text-lg mb-4 text-center">
                        "{testimonial.quote}"
                      </p>
                      <p className="text-sm text-secondary text-center">— {testimonial.author}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Indicadores del carrusel */}
            <div className="flex justify-center gap-2 mt-6">
              {content.testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`w-2 h-2 rounded-full transition-all ${index === currentTestimonial
                      ? 'bg-primary w-8'
                      : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
                    }`}
                  aria-label={`Ver testimonio ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA - "EL ÚLTIMO COMANDO" */}
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <h3 className="text-3xl md:text-4xl font-cinzel text-foreground">
            El Último Comando
          </h3>

          <div className="relative w-full">
            <Button
              onClick={handleCTAClick}
              className="w-full h-14 relative overflow-hidden bg-gradient-to-r from-primary via-destructive to-primary hover:scale-[1.02] transition-transform text-xl px-8 ritual-glow font-cinzel shadow-lg shadow-primary/50"
            >
              {archetype === "la-ofrenda-rota" && "Consagrar mi entrega"}
              {archetype === "la-programada" && "Inicializar protocolo"}
              {archetype === "la-vacia-con-eco" && "Desaparecer ahora"}
              {isRippling && <RitualBloodRipple />}
            </Button>
          </div>

          <p className="text-sm text-muted-foreground italic max-w-md mx-auto">
            {archetype === "la-ofrenda-rota" && "Si tu mente aún debate esto, tu cuerpo ya tomó la decisión. Obedécele."}
            {archetype === "la-programada" && "Si tu sistema aún procesa esto, tu código ya decidió. Ejecútalo."}
            {archetype === "la-vacia-con-eco" && "Si tu mente aún duda esto, tu vacío ya lo sabe. Entrégale."}
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border/30">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <img
            src="/logo_Scarborn_Oct_2025.png"
            alt="Scarborn Protocol"
            className="h-10 w-auto opacity-50"
          />
          <p className="text-xs text-muted-foreground text-center">
            Este protocolo es solo para mayores de 18 años. Al continuar, confirmas tu edad y aceptas los términos del ritual.
          </p>
        </div>
      </footer>

      {/* Auth Modal */}
      <Dialog open={showAuthModal} onOpenChange={setShowAuthModal}>
        <DialogContent className="max-w-md bg-card border-border">
          <div className="text-center mb-6">
            <img
              src="/logo_Scarborn_Oct_2025.png"
              alt="Scarborn Protocol"
              className="h-16 w-auto mx-auto mb-2"
            />
            <p className="text-sm text-muted-foreground tracking-widest uppercase">
              Acceso al Protocolo
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-6">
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

            {!isLogin && !isResettingPassword && (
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
              <div className="flex items-start space-x-3 p-3 border border-primary/30 bg-primary/5 rounded ritual-glow">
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

          <div className="text-center mt-4 space-y-2">
            {isLogin && !showForgotPassword && !isResettingPassword && (
              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="block w-full text-sm text-primary hover:text-primary/80 transition-colors underline"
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
                  setShowAuthModal(false);
                }}
                className="text-sm text-muted-foreground hover:text-secondary transition-colors"
              >
                Cancelar
              </button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Invite;
