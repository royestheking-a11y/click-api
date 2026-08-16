import { Recording, WorkflowAnalysis, RecordedAction, ApiParameter } from '@clickapi/types';
import crypto from 'crypto';

// ─── Exported Types ────────────────────────────────────────────

export interface ParsedVoiceCommand {
  intent: 'create_api' | 'unknown';
  website: string;       // Human label: "WaltonBD"
  baseUrl: string;       // Full URL: "https://waltonbd.com"
  task: VoiceTask;
  taskLabel: string;     // Human label: "Search Products"
  parameters: VoiceParameter[];
  confidence: 'high' | 'medium' | 'low';
  raw: string;
}

export type VoiceTask =
  | 'search_products'
  | 'search_flights'
  | 'search_hotels'
  | 'search_jobs'
  | 'generic_search';

export interface VoiceParameter {
  name: string;
  value: string;
  description: string;
}

// ─── Website Registry ──────────────────────────────────────────
// Extensible: add new entry to support a new website

interface WebsiteEntry {
  patterns: RegExp[];
  domain: string;
  label: string;
  baseUrl: string;
}

const WEBSITE_REGISTRY: WebsiteEntry[] = [
  {
    patterns: [/walton\s*bd/i, /waltonbd\.com/i, /walton(?!\s*booking)/i],
    domain: 'waltonbd.com',
    label: 'WaltonBD',
    baseUrl: 'https://waltonbd.com',
  },
  {
    patterns: [/booking\.com/i, /booking(?!\s*flight)/i],
    domain: 'booking.com',
    label: 'Booking.com',
    baseUrl: 'https://www.booking.com',
  },
  {
    patterns: [/flight\s*cent(er|re)/i, /flightcentre?\.com/i],
    domain: 'flightcentre.com',
    label: 'Flight Centre',
    baseUrl: 'https://www.flightcentre.com.au',
  },
  {
    patterns: [/daraz/i],
    domain: 'daraz.com.bd',
    label: 'Daraz',
    baseUrl: 'https://www.daraz.com.bd',
  },
  {
    patterns: [/amazon/i],
    domain: 'amazon.com',
    label: 'Amazon',
    baseUrl: 'https://www.amazon.com',
  },
  {
    patterns: [/ebay/i],
    domain: 'ebay.com',
    label: 'eBay',
    baseUrl: 'https://www.ebay.com',
  },
];

// ─── Task Registry ─────────────────────────────────────────────

interface TaskEntry {
  patterns: RegExp[];
  task: VoiceTask;
  label: string;
}

const TASK_REGISTRY: TaskEntry[] = [
  {
    patterns: [/search.*flight|find.*flight|book.*flight|flight/i],
    task: 'search_flights',
    label: 'Search Flights',
  },
  {
    patterns: [/search.*hotel|find.*hotel|book.*hotel|hotel|accommodation/i],
    task: 'search_hotels',
    label: 'Search Hotels',
  },
  {
    patterns: [/search.*job|find.*job|job listing/i],
    task: 'search_jobs',
    label: 'Search Jobs',
  },
];

// ─── Search Query Extraction Patterns ─────────────────────────
// Ordered from most specific to least specific

const SEARCH_QUERY_PATTERNS: RegExp[] = [
  /search(?:ing)?\s+for\s+(?:a\s+|an\s+|the\s+)?([^.!?]+?)(?:\s+(?:on|from|in|at|using|with)\b|[.!?]|$)/i,
  /find(?:ing)?\s+(?:a\s+|an\s+|the\s+)?([^.!?]+?)(?:\s+(?:on|from|in|at|using|with)\b|[.!?]|$)/i,
  /look(?:ing)?\s+for\s+(?:a\s+|an\s+|the\s+)?([^.!?]+?)(?:\s+(?:on|from|in|at|using|with)\b|[.!?]|$)/i,
  /that\s+searches?\s+(?:for\s+)?(?:a\s+|an\s+|the\s+)?([^.!?]+?)(?:\s+(?:on|from|in|at|using|with)\b|[.!?]|$)/i,
  /to\s+search(?:\s+for)?\s+(?:a\s+|an\s+|the\s+)?([^.!?]+?)(?:\s+(?:on|from|in|at|using|with)\b|[.!?]|$)/i,
  /\bfor\s+(?:a\s+|an\s+|the\s+)?([a-z][^.!?]*)$/i,
];

// Common stopwords to clean from extracted search values
const STOPWORDS = /^(a|an|the|some|any|this|that|those|these)$/i;

