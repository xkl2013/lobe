export type AutomationTaskStatus = 'completed' | 'paused' | 'running' | 'scheduled';

export type ReviewDecision = 'adjust' | 'exit' | 'hold' | 'watch';

export interface InvestmentStock {
  allocation: string;
  id: string;
  keyLevel: string;
  market: string;
  name: string;
  nextEvent: string;
  riskLevel: 'high' | 'low' | 'medium';
  sector: string;
  signalSummary: string;
  status: 'holding' | 'review' | 'watching';
  symbol: string;
  thesis: string;
}

export interface InvestmentStrategy {
  confidence: number;
  entryRules: string[];
  exitRules: string[];
  hypothesis: string;
  id: string;
  invalidation: string;
  lastReview: string;
  market: string;
  name: string;
  riskRules: string[];
  status: 'active' | 'draft' | 'paused';
  timeframe: string;
}

export interface InvestmentAutomationTask {
  cadence: string;
  checklist: string[];
  id: string;
  name: string;
  nextRun: string;
  output: string;
  ownerAgent: string;
  scope: string;
  status: AutomationTaskStatus;
}

export interface InvestmentReviewNote {
  content: string;
  createdAt: string;
  decision: ReviewDecision;
  id: string;
  strategyId: string;
  symbol: string;
  title: string;
}

export interface InvestmentWorkspaceState {
  activeStockId: string;
  activeStrategyId: string;
  automationTasks: InvestmentAutomationTask[];
  reviewNotes: InvestmentReviewNote[];
}
