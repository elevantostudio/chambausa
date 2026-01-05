import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const questions = [
  {
    id: 1,
    text: "Mira fijamente esta imagen y responde con la primera verdad que tu cuerpo siente:",
    subtitle: "¿Qué parte de ti desea romperse primero?",
    hasImage: true,
    options: [
      { text: "La voluntad", weight: "voluntad" },
      { text: "El orgullo", weight: "orgullo" },
      { text: "El miedo", weight: "miedo" },
      { text: "La cordura", weight: "cordura" }
    ]
  },
  {
    id: 2,
    text: "En el silencio de tu cuarto, cuando nadie te ve...",
    subtitle: "¿qué orden secreta esperas escuchar que sabes que obedecerías sin dudar?",
    options: [
      { text: "Arrodíllate", weight: "arrodillate" },
      { text: "Cállate", weight: "callate" },
      { text: "Mírame", weight: "mirame" },
      { text: "Espera", weight: "espera" }
    ]
  },
  {
    id: 3,
    text: "Si tu placer respondiera a una palabra que no es tuya...",
    subtitle: "¿qué tipo de dueño necesitaría esa voz?",
    options: [
      { text: "Espectador Oscuro", weight: "espectador" },
      { text: "Programador Frío", weight: "programador" },
      { text: "Dueño Ritualístico", weight: "dueno" },
      { text: "Vacío con Eco", weight: "vacio" }
    ]
  }
];

const Quiz = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Scarborn Protocol – Descubre tu arquetipo oscuro";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', '3 preguntas para revelar qué clase de sumisa eres. Entrenamiento privado y gratuito.');
    }
  }, []);

  const calculateArchetype = (answersArray: string[]) => {
    const [q1, q2, q3] = answersArray;
    
    // LA OFRENDA ROTA: voluntad + arrodillate + dueno
    if (q1 === 'voluntad' && q2 === 'arrodillate' && q3 === 'dueno') {
      return 'la-ofrenda-rota';
    }
    
    // LA PROGRAMADA: orgullo + callate + programador
    if (q1 === 'orgullo' && q2 === 'callate' && q3 === 'programador') {
      return 'la-programada';
    }
    
    // LA VACÍA CON ECO: cualquier combinación con "vacio"
    if (q3 === 'vacio') {
      return 'la-vacia-con-eco';
    }
    
    // Fallback por la respuesta de pregunta 3:
    if (q3 === 'dueno') return 'la-ofrenda-rota';
    if (q3 === 'programador') return 'la-programada';
    if (q3 === 'espectador') return 'la-vacia-con-eco';
    
    // Fallback final: La Ofrenda Rota
    return 'la-ofrenda-rota';
  };

  const handleContinue = () => {
    if (selectedOption === null) return;

    const newAnswers = [...answers, questions[currentQuestion].options[selectedOption].weight];
    
    // Save to localStorage
    localStorage.setItem('scarborn_quiz', JSON.stringify(newAnswers));
    
    setIsTransitioning(true);
    
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setAnswers(newAnswers);
        setCurrentQuestion(currentQuestion + 1);
        setSelectedOption(null);
        setIsTransitioning(false);
      } else {
        // Calculate archetype and navigate
        const archetype = calculateArchetype(newAnswers);
        navigate(`/invite?archetype=${archetype}`);
      }
    }, 300);
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#0a0a0a] to-[#110c14] p-4">
      {/* Header with Logo */}
      <header className="w-full py-6 flex justify-center">
        <img 
          src="/logo_Scarborn_Oct_2025.png" 
          alt="Scarborn Protocol" 
          className="h-12 md:h-16 object-contain"
        />
      </header>

      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-background/50 z-50">
        <div 
          className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center">
        {/* Card */}
        <div className="w-full max-w-md backdrop-blur-lg bg-card/50 border border-orange-500/40 rounded-lg p-8 ritual-glow">
          <div className={`transition-all duration-300 ${isTransitioning ? 'opacity-0 -translate-y-5' : 'opacity-100 translate-y-0'}`}>
            {/* Question Counter */}
            <div className="text-center mb-8">
              <span className="text-sm text-muted-foreground uppercase tracking-widest">
                Pregunta {currentQuestion + 1} de {questions.length}
              </span>
            </div>

            {/* Image placeholder for Question 1 */}
            {questions[currentQuestion].hasImage && (
              <div className="mb-8 flex justify-center">
                <div className="relative w-full max-w-sm aspect-[4/3] rounded-lg overflow-hidden border-2 border-primary/40 ritual-glow">
                  <img 
                    src="/imagenritualquiz.webp" 
                    alt="Imagen ritual Scarborn" 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}

            {/* Question */}
            <h2 className="text-2xl md:text-3xl font-cinzel text-center mb-4 text-foreground">
              {questions[currentQuestion].text}
            </h2>
            
            {questions[currentQuestion].subtitle && (
              <h3 className="text-lg md:text-xl font-cinzel text-center mb-12 text-muted-foreground italic">
                {questions[currentQuestion].subtitle}
              </h3>
            )}

            {/* Options */}
            <div className="space-y-4 mb-8">
              {questions[currentQuestion].options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedOption(index)}
                  className={`w-full p-4 text-left border rounded-md transition-all duration-300 ${
                    selectedOption === index
                      ? 'border-orange-500 bg-orange-500/10 shadow-[0_0_20px_rgba(249,115,22,0.5)]'
                      : 'border-border bg-card/30 hover:border-orange-500/50 hover:bg-card/50'
                  }`}
                >
                  <span className="text-foreground">{option.text}</span>
                </button>
              ))}
            </div>

            {/* Continue Button */}
            {selectedOption !== null && (
              <Button
                onClick={handleContinue}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold uppercase tracking-wider ritual-glow animate-fade-in"
              >
                {currentQuestion === questions.length - 1 ? 'Cruzar el umbral' : 'Continuar'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Footer Disclaimer */}
      <footer className="w-full py-4 text-center">
        <p className="text-xs text-muted-foreground">
          Solo para mayores de 18 años. Contenido adulto consensuado.
        </p>
      </footer>
    </div>
  );
};

export default Quiz;
