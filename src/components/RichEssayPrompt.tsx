import React from 'react';

interface RichEssayPromptProps {
  text: string;
  className?: string;
}

const ARABIC_RE = /[\u0600-\u06FF]/;

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-slate-950">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

export const RichEssayPrompt: React.FC<RichEssayPromptProps> = ({
  text,
  className = '',
}) => {
  const lines = text.split('\n');

  return (
    <div className={`space-y-3 ${className}`}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return null;

        if (ARABIC_RE.test(trimmed)) {
          return (
            <p
              key={idx}
              dir="rtl"
              lang="ar"
              className="text-right font-serif text-xl sm:text-2xl leading-loose text-slate-900 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3"
            >
              {trimmed}
            </p>
          );
        }

        const isTranslation = trimmed.startsWith('Artinya:');
        return (
          <p
            key={idx}
            className={
              isTranslation
                ? 'text-sm italic text-slate-700 leading-relaxed'
                : 'text-sm sm:text-base text-slate-800 leading-relaxed'
            }
          >
            {renderInlineBold(trimmed)}
          </p>
        );
      })}
    </div>
  );
};
