import React, { useEffect, useState } from 'react';
import { sendMessageToBackground, RecordingState } from '../../utils/messaging';

interface RecordingViewProps {
  onStop: (state: RecordingState) => void;
}

export function RecordingView({ onStop }: RecordingViewProps) {
  const [state, setState] = useState<RecordingState | null>(null);
  const [timer, setTimer] = useState('00:00');

  const fetchState = async () => {
    const s = await sendMessageToBackground({ type: 'GET_RECORDING_STATE' });
    setState(s);
  };

  useEffect(() => {
    fetchState();
    const handleMessage = (msg: any) => {
      if (msg.type === 'RECORDING_STATE_CHANGED') fetchState();
      if (msg.type === 'ACTION_CAPTURED') fetchState();
    };
    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, []);

  useEffect(() => {
    if (state?.isRecording && state.startTime) {
      const interval = setInterval(() => {
        const diff = Date.now() - state.startTime!;
        const m = Math.floor(diff / 60000).toString().padStart(2, '0');
        const s = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
        setTimer(`${m}:${s}`);
      }, 1000);
      return () => clearInterval(interval);
    }
    return undefined;
  }, [state?.isRecording, state?.startTime]);

  const handleStart = () => {
    sendMessageToBackground({ type: 'START_RECORDING' });
  };

  const handleStop = async () => {
    await sendMessageToBackground({ type: 'STOP_RECORDING' });
    const finalState = await sendMessageToBackground({ type: 'GET_RECORDING_STATE' });
    onStop(finalState);
  };

  if (!state) return null;

  return (
    <div className="flex flex-col items-center text-center gap-4 animate-fade-in">
      <div className="w-full flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-text-secondary uppercase tracking-wide">
          {state.isRecording ? 'Recording Active' : 'Ready to Record'}
        </span>
        {state.isRecording && (
          <div className="flex items-center gap-2 text-status-danger text-sm font-mono font-medium">
            <span className="w-2 h-2 rounded-full bg-status-danger animate-pulse"></span>
            {timer}
          </div>
        )}
      </div>

      <div className="bg-background-elevated border border-border w-full p-4 rounded-xl flex flex-col gap-2">
        <div className="flex justify-between text-sm">
          <span className="text-text-tertiary">Current Website</span>
          <span className="text-text-primary font-medium truncate max-w-[150px]">
            {state.currentUrl ? new URL(state.currentUrl).hostname : 'None'}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-text-tertiary">Events Captured</span>
          <span className="text-text-primary font-medium">{state.actions.length}</span>
        </div>
      </div>

      {state.isRecording ? (
        <button 
          onClick={handleStop}
          className="w-full py-3 px-4 rounded-lg bg-status-danger/10 hover:bg-status-danger/20 border border-status-danger text-status-danger text-sm font-medium transition-colors flex items-center justify-center gap-2"
        >
          <span className="w-3 h-3 bg-status-danger rounded-sm"></span>
          Stop Recording
        </button>
      ) : (
        <button 
          onClick={handleStart}
          className="w-full py-3 px-4 rounded-lg bg-status-danger hover:bg-status-danger/90 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2 shadow-glow"
        >
          <span className="w-3 h-3 bg-white rounded-full"></span>
          Start Recording
        </button>
      )}
    </div>
  );
}
