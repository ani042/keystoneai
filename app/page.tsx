/**
 * Main Workflow Page
 * The primary UI for the Plan → Pressure Test → Execute workflow
 */

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { v4 as uuidv4 } from 'uuid';
import StageIndicator from '@/components/StageIndicator';
import InputForm from '@/components/InputForm';
import PlanDisplay from '@/components/PlanDisplay';
import CritiqueDisplay from '@/components/CritiqueDisplay';
import ExecutionPanel from '@/components/ExecutionPanel';
import {
  UserInput,
  Plan,
  Critique,
  Approval,
  ExecutionResult,
  WorkflowStage,
  OutputType,
  ClarifyingQuestion,
} from '@/lib/types';

// Workflow stages for the indicator
const WORKFLOW_STAGES: WorkflowStage[] = [
  'INPUT',
  'PLAN',
  'PRESSURE_TEST',
  'APPROVAL',
  'EXECUTE',
  'COMPLETE',
];

export default function Home() {
  // Workflow state
  const [currentStage, setCurrentStage] = useState<WorkflowStage>('INPUT');
  const [input, setInput] = useState<UserInput | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [critique, setCritique] = useState<Critique | null>(null);
  const [approval, setApproval] = useState<Approval | null>(null);
  const [execution, setExecution] = useState<ExecutionResult | null>(null);
  const [clarifyingQuestions, setClarifyingQuestions] = useState<ClarifyingQuestion[]>([]);

  // Loading states
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [isPressureTesting, setIsPressureTesting] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);

  // Error state
  const [error, setError] = useState<string | null>(null);

  // Handle input submission and plan generation
  const handleInputSubmit = async (userInput: UserInput) => {
    setInput(userInput);
    setError(null);
    setIsGeneratingPlan(true);

    try {
      const response = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: userInput }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to generate plan');
      }

      if (data.needsClarification) {
        setClarifyingQuestions(data.clarifyingQuestions || []);
        // For MVP, we'll skip clarification and proceed
        // In production, you'd show a clarification UI
      }

      if (data.plan) {
        setPlan(data.plan);
        setCurrentStage('PLAN');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // Handle pressure testing
  const handlePressureTest = async () => {
    if (!plan || !input) return;

    setError(null);
    setIsPressureTesting(true);

    try {
      const response = await fetch('/api/pressure-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, originalInput: input }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to pressure test plan');
      }

      if (data.critique) {
        setCritique(data.critique);
        setCurrentStage('PRESSURE_TEST');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsPressureTesting(false);
    }
  };

  // Handle plan approval
  const handleApprove = () => {
    if (!plan || !critique) return;

    const newApproval: Approval = {
      id: uuidv4(),
      planId: plan.id,
      critiqueId: critique.id,
      approvedAt: new Date().toISOString(),
      decision: critique.verdict === 'proceed_with_caution' 
        ? 'approved_with_modifications' 
        : 'approved',
      acknowledgedRisks: critique.risks.map(r => r.risk),
    };

    setApproval(newApproval);
    setCurrentStage('APPROVAL');
  };

  // Handle going back to revise plan
  const handleRevisePlan = () => {
    setCurrentStage('INPUT');
    setCritique(null);
    setPlan(null);
  };

  // Handle execution
  const handleExecute = async (outputType: OutputType, customInstructions?: string) => {
    if (!plan || !approval) return;

    setError(null);
    setIsExecuting(true);

    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          plan, 
          approval, 
          outputType,
          customInstructions 
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || data.blockedReason || 'Failed to execute plan');
      }

      if (data.result) {
        setExecution(data.result);
        setCurrentStage('COMPLETE');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsExecuting(false);
    }
  };

  // Reset workflow
  const handleReset = () => {
    setCurrentStage('INPUT');
    setInput(null);
    setPlan(null);
    setCritique(null);
    setApproval(null);
    setExecution(null);
    setClarifyingQuestions([]);
    setError(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xl">🎯</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Keystone AI</h1>
                <p className="text-sm text-gray-500">Plan → Pressure Test → Execute</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Report Issue
              </Link>
              {currentStage !== 'INPUT' && (
                <button
                  onClick={handleReset}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Start Over
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Stage Indicator */}
      <StageIndicator stages={WORKFLOW_STAGES} currentStage={currentStage} />

      {/* Error Display */}
      {error && (
        <div className="max-w-3xl mx-auto px-4 mb-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <span className="text-red-500 text-xl">⚠️</span>
            <div>
              <p className="font-semibold text-red-800">Error</p>
              <p className="text-red-700">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-400 hover:text-red-600"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-3xl mx-auto px-4 pb-12">
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6 md:p-8">
          {/* INPUT Stage */}
          {currentStage === 'INPUT' && (
            <InputForm
              onSubmit={handleInputSubmit}
              isLoading={isGeneratingPlan}
              initialValues={input || undefined}
            />
          )}

          {/* PLAN Stage */}
          {currentStage === 'PLAN' && plan && (
            <PlanDisplay
              plan={plan}
              onPressureTest={handlePressureTest}
              isLoading={isPressureTesting}
            />
          )}

          {/* PRESSURE_TEST Stage */}
          {currentStage === 'PRESSURE_TEST' && critique && plan && (
            <CritiqueDisplay
              critique={critique}
              originalConfidence={plan.confidence}
              onApprove={handleApprove}
              onRevisePlan={handleRevisePlan}
              isLoading={false}
            />
          )}

          {/* APPROVAL / EXECUTE Stage */}
          {(currentStage === 'APPROVAL' || currentStage === 'EXECUTE' || currentStage === 'COMPLETE') && 
           plan && approval && (
            <ExecutionPanel
              plan={plan}
              onExecute={handleExecute}
              result={execution}
              isLoading={isExecuting}
            />
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 mt-auto">
        <div className="max-w-5xl mx-auto px-4 text-center text-sm text-gray-500">
          <p>
            Keystone AI enforces structured decision-making. 
            <span className="font-medium text-gray-700"> No execution without planning.</span>
          </p>
        </div>
      </footer>
    </main>
  );
}