// Broad search-toggle selectors tried before typing (order = priority)
// This handles sites where the search input is hidden behind a toggle button
export const SEARCH_TOGGLE_SELECTOR = [
  '#searchIcon',
  '.search-icon',
  '.search-toggle',
  'button[aria-label*="search" i]',
  '[data-action*="search" i]',
  '.header-search-toggle',
  '.search-btn',
].join(', ');

// Generic ordered search input selector
export const SEARCH_INPUT_SELECTOR = [
  "input[type='search']",
  "input[name='search']",
  "input[name='q']",
  "input[name='query']",
  "input[name='keyword']",
  "input[name='keywords']",
  "input[name='s']",
  "input[placeholder*='Search' i]",
  "[role='searchbox']",
  ".search-input",
  "#search",
  "#searchInput",
  "#txtSearch",
].join(', ');

// ─── VoiceService ──────────────────────────────────────────────

export class VoiceService {
  /**
   * Parse a voice transcript into a structured intent object.
   * Pure function — no side effects, no DB access.
   */
  public parseIntent(transcript: string): ParsedVoiceCommand {
    const text = transcript.trim();

    // ── Detect website ────────────────────────────────────────
    let matchedSite: WebsiteEntry | null = null;
    for (const entry of WEBSITE_REGISTRY) {
      if (entry.patterns.some(p => p.test(text))) {
        matchedSite = entry;
        break;
      }
    }

    // Fallback: try to extract "from <domain.tld>" pattern
    if (!matchedSite) {
      const domainMatch = text.match(
        /from\s+((?:www\.)?[\w-]+\.(?:com|bd|org|net|io|co\.uk|com\.bd|com\.au)(?:\.bd)?)/i
      );
      if (domainMatch && domainMatch[1]) {
        const domain = domainMatch[1].replace(/^www\./i, '').toLowerCase();
        matchedSite = {
          domain,
          label: domain,
          baseUrl: `https://www.${domain}`,
          patterns: [],
        };
      } else {
        // Fallback: "from <Name>" where Name doesn't contain stopwords
        const nameMatch = text.match(
          /from\s+([A-Za-z][A-Za-z0-9 ]+?)(?:\s+(?:that|to|and|for)\b|$)/i
        );
        if (nameMatch && nameMatch[1]) {
          const name = nameMatch[1].trim();
          const domain = name.toLowerCase().replace(/\s+/g, '') + '.com';
          matchedSite = {
            domain,
            label: name,
            baseUrl: `https://www.${domain}`,
            patterns: [],
          };
        }
      }
    }

    // ── Detect task ──────────────────────────────────────────
    let task: VoiceTask = 'search_products';
    let taskLabel = 'Search Products';
    for (const entry of TASK_REGISTRY) {
      if (entry.patterns.some(p => p.test(text))) {
        task = entry.task;
        taskLabel = entry.label;
        break;
      }
    }

    // ── Extract search query ─────────────────────────────────
    let searchQuery = '';
    for (const pattern of SEARCH_QUERY_PATTERNS) {
      const match = text.match(pattern);
      if (match && match[1]) {
        const raw = match[1].trim().replace(/[.!?]+$/, '');
        // Remove captured website names from the query
        const cleaned = raw
          .split(/\s+/)
          .filter(word => !STOPWORDS.test(word))
          .join(' ')
          .trim();
        if (cleaned.length > 0 && cleaned.length <= 60) {
          searchQuery = cleaned;
          break;
        }
      }
    }

    // ── Build parameters ─────────────────────────────────────
    const parameters: VoiceParameter[] = [];

    if (task === 'search_flights') {
      const flightMatch = text.match(/flights?\s+from\s+([a-zA-Z\s]+?)\s+to\s+([a-zA-Z\s]+?)(?:\b|$)/i);
      if (flightMatch && flightMatch[1] && flightMatch[2]) {
        parameters.push(
          { name: 'origin', value: flightMatch[1].trim(), description: 'Departure location' },
          { name: 'destination', value: flightMatch[2].trim(), description: 'Arrival location' }
        );
      }
    }
    
    if (parameters.length === 0) {
      parameters.push({
        name: 'searchQuery',
        value: searchQuery,
        description: `The term to search for on ${matchedSite?.label || 'the target website'}`,
      });
    }

    const hasWebsite = !!matchedSite;
    const confidence: ParsedVoiceCommand['confidence'] =
      hasWebsite && searchQuery ? 'high' : hasWebsite ? 'medium' : 'low';

    return {
      intent: hasWebsite ? 'create_api' : 'unknown',
      website: matchedSite?.label || '',
      baseUrl: matchedSite?.baseUrl || '',
      task,
      taskLabel,
      parameters,
      confidence,
      raw: text,
    };
  }

