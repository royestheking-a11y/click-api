import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './Card';
import { Badge } from './Badge';
import { AnalysisConfidence } from '@clickapi/types';

interface AnalysisCardProps {
  summary: string;
  confidence: AnalysisConfidence;
}

export function AnalysisCard({ summary, confidence }: AnalysisCardProps) {
  const getConfidenceBadge = () => {
    switch (confidence) {
      case 'high': return <Badge variant="success">High Confidence</Badge>;
      case 'medium': return <Badge variant="warning">Medium Confidence</Badge>;
      case 'low': return <Badge variant="danger">Low Confidence</Badge>;
      default: return null;
    }
  };

  return (
    <Card className="border-border-brand bg-brand-primary-light/5 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-1 h-full bg-brand-primary"></div>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 text-brand-primary">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </svg>
          AI Workflow Analysis
        </CardTitle>
        {getConfidenceBadge()}
      </CardHeader>
      <CardContent>
        <p className="text-text-secondary text-sm leading-relaxed">{summary}</p>
        {confidence === 'low' && (
          <p className="text-status-warning text-xs mt-3 flex items-center gap-1.5">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            The AI is less confident about this workflow. Please review the suggestions carefully.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
