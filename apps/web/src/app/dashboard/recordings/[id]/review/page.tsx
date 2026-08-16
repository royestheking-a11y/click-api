'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { apiClient } from '@/services/api';
import { WorkflowAnalysis, Recording, ApiParameter, HttpMethod } from '@clickapi/types';
import { AnalysisCard, SuggestionsForm, ClarificationCard, Button, LoadingState } from '@/components/ui';

export default function ReviewRecordingPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [recording, setRecording] = useState<Recording | null>(null);
  const [analysis, setAnalysis] = useState<WorkflowAnalysis | null>(null);

  // Editable states
  const [apiName, setApiName] = useState('');
  const [description, setDescription] = useState('');
  const [method, setMethod] = useState<HttpMethod>('POST');
  const [parameters, setParameters] = useState<ApiParameter[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const response = await apiClient.get(`/recordings/${params.id}`);
        const { recording: rec, analysis: anl } = response.data.data;
        
        setRecording(rec);
        setAnalysis(anl);
        
        if (anl) {
          setApiName(anl.suggestedApiName);
          setDescription(anl.suggestedDescription);
          setMethod(anl.suggestedMethod);
          setParameters(anl.suggestedParameters);
          setQuestions(anl.questions);
        }
      } catch (error) {
        console.error('Failed to fetch analysis', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalysis();
  }, [params.id]);

  const handleAnswerQuestion = (qId: string, answer: string | boolean) => {
    setQuestions(questions.map(q => q.id === qId ? { ...q, answer } : q));
  };

  const handleApprove = async () => {
    try {
      setSaving(true);
      // 1. Approve workflow analysis
      await apiClient.post(`/recordings/${params.id}/approve`, {
        suggestedApiName: apiName,
        suggestedDescription: description,
        suggestedMethod: method,
        suggestedParameters: parameters,
        questions
      });
      
      // 2. Generate API
      const apiResponse = await apiClient.post('/apis', {
        workflowId: params.id
      });
      const generatedApi = apiResponse.data.data.api;

      // 3. Redirect to Success Screen
      router.push(`/dashboard/apis/${generatedApi.id}/success`);
    } catch (error) {
      console.error('Failed to approve and generate', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState text="Fetching AI Analysis..." size="lg" className="min-h-[60vh]" />;
  if (!analysis) return <div className="text-center py-20 text-text-secondary">Analysis not found.</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
      <div>
        <h1 className="text-2xl font-heading font-bold text-text-primary tracking-tight">Review Workflow</h1>
        <p className="text-text-secondary mt-1 text-sm">Please review and clarify the AI's deductions before finalizing the API generation.</p>
      </div>

      <AnalysisCard 
        summary={analysis.summary} 
        confidence={analysis.confidence} 
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <SuggestionsForm 
            apiName={apiName} setApiName={setApiName}
            description={description} setDescription={setDescription}
            method={method} setMethod={setMethod}
            parameters={parameters} setParameters={setParameters}
          />
        </div>
        <div className="lg:col-span-1 space-y-6">
          <ClarificationCard 
            questions={questions} 
            onAnswer={handleAnswerQuestion} 
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-6 border-t border-border-subtle">
        <Button variant="outline" onClick={() => router.push('/dashboard')}>Cancel</Button>
        <Button variant="primary" onClick={handleApprove} loading={saving}>
          OK & Continue
        </Button>
      </div>
    </div>
  );
}
