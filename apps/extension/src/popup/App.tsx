import React, { useState } from 'react';
import { useExtensionAuth } from '../hooks/useExtensionAuth';
import { RecordingView } from './components/RecordingView';
import { SummaryView } from './components/SummaryView';
import { RecordingState } from '../utils/messaging';

export default function App() {
  const { user, isLoading, error, login, logout, openDashboard } = useExtensionAuth();
  
  // Local state to manage the transition between active recording and summary view
  const [completedRecording, setCompletedRecording] = useState<RecordingState | null>(null);

  return (
    <div className="flex flex-col min-h-[450px] bg-background text-text-primary overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-border-subtle bg-background-surface">
        <div className="flex items-center gap-2 cursor-pointer" onClick={openDashboard}>
          <div className="w-6 h-6 rounded bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center shadow-brand-sm">
            <span className="text-white text-[10px] font-bold">⚡</span>
          </div>
          <span className="font-heading font-bold text-sm tracking-tight hover:text-brand-primary transition-colors">ClickAPI</span>
        </div>
        
        {/* Status Indicator */}
        <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-background-elevated border border-border-subtle">
          <div className={`w-1.5 h-1.5 rounded-full ${isLoading ? 'bg-status-warning animate-pulse' : error ? 'bg-status-danger' : user ? 'bg-status-success' : 'bg-text-tertiary'}`}></div>
          <span className="text-[10px] font-medium uppercase tracking-wider text-text-secondary">
            {isLoading ? 'Connecting' : error ? 'Error' : user ? 'Connected' : 'Offline'}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-5 flex flex-col justify-center gap-4 relative">
        {error && !isLoading && (
          <div className="absolute top-0 left-0 right-0 p-3 bg-status-danger/10 border-b border-status-danger/20 text-status-danger text-xs text-center z-10">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-6">
            <div className="w-5 h-5 border-2 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-text-secondary">Syncing session...</p>
          </div>
        ) : user ? (
          completedRecording ? (
            <SummaryView 
              state={completedRecording} 
              onReset={() => setCompletedRecording(null)} 
            />
          ) : (
            <div className="flex flex-col h-full justify-between">
              <RecordingView onStop={(state) => setCompletedRecording(state)} />
              
              <div className="mt-6 pt-4 border-t border-border-subtle flex gap-2">
                <button 
                  onClick={openDashboard}
                  className="flex-1 py-2 px-2 rounded-lg bg-background-elevated hover:bg-border-subtle text-text-secondary hover:text-text-primary text-xs font-medium transition-colors"
                >
                  Dashboard
                </button>
                <button 
                  onClick={logout}
                  className="flex-1 py-2 px-2 rounded-lg bg-background-elevated hover:bg-status-danger/10 text-text-secondary hover:text-status-danger text-xs font-medium transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          )
        ) : (
          <div className="flex flex-col items-center text-center gap-4 animate-fade-in">
            <div className="w-12 h-12 rounded-2xl bg-background-elevated border border-border flex items-center justify-center text-text-tertiary mb-2 shadow-card">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
                <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div>
              <h2 className="text-sm font-medium text-text-primary">Authentication Required</h2>
              <p className="text-xs text-text-tertiary mt-1">Please log into ClickAPI to record workflows.</p>
            </div>
            
            <button 
              onClick={login}
              className="w-full mt-4 py-2.5 px-4 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-medium transition-colors shadow-brand-sm"
            >
              Login to ClickAPI
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
