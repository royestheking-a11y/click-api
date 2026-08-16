import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './Card';
import { ClarificationQuestion } from '@clickapi/types';

interface ClarificationCardProps {
  questions: ClarificationQuestion[];
  onAnswer: (id: string, answer: string | boolean) => void;
}

export function ClarificationCard({ questions, onAnswer }: ClarificationCardProps) {
  if (!questions || questions.length === 0) return null;

  return (
    <Card className="border-border-subtle bg-background-surface">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 text-status-warning">
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          Clarification Required
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {questions.map(q => (
          <div key={q.id} className="space-y-3">
            <h4 className="text-sm font-medium text-text-primary">{q.question}</h4>
            
            {q.type === 'multiple-choice' && q.options && (
              <div className="flex flex-col gap-2">
                {q.options.map(opt => (
                  <label key={opt} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${q.answer === opt ? 'border-brand-primary bg-brand-primary/10' : 'border-border-subtle bg-background-elevated hover:border-border'}`}>
                    <input 
                      type="radio" 
                      name={q.id} 
                      value={opt}
                      checked={q.answer === opt}
                      onChange={() => onAnswer(q.id, opt)}
                      className="w-4 h-4 text-brand-primary focus:ring-brand-primary bg-background border-border"
                    />
                    <span className="text-sm text-text-primary">{opt}</span>
                  </label>
                ))}
              </div>
            )}

            {q.type === 'boolean' && (
              <div className="flex gap-3">
                <button 
                  onClick={() => onAnswer(q.id, true)}
                  className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${q.answer === true ? 'border-brand-primary bg-brand-primary/10 text-brand-primary' : 'border-border-subtle bg-background-elevated text-text-secondary hover:border-border'}`}
                >
                  Yes
                </button>
                <button 
                  onClick={() => onAnswer(q.id, false)}
                  className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${q.answer === false ? 'border-brand-primary bg-brand-primary/10 text-brand-primary' : 'border-border-subtle bg-background-elevated text-text-secondary hover:border-border'}`}
                >
                  No
                </button>
              </div>
            )}
            
            {q.type === 'text' && (
              <input 
                type="text"
                value={(q.answer as string) || ''}
                onChange={e => onAnswer(q.id, e.target.value)}
                placeholder="Your answer..."
                className="w-full bg-background-elevated border border-border rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-brand-primary"
              />
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
