'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  initialInvestmentWorkspaceState,
  investmentStocks,
  investmentStrategies,
} from './data';
import type {
  AutomationTaskStatus,
  InvestmentReviewNote,
  InvestmentWorkspaceState,
  ReviewDecision,
} from './types';

const STORAGE_KEY = 'lobehub:investment-workspace:v1';

type RunMessage = '' | 'none' | 'started';

const createNoteId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `note-${Date.now()}`;

const readStoredState = (): InvestmentWorkspaceState => {
  if (typeof window === 'undefined') return initialInvestmentWorkspaceState;

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return initialInvestmentWorkspaceState;

    const parsed = JSON.parse(stored) as Partial<InvestmentWorkspaceState>;

    return {
      activeStockId: parsed.activeStockId || initialInvestmentWorkspaceState.activeStockId,
      activeStrategyId: parsed.activeStrategyId || initialInvestmentWorkspaceState.activeStrategyId,
      automationTasks: parsed.automationTasks?.length
        ? parsed.automationTasks
        : initialInvestmentWorkspaceState.automationTasks,
      reviewNotes: parsed.reviewNotes?.length
        ? parsed.reviewNotes
        : initialInvestmentWorkspaceState.reviewNotes,
    };
  } catch {
    return initialInvestmentWorkspaceState;
  }
};

export const useInvestmentWorkspace = () => {
  const [state, setState] = useState<InvestmentWorkspaceState>(readStoredState);
  const [query, setQuery] = useState('');
  const [draftNote, setDraftNote] = useState('');
  const [decision, setDecision] = useState<ReviewDecision>('watch');
  const [lastRunMessage, setLastRunMessage] = useState<RunMessage>('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Local persistence is best-effort; the workspace still works in memory.
    }
  }, [state]);

  const activeStock = useMemo(
    () => investmentStocks.find((stock) => stock.id === state.activeStockId) ?? investmentStocks[0],
    [state.activeStockId],
  );

  const activeStrategy = useMemo(
    () =>
      investmentStrategies.find((strategy) => strategy.id === state.activeStrategyId) ??
      investmentStrategies[0],
    [state.activeStrategyId],
  );

  const filteredStocks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return investmentStocks;

    return investmentStocks.filter((stock) =>
      [stock.symbol, stock.name, stock.market, stock.sector]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [query]);

  const taskSummary = useMemo(() => {
    const running = state.automationTasks.filter((task) => task.status === 'running').length;
    const scheduled = state.automationTasks.filter((task) => task.status === 'scheduled').length;
    const paused = state.automationTasks.filter((task) => task.status === 'paused').length;

    return { paused, running, scheduled };
  }, [state.automationTasks]);

  const selectStock = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeStockId: id }));
  }, []);

  const selectStrategy = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeStrategyId: id }));
  }, []);

  const updateTaskStatus = useCallback((id: string, status: AutomationTaskStatus) => {
    setState((prev) => ({
      ...prev,
      automationTasks: prev.automationTasks.map((task) =>
        task.id === id ? { ...task, status } : task,
      ),
    }));
  }, []);

  const runDueTasks = useCallback(() => {
    const startedCount = state.automationTasks.filter((task) => task.status === 'scheduled').length;

    setState((prev) => ({
      ...prev,
      automationTasks: prev.automationTasks.map((task) => {
        if (task.status !== 'scheduled') return task;
        return { ...task, status: 'running' };
      }),
    }));

    setLastRunMessage(startedCount > 0 ? 'started' : 'none');
  }, [state.automationTasks]);

  const addReviewNote = useCallback(() => {
    const content = draftNote.trim();
    if (!content) return;

    const note: InvestmentReviewNote = {
      content,
      createdAt: new Date().toISOString().slice(0, 10),
      decision,
      id: createNoteId(),
      strategyId: activeStrategy.id,
      symbol: activeStock.symbol,
      title: `${activeStock.symbol} ${activeStrategy.name}`,
    };

    setState((prev) => ({ ...prev, reviewNotes: [note, ...prev.reviewNotes] }));
    setDraftNote('');
  }, [activeStock.symbol, activeStrategy.id, activeStrategy.name, decision, draftNote]);

  return {
    activeStock,
    activeStrategy,
    addReviewNote,
    decision,
    draftNote,
    filteredStocks,
    lastRunMessage,
    query,
    runDueTasks,
    selectStock,
    selectStrategy,
    setDecision,
    setDraftNote,
    setQuery,
    state,
    taskSummary,
    updateTaskStatus,
  };
};
