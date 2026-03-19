'use client';

interface ChatWelcomeProps {
  title: string;
  description: string;
  examples: string[];
  onExampleClick: (example: string) => void;
}

export default function ChatWelcome({ title, description, examples, onExampleClick }: ChatWelcomeProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto text-center">
      <h2 className="text-xl font-semibold text-gray-800 mb-3">{title}</h2>
      <p className="text-sm text-gray-500 mb-8 leading-relaxed">{description}</p>

      <div className="w-full space-y-3">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">예시 질문</p>
        {examples.map((example, i) => (
          <button
            key={i}
            onClick={() => onExampleClick(example)}
            className="w-full text-left rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}
