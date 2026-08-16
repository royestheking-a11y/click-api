import { broadcastMessage, sendMessageToBackground, RecordingState } from '../utils/messaging';

class ActionRecorder {
  private isRecording = false;

  constructor() {
    this.init();
  }

  private async init() {
    // Check initial recording state
    const state: RecordingState = await sendMessageToBackground({ type: 'GET_RECORDING_STATE' });
    this.isRecording = state?.isRecording || false;

    // Listen for state changes
    chrome.runtime.onMessage.addListener((message) => {
      if (message.type === 'RECORDING_STATE_CHANGED') {
        this.isRecording = message.payload.isRecording;
      }
    });

    this.attachListeners();
  }

  private attachListeners() {
    document.addEventListener('click', this.handleClick, true);
    document.addEventListener('dblclick', this.handleDoubleClick, true);
    document.addEventListener('change', this.handleChange, true);
    document.addEventListener('keydown', this.handleKeyDown, true);
  }

  private recordAction(actionType: 'click' | 'type' | 'scroll' | 'navigate', event: Event, value?: string) {
    if (!this.isRecording) return;
    
    const target = event.target as HTMLElement;
    const selector = this.generateSelector(target);

    // Skip tracking interactions with our own extension UI if we ever inject one
    if (selector.includes('clickapi-extension')) return;

    const action = {
      type: actionType,
      selector,
      value: this.redactValue(target, value),
      url: window.location.href,
      timestamp: Date.now(),
      metadata: {
        tagName: target.tagName,
        id: target.id,
        className: target.className
      }
    };

    sendMessageToBackground({ type: 'ACTION_CAPTURED', payload: action });
  }

  private handleClick = (e: MouseEvent) => {
    this.recordAction('click', e);
  };

  private handleDoubleClick = (e: MouseEvent) => {
    // Record as two clicks or special type based on your needs, mapping to click for now
    this.recordAction('click', e);
  };

  private handleChange = (e: Event) => {
    const target = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    if (target.value !== undefined) {
      this.recordAction('type', e, target.value);
    }
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      const target = e.target as HTMLElement;
      this.recordAction('type', e, 'Enter');
    }
  };

  private redactValue(target: HTMLElement, value?: string): string | undefined {
    if (!value) return undefined;
    
    const inputTarget = target as HTMLInputElement;
    const isPasswordField = inputTarget.type === 'password' || inputTarget.type === 'hidden';
    
    const sensitiveKeywords = ['password', 'secret', 'token', 'cc', 'creditcard', 'ssn'];
    const hasSensitiveName = sensitiveKeywords.some(kw => 
      inputTarget.name?.toLowerCase().includes(kw) || 
      inputTarget.id?.toLowerCase().includes(kw)
    );

    if (isPasswordField || hasSensitiveName) {
      return '***REDACTED***';
    }

    return value;
  }

  private generateSelector(element: HTMLElement): string {
    if (element.id) {
      return `#${element.id}`;
    }
    
    if (element.getAttribute('data-testid')) {
      return `[data-testid="${element.getAttribute('data-testid')}"]`;
    }

    if ('name' in element && (element as any).name) {
      return `[name="${(element as any).name}"]`;
    }

    let path = '';
    let current: HTMLElement | null = element;

    while (current && current.nodeType === Node.ELEMENT_NODE) {
      let selector = current.nodeName.toLowerCase();
      if (current.id) {
        selector += `#${current.id}`;
        path = selector + (path ? '>' + path : '');
        break; // IDs are unique, we can stop here
      } else {
        let sibling = current.previousSibling;
        let nth = 1;
        while (sibling) {
          if (sibling.nodeType === Node.ELEMENT_NODE && sibling.nodeName === current.nodeName) {
            nth++;
          }
          sibling = sibling.previousSibling;
        }
        if (nth > 1 || (current.nextSibling && current.nextSibling.nodeType === Node.ELEMENT_NODE && current.nextSibling.nodeName === current.nodeName)) {
          selector += `:nth-of-type(${nth})`;
        }
      }
      path = selector + (path ? '>' + path : '');
      current = current.parentNode as HTMLElement;
    }
    return path;
  }
}

new ActionRecorder();
