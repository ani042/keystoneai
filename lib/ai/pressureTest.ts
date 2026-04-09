/**
 * Pressure Test module
 * Critical evaluation and challenge of plans
 */

import { v4 as uuidv4 } from 'uuid';
import {
  Plan,
  UserInput,
  Critique,
  CritiqueVerdict,
  PressureTestRequest,
  PressureTestResponse,
  WeakAssumption,
  IdentifiedRisk,
  AlternativeStrategy,
} from '@/lib/types';
import { callOpenAIJSON } from './client';
import { SYSTEM_PROMPTS, buildPressureTestUserMessage } from './prompts';

/**
 * Raw response from OpenAI for pressure test
 */
interface PressureTestAIResponse {
  weakAssumptions: Array<{
    assumption: string;
    weakness: string;
    suggestedValidation: string;
  }>;
  missingInputs: string[];
  risks: Array<{
    risk: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    probability: 'unlikely' | 'possible' | 'likely' | 'almost_certain';
    consequence: string;
    mitigation?: string;
  }>;
  alternativeStrategies: Array<{
    description: string;
    pros: string[];
    cons: string[];
    whenToConsider: string;
  }>;
  blindSpots: string[];
  confidenceAdjustment: number;
  adjustedConfidence: number;
  verdict: CritiqueVerdict;
  verdictRationale: string;
  mustAddress: string[];
  shouldConsider: string[];
  niceToHave: string[];
}

/**
 * Pressure test a plan - critically evaluate and challenge assumptions
 */
export async function pressureTestPlan(
  request: PressureTestRequest
): Promise<PressureTestResponse> {
  const { plan, originalInput } = request;

  const userMessage = buildPressureTestUserMessage(
    {
      objective: plan.objective,
      constraints: plan.constraints,
      assumptions: plan.assumptions,
      unknowns: plan.unknowns,
      strategy: plan.strategy.map(s => ({
        order: s.order,
        action: s.action,
        rationale: s.rationale,
      })),
      risks: plan.risks.map(r => ({
        description: r.description,
        likelihood: r.likelihood,
        impact: r.impact,
      })),
      openQuestions: plan.openQuestions,
      confidence: plan.confidence,
    },
    originalInput.goal,
    originalInput.targetAudience
  );

  try {
    const response = await callOpenAIJSON<PressureTestAIResponse>(
      SYSTEM_PROMPTS.PRESSURE_TEST,
      userMessage
    );

    const critique: Critique = {
      id: uuidv4(),
      planId: plan.id,
      createdAt: new Date().toISOString(),
      
      weakAssumptions: response.weakAssumptions.map((wa): WeakAssumption => ({
        assumption: wa.assumption,
        weakness: wa.weakness,
        suggestedValidation: wa.suggestedValidation,
      })),
      
      missingInputs: response.missingInputs,
      
      risks: response.risks.map((r): IdentifiedRisk => ({
        risk: r.risk,
        severity: r.severity,
        probability: r.probability,
        consequence: r.consequence,
        mitigation: r.mitigation,
      })),
      
      alternativeStrategies: response.alternativeStrategies.map((as): AlternativeStrategy => ({
        description: as.description,
        pros: as.pros,
        cons: as.cons,
        whenToConsider: as.whenToConsider,
      })),
      
      blindSpots: response.blindSpots,
      
      confidenceAdjustment: response.confidenceAdjustment,
      adjustedConfidence: Math.max(0, Math.min(1, response.adjustedConfidence)),
      
      verdict: response.verdict,
      verdictRationale: response.verdictRationale,
      
      mustAddress: response.mustAddress,
      shouldConsider: response.shouldConsider,
      niceToHave: response.niceToHave,
    };

    return {
      success: true,
      critique,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to pressure test plan',
    };
  }
}

/**
 * Get a summary of the critique for display
 */
export function getCritiqueSummary(critique: Critique): {
  criticalIssues: number;
  warnings: number;
  suggestions: number;
  overallHealth: 'healthy' | 'concerning' | 'critical';
} {
  const criticalIssues = 
    critique.mustAddress.length + 
    critique.risks.filter(r => r.severity === 'critical').length;
  
  const warnings = 
    critique.shouldConsider.length +
    critique.risks.filter(r => r.severity === 'high').length +
    critique.weakAssumptions.length;
  
  const suggestions = 
    critique.niceToHave.length +
    critique.alternativeStrategies.length;

  let overallHealth: 'healthy' | 'concerning' | 'critical';
  
  if (critique.verdict === 'revise' || criticalIssues > 2) {
    overallHealth = 'critical';
  } else if (critique.verdict === 'proceed_with_caution' || warnings > 3) {
    overallHealth = 'concerning';
  } else {
    overallHealth = 'healthy';
  }

  return {
    criticalIssues,
    warnings,
    suggestions,
    overallHealth,
  };
}

/**
 * Check if a plan should be blocked from execution based on critique
 */
export function shouldBlockExecution(critique: Critique): {
  blocked: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];

  if (critique.verdict === 'revise') {
    reasons.push(`Verdict is "revise": ${critique.verdictRationale}`);
  }

  if (critique.adjustedConfidence < 0.3) {
    reasons.push(`Adjusted confidence is too low (${(critique.adjustedConfidence * 100).toFixed(0)}%)`);
  }

  const criticalRisks = critique.risks.filter(r => r.severity === 'critical');
  if (criticalRisks.length > 0) {
    reasons.push(`${criticalRisks.length} critical risk(s) identified`);
  }

  if (critique.mustAddress.length > 3) {
    reasons.push(`Too many critical items to address (${critique.mustAddress.length})`);
  }

  return {
    blocked: reasons.length > 0,
    reasons,
  };
}
