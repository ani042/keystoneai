/**
 * Workflow state management using Zustand
 * Tracks the complete state of a Plan → Pressure Test → Execute workflow
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  WorkflowStage,
  WorkflowSession,
  UserInput,
  ClarifyingQuestion,
  ClarifyingAnswer,
  Plan,
  Critique,
  Approval,
  ExecutionResult,
} from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

interface WorkflowState {
  // Current session
  session: WorkflowSession | null;
  
  // Loading states
  isGeneratingPlan: boolean;
  isPressureTesting: boolean;
  isExecuting: boolean;
  
  // Error state
  error: string | null;
  
  // Actions
  startNewSession: () => void;
  setInput: (input: UserInput) => void;
  setClarifyingQuestions: (questions: ClarifyingQuestion[]) => void;
  addClarifyingAnswer: (answer: ClarifyingAnswer) => void;
  setPlan: (plan: Plan) => void;
  setCritique: (critique: Critique) => void;
  setApproval: (approval: Approval) => void;
  setExecution: (result: ExecutionResult) => void;
  setStage: (stage: WorkflowStage) => void;
  setError: (error: string | null) => void;
  setLoading: (key: 'plan' | 'pressureTest' | 'execute', value: boolean) => void;
  resetSession: () => void;
  
  // Computed helpers
  canProceedToNextStage: () => boolean;
  getCurrentBlocker: () => string | null;
}

const createEmptySession = (): WorkflowSession => ({
  id: uuidv4(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  currentStage: 'INPUT',
  planHistory: [],
  critiqueHistory: [],
});

export const useWorkflowStore = create<WorkflowState>()(
  persist(
    (set, get) => ({
      session: null,
      isGeneratingPlan: false,
      isPressureTesting: false,
      isExecuting: false,
      error: null,

      startNewSession: () => {
        set({
          session: createEmptySession(),
          error: null,
        });
      },

      setInput: (input: UserInput) => {
        set((state) => ({
          session: state.session
            ? {
                ...state.session,
                input,
                updatedAt: new Date().toISOString(),
              }
            : null,
        }));
      },

      setClarifyingQuestions: (questions: ClarifyingQuestion[]) => {
        set((state) => ({
          session: state.session
            ? {
                ...state.session,
                clarifyingQuestions: questions,
                currentStage: 'CLARIFY' as WorkflowStage,
                updatedAt: new Date().toISOString(),
              }
            : null,
        }));
      },

      addClarifyingAnswer: (answer: ClarifyingAnswer) => {
        set((state) => ({
          session: state.session
            ? {
                ...state.session,
                clarifyingAnswers: [
                  ...(state.session.clarifyingAnswers || []),
                  answer,
                ],
                updatedAt: new Date().toISOString(),
              }
            : null,
        }));
      },

      setPlan: (plan: Plan) => {
        set((state) => ({
          session: state.session
            ? {
                ...state.session,
                plan,
                planHistory: [...state.session.planHistory, plan],
                currentStage: 'PLAN' as WorkflowStage,
                updatedAt: new Date().toISOString(),
              }
            : null,
        }));
      },

      setCritique: (critique: Critique) => {
        set((state) => ({
          session: state.session
            ? {
                ...state.session,
                critique,
                critiqueHistory: [...state.session.critiqueHistory, critique],
                currentStage: 'PRESSURE_TEST' as WorkflowStage,
                updatedAt: new Date().toISOString(),
              }
            : null,
        }));
      },

      setApproval: (approval: Approval) => {
        set((state) => ({
          session: state.session
            ? {
                ...state.session,
                approval,
                currentStage: 'APPROVAL' as WorkflowStage,
                updatedAt: new Date().toISOString(),
              }
            : null,
        }));
      },

      setExecution: (result: ExecutionResult) => {
        set((state) => ({
          session: state.session
            ? {
                ...state.session,
                execution: result,
                currentStage: 'COMPLETE' as WorkflowStage,
                updatedAt: new Date().toISOString(),
              }
            : null,
        }));
      },

      setStage: (stage: WorkflowStage) => {
        set((state) => ({
          session: state.session
            ? {
                ...state.session,
                currentStage: stage,
                updatedAt: new Date().toISOString(),
              }
            : null,
        }));
      },

      setError: (error: string | null) => {
        set({ error });
      },

      setLoading: (key: 'plan' | 'pressureTest' | 'execute', value: boolean) => {
        switch (key) {
          case 'plan':
            set({ isGeneratingPlan: value });
            break;
          case 'pressureTest':
            set({ isPressureTesting: value });
            break;
          case 'execute':
            set({ isExecuting: value });
            break;
        }
      },

      resetSession: () => {
        set({
          session: createEmptySession(),
          isGeneratingPlan: false,
          isPressureTesting: false,
          isExecuting: false,
          error: null,
        });
      },

      canProceedToNextStage: () => {
        const { session } = get();
        if (!session) return false;

        switch (session.currentStage) {
          case 'INPUT':
            return !!(session.input?.goal && session.input?.targetAudience);
          case 'CLARIFY':
            // Can proceed if all required questions are answered
            const requiredQuestions = session.clarifyingQuestions?.filter(
              (q) => q.priority === 'required'
            ) || [];
            const answeredIds = new Set(
              session.clarifyingAnswers?.map((a) => a.questionId) || []
            );
            return requiredQuestions.every((q) => answeredIds.has(q.id));
          case 'PLAN':
            return !!session.plan;
          case 'PRESSURE_TEST':
            return !!session.critique;
          case 'APPROVAL':
            return !!session.approval && session.approval.decision !== 'rejected';
          case 'EXECUTE':
            return !!session.execution;
          default:
            return false;
        }
      },

      getCurrentBlocker: () => {
        const { session } = get();
        if (!session) return 'No active session';

        switch (session.currentStage) {
          case 'INPUT':
            if (!session.input?.goal) return 'Goal is required';
            if (!session.input?.targetAudience) return 'Target audience is required';
            return null;
          case 'CLARIFY':
            const requiredQuestions = session.clarifyingQuestions?.filter(
              (q) => q.priority === 'required'
            ) || [];
            const answeredIds = new Set(
              session.clarifyingAnswers?.map((a) => a.questionId) || []
            );
            const unanswered = requiredQuestions.find(
              (q) => !answeredIds.has(q.id)
            );
            if (unanswered) return `Please answer: ${unanswered.question}`;
            return null;
          case 'PLAN':
            if (!session.plan) return 'Plan has not been generated';
            return null;
          case 'PRESSURE_TEST':
            if (!session.critique) return 'Plan has not been pressure tested';
            return null;
          case 'APPROVAL':
            if (!session.approval) return 'Plan has not been approved';
            if (session.approval.decision === 'rejected')
              return 'Plan was rejected';
            return null;
          case 'EXECUTE':
            return null;
          default:
            return null;
        }
      },
    }),
    {
      name: 'keystone-workflow',
      partialize: (state) => ({
        session: state.session,
      }),
    }
  )
);

/**
 * Hook to get workflow progress
 */
export function useWorkflowProgress() {
  const session = useWorkflowStore((state) => state.session);
  
  const stages: WorkflowStage[] = [
    'INPUT',
    'CLARIFY',
    'PLAN',
    'PRESSURE_TEST',
    'APPROVAL',
    'EXECUTE',
    'COMPLETE',
  ];
  
  const currentIndex = session 
    ? stages.indexOf(session.currentStage)
    : 0;
  
  return {
    stages,
    currentStage: session?.currentStage || 'INPUT',
    currentIndex,
    progress: currentIndex / (stages.length - 1),
    isComplete: session?.currentStage === 'COMPLETE',
  };
}
