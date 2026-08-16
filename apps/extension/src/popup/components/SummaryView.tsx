import React, { useState } from 'react';
import { sendMessageToBackground, RecordingState } from '../../utils/messaging';

interface SummaryViewProps {
  state: RecordingState;
  onReset: () => void;
}

export function SummaryView({ state, onReset }: SummaryViewProps) {
  const [workflowName, setWorkflowName] = useState('New Workflow');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    const response = await sendMessageToBackground({ 
      type: 'SAVE_RECORDING',
      payload: { workflowName }
    });
    setIsSaving(false);
    
    if (response && response.success) {
      setIsSaved(true);
      // Notice: We intentionally do NOT call onReset() here to preserve the state
      // and wait for the dashboard tab to open!
    } else {
      console.error('Save failed:', response?.error);
      alert('Failed to save recording: ' + (response?.error || 'Unknown error'));
    }
  };

  const handleDiscard = async () => {
    await sendMessageToBackground({ type: 'DISCARD_RECORDING' });
    onReset();
  };

  const durationSecs = state.startTime ? Math.floor((Date.now() - state.startTime) / 1000) : 0;

  return (
    <div className="flex flex-col gap-4 animate-fade-in">
      <h2 className="text-lg font-heading font-bold text-text-primary text-center">
        {isSaved ? 'Opening Dashboard...' : 'Recording Complete'}
      </h2>
      
      <div className="bg-background-elevated border border-border w-full p-4 rounded-xl flex flex-col gap-3">
        <div className="flex justify-between text-sm items-center">
          <span className="text-text-tertiary">Website</span>
          <span className="text-text-primary font-medium truncate max-w-[140px]">
            {state.currentUrl ? new URL(state.currentUrl).hostname : 'Unknown'}
          </span>
        </div>
        <div className="flex justify-between text-sm items-center">
          <span className="text-text-tertiary">Duration</span>
          <span className="text-text-primary font-medium">{durationSecs}s</span>
        </div>
        <div className="flex justify-between text-sm items-center">
          <span className="text-text-tertiary">Total Actions</span>
          <span className="text-text-primary font-medium">{state.actions.length}</span>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-text-secondary">Workflow Name</label>
        <input 
          type="text" 
          value={workflowName}
          onChange={(e) => setWorkflowName(e.target.value)}
          disabled={isSaving || isSaved}
          className="w-full bg-background-elevated border border-border rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-brand-primary disabled:opacity-50"
        />
      </div>

      <div className="flex flex-col gap-2 mt-2">
        <button 
          onClick={handleSave}
          disabled={isSaving || isSaved}
          className="w-full py-2.5 px-4 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isSaving ? 'Saving...' : isSaved ? 'Redirecting...' : 'Save & Prepare for AI'}
        </button>
        {!isSaved && (
          <button 
            onClick={handleDiscard}
            disabled={isSaving}
            className="w-full py-2.5 px-4 rounded-lg bg-transparent border border-border hover:bg-background-elevated text-text-secondary text-sm font-medium transition-colors disabled:opacity-50"
          >
            Discard
          </button>
        )}
      </div>
    </div>
  );
}
