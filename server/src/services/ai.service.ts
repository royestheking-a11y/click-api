import { Recording, WorkflowAnalysis, RecordedAction, ApiParameter, ClarificationQuestion, HttpMethod } from '@clickapi/types';

export class AIService {
  
  /**
   * Simulates an LLM analyzing the recorded actions.
   * In a real implementation, this would prompt OpenAI/Gemini with the JSON payload.
   */
  public async analyzeRecording(recording: Recording): Promise<WorkflowAnalysis> {
    // 1. Analyze Actions to infer intent
    const hasLogin = recording.actions.some(a => 
      a.selector?.toLowerCase().includes('email') || 
      a.selector?.toLowerCase().includes('user') ||
      a.selector?.toLowerCase().includes('login')
    ) && recording.actions.some(a => a.value === '***REDACTED***');

    const hasSearch = recording.actions.some(a => 
      a.selector?.toLowerCase().includes('search') || 
      a.selector?.toLowerCase().includes('query')
    );

    const hasFormSubmit = recording.actions.some(a => 
      a.type === 'click' && (a.selector?.toLowerCase().includes('submit') || a.selector?.toLowerCase().includes('button'))
    );

    // 2. Generate Summary & Suggestions
    let summary = 'This workflow navigates through a website and performs a series of clicks and inputs.';
    let apiName = 'Automated Workflow';
    let description = 'Automatically generated API from browser recording.';
    let method: HttpMethod = 'POST';
    const parameters: ApiParameter[] = [];
    const questions: ClarificationQuestion[] = [];

    if (hasLogin) {
      summary = 'You recorded a workflow that opens a login portal, enters credentials, and authenticates the session.';
      apiName = 'AuthenticateUser';
      description = 'Automates the login process and returns an authenticated session state.';
      method = 'POST';
      
      parameters.push({
        name: 'username',
        type: 'string',
        required: true,
        description: 'The user email or username for login.',
        example: 'student@university.edu'
      });
      parameters.push({
        name: 'password',
        type: 'string',
        required: true,
        description: 'The secure password for the account.',
      });

      questions.push({
        id: crypto.randomUUID(),
        question: 'Should the authentication credentials be passed as API parameters or hardcoded securely in the backend?',
        type: 'multiple-choice',
        options: ['Pass as API Parameters (Dynamic)', 'Hardcode Securely (Fixed)']
      });
    } else if (hasSearch) {
      summary = 'You recorded a workflow that performs a search query on the target website and retrieves results.';
      apiName = 'SearchData';
      description = 'Executes a search query and returns the parsed results.';
      method = 'GET';
      
      parameters.push({
        name: 'searchQuery',
        type: 'string',
        required: true,
        description: 'The term to search for.',
        example: 'latest laptops'
      });
    } else {
      // Generic analysis based on inputs
      const typeActions = recording.actions.filter(a => a.type === 'type' && a.value && a.value !== 'Enter');
      if (typeActions.length > 0) {
        summary = `You recorded a workflow that fills out a form with ${typeActions.length} input fields and submits it.`;
        apiName = 'SubmitForm';
        method = 'POST';
        
        typeActions.forEach((action, idx) => {
          if (action.value === '***REDACTED***') return;
          const paramName = action.selector?.match(/name="([^"]+)"/)?.[1] || 
                            action.selector?.match(/id="([^"]+)"/)?.[1] || 
                            `inputField${idx + 1}`;
          
          parameters.push({
            name: paramName.replace(/[^a-zA-Z0-9]/g, ''),
            type: 'string',
            required: true,
            description: `Input value for ${paramName}`,
            example: action.value
          });
        });
      }
    }

    if (hasFormSubmit && parameters.length > 0) {
      questions.push({
        id: crypto.randomUUID(),
        question: 'What should the API return after the form is submitted?',
        type: 'multiple-choice',
        options: ['A success boolean (true/false)', 'The full HTML response of the next page', 'Specific parsed text from the success page']
      });
    }

    // Default question if none generated
    if (questions.length === 0) {
      questions.push({
        id: crypto.randomUUID(),
        question: 'Are there any steps in this workflow that might take longer than usual to load?',
        type: 'boolean'
      });
    }

    // 3. Construct Final Payload
    const analysis: WorkflowAnalysis = {
      id: crypto.randomUUID(),
      recordingId: recording.id,
      summary,
      suggestedApiName: apiName,
      suggestedDescription: description,
      suggestedMethod: method,
      suggestedParameters: parameters,
      confidence: parameters.length > 0 ? 'high' : 'medium',
      questions,
      isApproved: false,
      createdAt: new Date().toISOString()
    };

    // Simulate network delay for AI processing
    return new Promise(resolve => setTimeout(() => resolve(analysis), 1500));
  }
}

export const aiService = new AIService();
