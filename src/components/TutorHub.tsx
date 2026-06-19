import { TutorPersona, TutorPersonaId } from '../types.js';
import { TUTOR_PERSONAS } from '../topics.js';
import { BookOpen, Flame, ShieldAlert, Award } from 'lucide-react';

interface TutorHubProps {
  selectedPersona: TutorPersonaId;
  onSelect: (id: TutorPersonaId) => void;
  suggestedTutor?: TutorPersonaId;
}

export default function TutorHub({ selectedPersona, onSelect, suggestedTutor }: TutorHubProps) {
  const personas = Object.values(TUTOR_PERSONAS);

  const getIconForTutor = (id: TutorPersonaId) => {
    switch (id) {
      case 'rizal':
        return <BookOpen className="w-5 h-5 text-revolutionary" id="rizal-hub-icon-1" />;
      case 'bonifacio':
        return <Flame className="w-5 h-5 text-revolutionary" id="rizal-hub-icon-2" />;
      case 'mabini':
        return <ShieldAlert className="w-5 h-5 text-revolutionary" id="rizal-hub-icon-3" />;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5" id="tutor-hub-container">
      {personas.map((persona) => {
        const isSelected = selectedPersona === persona.id;
        const isSuggested = suggestedTutor === persona.id;

        return (
          <div
            key={persona.id}
            id={`tutor-card-${persona.id}`}
            onClick={() => onSelect(persona.id)}
            className={`cursor-pointer rounded-none border-2 transition-all duration-300 relative overflow-hidden flex flex-col p-5 ${
              isSelected
                ? 'border-charcoal bg-parchment-dark shadow-[4px_4px_0px_0px_rgba(140,29,29,1)] scale-[1.01]'
                : 'border-charcoal bg-white hover:shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]'
            }`}
          >
            {isSuggested && (
              <span 
                className="absolute top-3 right-3 text-[9px] uppercase font-black tracking-widest px-2.5 py-1 bg-revolutionary text-white border border-charcoal rounded-none flex items-center gap-1"
                id={`tutor-badge-suggested-${persona.id}`}
              >
                <Award className="w-3.5 h-3.5 text-white" /> SUGGESTED
              </span>
            )}

            <div className="flex items-center gap-4 mb-4" id={`tutor-profile-head-${persona.id}`}>
              <div className="p-3 bg-parchment border-2 border-charcoal rounded-none relative shrink-0" id={`tutor-avatar-frame-${persona.id}`}>
                {getIconForTutor(persona.id)}
              </div>
              <div id={`tutor-meta-${persona.id}`}>
                <h3 className="font-serif italic font-black text-charcoal text-base leading-tight" id={`tutor-name-txt-${persona.id}`}>{persona.name}</h3>
                <p className="text-[10px] text-revolutionary font-mono uppercase tracking-wider font-bold" id={`tutor-title-txt-${persona.id}`}>{persona.title}</p>
              </div>
            </div>

            <p className="text-xs italic text-charcoal/80 border-l-2 border-revolutionary pl-3 mb-4 leading-relaxed font-serif" id={`tutor-quote-txt-${persona.id}`}>
              "{persona.quote}"
            </p>

            <div className="text-xs space-y-3 mt-auto" id={`tutor-style-frame-${persona.id}`}>
              <div>
                <span className="font-mono font-black text-[10px] tracking-widest text-charcoal/55 uppercase block mb-1">Socratic Directive:</span>
                <p className="text-charcoal leading-relaxed text-[11px] font-sans font-medium">{persona.styleDescription.split('.')[2] || persona.styleDescription}</p>
              </div>
              <div className="pt-2.5 border-t border-charcoal/10 flex flex-wrap gap-1.5" id={`tutor-themes-${persona.id}`}>
                {persona.focusTheme.split(',').map((theme, idx) => (
                  <span
                    key={idx}
                    className="text-[9px] font-black uppercase tracking-widest bg-white border border-charcoal text-charcoal px-2.5 py-0.5 rounded-none"
                    id={`tutor-theme-item-${persona.id}-${idx}`}
                  >
                    {theme.trim()}
                  </span>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
