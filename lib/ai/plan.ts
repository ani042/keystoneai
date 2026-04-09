/**
 * Plan generation module
 * Handles structured plan creation with clarification support
 */

import { v4 as uuidv4 } from 'uuid';
import {
  Plan,
  UserInput,
  ClarifyingQuestion,
  ClarifyingAnswer,
  InputValidation,
  GeneratePlanRequest,
  GeneratePlanResponse,
  StrategyStep,
  Risk,
} from '@/lib/types';
import { callOpenAIJSON } from './client';
import { SYSTEM_PROMPTS, buildPlanUserMessage } from './prompts';

/**
 * Raw response from OpenAI for clarification check
 */
interface ClarifyResponse {
  isComplete: boolean;
  missingFields: string[];
  clarifyingQuestions: Array<{
    id: string;
    question: string;
    reason: string;
    priority: 'required' | 'recommended' | 'optional';
    category: 'goal' | 'audience' | 'constraints' | 'context';
  }>;
}

/**
 * Raw response from OpenAI for plan generation
 */
interface PlanResponse {
  objective: string;
  constraints: string[];
  assumptions: string[];
  unknowns: string[];
  strategy: Array<{
    order: number;
    action: string;
    rationale: string;
    dependencies: number[];
    estimatedEffort: 'low' | 'medium' | 'high';
  }>;
  risks: Array<{
    description: string;
    likelihood: 'low' | 'medium' | 'high';
    impact: 'low' | 'medium' | 'high';
    mitigation?: string;
  }>;
  openQuestions: string[];
  confidence: number;
  estimatedComplexity: 'low' | 'medium' | 'high';
}

/**
 * Check if user input needs clarification before planning
 */
export async function checkInputCompleteness(
  input: UserInput
): Promise<InputValidation> {
  const userMessage = buildPlanUserMessage(
    input.goal,
    input.targetAudience,
    input.constraints || [],
    input.additionalContext
  );

  const response = await callOpenAIJSON<ClarifyResponse>(
    SYSTEM_PROMPTS.CLARIFY,
    userMessage
  );

  return {
    isComplete: response.isComplete,
    missingFields: response.missingFields,
    clarifyingQuestions: response.clarifyingQuestions.map(q => ({
      ...q,
      id: q.id || uuidv4(),
    })),
  };
}

/**
 * Generate a structured plan from user input
 */
export async function generatePlan(
  request: GeneratePlanRequest
): Promise<GeneratePlanResponse> {
  const { input, clarifyingAnswers } = request;

  // MVP: Skip clarification step and go directly to plan generation
  // The AI will incorporate any uncertainty into the plan's assumptions/unknowns
  
  // Build the user message with any clarifying answers
  const answersForPrompt = clarifyingAnswers?.map(ca => ({
    question: ca.questionId,
    answer: ca.answer,
  }));

  const userMessage = buildPlanUserMessage(
    input.goal,
    input.targetAudience,
    input.constraints || [],
    input.additionalContext,
    answersForPrompt
  );

  try {
    const response = await callOpenAIJSON<PlanResponse>(
      SYSTEM_PROMPTS.PLAN,
      userMessage
    );

    const plan: Plan = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      objective: response.objective,
      constraints: response.constraints,
      assumptions: response.assumptions,
      unknowns: response.unknowns,
      strategy: response.strategy.map((s): StrategyStep => ({
        order: s.order,
        action: s.action,
        rationale: s.rationale,
        dependencies: s.dependencies || [],
        estimatedEffort: s.estimatedEffort,
      })),
      risks: response.risks.map((r): Risk => ({
        description: r.description,
        likelihood: r.likelihood,
        impact: r.impact,
        mitigation: r.mitigation,
      })),
      openQuestions: response.openQuestions,
      confidence: Math.max(0, Math.min(1, response.confidence)), // Clamp to 0-1
      estimatedComplexity: response.estimatedComplexity,
      version: 1,
    };

    return {
      success: true,
      plan,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate plan',
    };
  }
}

/**
 * Regenerate a plan based on feedback (creates a new version)
 */
export async function revisePlan(
  originalPlan: Plan,
  feedback: string,
  input: UserInput
): Promise<GeneratePlanResponse> {
  const userMessage = `PREVIOUS PLAN VERSION ${originalPlan.version}:
${JSON.stringify(originalPlan, null, 2)}

FEEDBACK/REVISIONS REQUESTED:
${feedback}

ORIGINAL INPUT:
Goal: ${input.goal}
Target Audience: ${input.targetAudience}
Constraints: ${(input.constraints || []).join(', ')}

Please generate a revised plan addressing the feedback while maintaining the same structure.`;

  try {
    const response = await callOpenAIJSON<PlanResponse>(
      SYSTEM_PROMPTS.PLAN,
      userMessage
    );

    const revisedPlan: Plan = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      objective: response.objective,
      constraints: response.constraints,
      assumptions: response.assumptions,
      unknowns: response.unknowns,
      strategy: response.strategy.map((s): StrategyStep => ({
        order: s.order,
        action: s.action,
        rationale: s.rationale,
        dependencies: s.dependencies || [],
        estimatedEffort: s.estimatedEffort,
      })),
      risks: response.risks.map((r): Risk => ({
        description: r.description,
        likelihood: r.likelihood,
        impact: r.impact,
        mitigation: r.mitigation,
      })),
      openQuestions: response.openQuestions,
      confidence: Math.max(0, Math.min(1, response.confidence)),
      estimatedComplexity: response.estimatedComplexity,
      version: originalPlan.version + 1,
      previousVersionId: originalPlan.id,
    };

    return {
      success: true,
      plan: revisedPlan,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to revise plan',
    };
  }
}
