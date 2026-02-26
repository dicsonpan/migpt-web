export interface MiGPTConfig {
  speaker: {
    userId: string;
    password: string;
    passToken?: string;
    did: string;
  };
  openai: {
    model: string;
    baseURL: string;
    apiKey: string;
  };
  prompt: {
    system: string;
  };
  context: {
    historyMaxLength: number;
  };
  callAIKeywords: string[];
}

export interface ServiceStatus {
  running: boolean;
  startedAt?: string;
  error?: string;
  logs: string[];
}