  /**
   * Synthesize a valid Recording object from a parsed intent.
   * The generated actions[] array is compatible with executionService.executeApi().
   */
  public buildRecording(userId: string, command: ParsedVoiceCommand): Recording {
    const id = `voice_${crypto.randomUUID()}`;
    const origin = command.parameters.find(p => p.name === 'origin')?.value || 'Sydney';
    const destination = command.parameters.find(p => p.name === 'destination')?.value || 'London';

    const actions: RecordedAction[] = [];

    if (command.website === 'Flight Centre') {
      actions.push(
        { type: 'navigate', url: `${command.baseUrl}/flights`, timestamp: Date.now() },
        { type: 'click', selector: '[data-testid="FlightDeparture"]', timestamp: Date.now() + 500, metadata: { timeout: 30000 } }, 
        { type: 'type', selector: '#FlightDeparture', value: origin, timestamp: Date.now() + 1500 },
        { type: 'click', selector: '#FlightDeparture-option-0', timestamp: Date.now() + 2500, metadata: { timeout: 15000, optional: true } },
        { type: 'click', selector: '[data-testid="FlightDestination"]', timestamp: Date.now() + 3500, metadata: { timeout: 15000 } },
        { type: 'type', selector: '#FlightDestination', value: destination, timestamp: Date.now() + 4000 },
        { type: 'click', selector: '#FlightDestination-option-0', timestamp: Date.now() + 5000, metadata: { timeout: 15000, optional: true } },
        { type: 'click', selector: '[data-testid="FlightSearchSubmit"]', timestamp: Date.now() + 6000, metadata: { timeout: 15000, skipEnter: true } },
        { type: 'wait', selector: 'body', timestamp: Date.now() + 6500, metadata: { timeout: 15000 } }
      );
    } else if (command.website === 'WaltonBD') {
      // Direct search URL for WaltonBD to bypass flaky UI clicks
      actions.push({
        type: 'navigate',
        url: `${command.baseUrl}/search?search={{searchQuery}}`,
        timestamp: Date.now(),
      });
    } else {
      actions.push(
        // Step 1: Navigate to the target website
        {
          type: 'navigate',
          url: command.baseUrl,
          timestamp: Date.now(),
        },
        // Step 2: Try to click a search toggle (optional)
        {
          type: 'click',
          selector: SEARCH_TOGGLE_SELECTOR,
          timestamp: Date.now() + 500,
          metadata: { optional: true, timeout: 4000 },
        },
        // Step 3: Fill in the search input and press Enter
        {
          type: 'type',
          selector: SEARCH_INPUT_SELECTOR,
          value: '{{searchQuery}}',
          timestamp: Date.now() + 1000,
        }
      );
    }

    const recording: Recording = {
      id,
      userId,
      name: `${command.taskLabel} on ${command.website}`,
      status: 'ready',
      duration: 3,
      actions,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return recording;
  }

  /**
   * Build a pre-approved WorkflowAnalysis from a parsed intent.
   * isApproved = true → bypasses the manual review step.
   * The suggestedParameters are what the API Runner will show the user.
   */
  public buildAnalysis(recordingId: string, command: ParsedVoiceCommand): WorkflowAnalysis {
    const parameters: ApiParameter[] = command.parameters.map(p => ({
      name: p.name,
      type: 'string',
      required: true,
      description: p.description,
      example: p.value,
    }));

    const nameMap: Record<VoiceTask, { name: string; description: string }> = {
      search_products: {
        name: 'SearchData',
        description: `Searches for products on ${command.website} and returns structured results.`,
      },
      search_flights: {
        name: 'SearchFlights',
        description: `Searches for available flights on ${command.website}.`,
      },
      search_hotels: {
        name: 'SearchHotels',
        description: `Searches for available hotels on ${command.website}.`,
      },
      search_jobs: {
        name: 'SearchJobs',
        description: `Searches for job listings on ${command.website}.`,
      },
      generic_search: {
        name: 'SearchData',
        description: `Performs a search on ${command.website} and returns structured results.`,
      },
    };

    const info = nameMap[command.task];

    return {
      id: crypto.randomUUID(),
      recordingId,
      summary: `Voice-generated workflow: ${command.taskLabel} on ${command.website}. The searchQuery parameter is dynamically injectable at runtime — run with any value to get live results.`,
      suggestedApiName: info.name,
      suggestedDescription: info.description,
      suggestedMethod: 'POST',
      suggestedParameters: parameters,
      confidence: command.confidence,
      questions: [],
      isApproved: true,
      createdAt: new Date().toISOString(),
    };
  }
}

export const voiceService = new VoiceService();
