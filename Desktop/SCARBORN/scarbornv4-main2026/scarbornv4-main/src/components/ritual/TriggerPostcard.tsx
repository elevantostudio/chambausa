import scarbornLogo from "@/assets/scarborn-logo.png";
import scarbornTexture from "@/assets/scarborn-texture.png";
import { X } from "lucide-react";

interface TriggerPostcardProps {
  mainPhrase: string;
  subPhrase?: string;
  onClose?: () => void;
}

export const TriggerPostcard = ({ mainPhrase, subPhrase, onClose }: TriggerPostcardProps) => {
  return (
    <div 
      className="relative w-full max-w-2xl aspect-[16/10] rounded-lg overflow-hidden shadow-2xl"
      style={{
        backgroundImage: `url(${scarbornTexture})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Dark overlay for better text contrast */}
      <div className="absolute inset-0 bg-black/60" />
      
      {/* Close button */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-5 h-5 text-white" />
        </button>
      )}

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center p-8 text-center">
        {/* Logo */}
        <img 
          src={scarbornLogo} 
          alt="Scarborn" 
          className="w-48 mb-8 opacity-90"
        />

        {/* Main Phrase - Anton font, red color */}
        <h2 
          className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-4"
          style={{ 
            fontFamily: 'Anton, sans-serif',
            color: 'hsl(var(--primary))',
            textShadow: '0 2px 10px rgba(0,0,0,0.5)'
          }}
        >
          {mainPhrase}
        </h2>

        {/* Sub Phrase - Arvo font, white color */}
        {subPhrase && (
          <p 
            className="text-lg md:text-xl lg:text-2xl text-white max-w-xl"
            style={{ 
              fontFamily: 'Arvo, serif',
              textShadow: '0 2px 8px rgba(0,0,0,0.7)'
            }}
          >
            {subPhrase}
          </p>
        )}
      </div>
    </div>
  );
};
