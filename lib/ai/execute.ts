/**
 * Execution module
 * Handles plan execution after approval
 */

import { v4 as uuidv4 } from 'uuid';
import {
  Plan,
  Approval,
  ExecutionRequest,
  ExecuteRequest,
  ExecuteResponse,
  ExecutionResult,
  ExecutedContent,
  ContentSection,
  SelfAssessment,
  OutputType,
} from '@/lib/types';
import { callOpenAIJSON } from './client';
import { SYSTEM_PROMPTS, buildExecuteUserMessage } from './prompts';

/**
 * Raw response from OpenAI for execution
 */
interface ExecuteAIResponse {
  content: {
    type: string;
    title: string;
    sections: Array<{
      heading: string;
      content: string;
      notes?: string;
    }>;
    rawOutput?: string;
  };
  strategyStepsExecuted: number[];
  constraintsHonored: string[];
  selfAssessment: {
    alignmentWithPlan: number;
    constraintsSatisfied: boolean;
    potentialIssues: string[];
    suggestedImprovements: string[];
  };
}

/**
 * Execute an approved plan
 * CRITICAL: This function enforces the approval gate
 */
export async function executePlan(
  request: ExecuteRequest
): Promise<ExecuteResponse> {
  const { plan, approval, outputType, customInstructions } = request;

  // CRITICAL GATE: Verify approval exists and is valid
  const gateCheck = verifyApprovalGate(plan, approval);
  if (!gateCheck.passed) {
    return {
      success: false,
      blockedReason: gateCheck.reason,
      error: 'Execution blocked: approval gate not satisfied',
    };
  }

  // Get target audience from somewhere (in real app, would be in session)
  // For now, we'll note this limitation
  const targetAudience = 'As specified in the approved plan';

  const userMessage = buildExecuteUserMessage(
    {
      objective: plan.objective,
      constraints: plan.constraints,
      strategy: plan.strategy.map(s => ({
        order: s.order,
        action: s.action,
      })),
    },
    outputType,
    targetAudience,
    customInstructions
  );

  try {
    const response = await callOpenAIJSON<ExecuteAIResponse>(
      SYSTEM_PROMPTS.EXECUTE,
      userMessage
    );

    const result: ExecutionResult = {
      id: uuidv4(),
      planId: plan.id,
      approvalId: approval.id,
      executedAt: new Date().toISOString(),
      outputType,
      content: {
        type: outputType,
        title: response.content.title,
        sections: response.content.sections.map((s): ContentSection => ({
          heading: s.heading,
          content: s.content,
          notes: s.notes,
        })),
        rawOutput: response.content.rawOutput,
      },
      strategyStepsExecuted: response.strategyStepsExecuted,
      constraintsHonored: response.constraintsHonored,
      selfAssessment: {
        alignmentWithPlan: Math.max(0, Math.min(1, response.selfAssessment.alignmentWithPlan)),
        constraintsSatisfied: response.selfAssessment.constraintsSatisfied,
        potentialIssues: response.selfAssessment.potentialIssues,
        suggestedImprovements: response.selfAssessment.suggestedImprovements,
      },
    };

    return {
      success: true,
      result,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to execute plan',
    };
  }
}

/**
 * Verify that the approval gate is satisfied
 */
function verifyApprovalGate(
  plan: Plan,
  approval: Approval
): { passed: boolean; reason?: string } {
  // Check approval exists
  if (!approval) {
    return {
      passed: false,
      reason: 'No approval record found. Plan must be approved before execution.',
    };
  }

  // Check approval matches plan
  if (approval.planId !== plan.id) {
    return {
      passed: false,
      reason: 'Approval does not match the current plan. Plan may have been modified.',
    };
  }

  // Check approval decision
  if (approval.decision === 'rejected') {
    return {
      passed: false,
      reason: 'Plan was rejected. Cannot execute a rejected plan.',
    };
  }

  // Check approval is not too old (e.g., 24 hours)
  const approvalAge = Date.now() - new Date(approval.approvedAt).getTime();
  const maxAge = 24 * 60 * 60 * 1000; // 24 hours
  if (approvalAge > maxAge) {
    return {
      passed: false,
      reason: 'Approval has expired. Please re-approve the plan.',
    };
  }

  return { passed: true };
}

/**
 * Get available output types with descriptions
 */
export function getOutputTypes(): Array<{
  type: OutputType;
  label: string;
  description: string;
}> {
  return [
    {
      type: 'landing_page_copy',
      label: 'Landing Page Copy',
      description: 'Headlines, subheadlines, CTAs, and body copy for a landing page',
    },
    {
      type: 'email_campaign',
      label: 'Email Campaign',
      description: 'A series of emails with subject lines and body content',
    },
    {
      type: 'marketing_strategy',
      label: 'Marketing Strategy',
      description: 'Detailed marketing plan with channels, tactics, and timelines',
    },
    {
      type: 'product_spec',
      label: 'Product Specification',
      description: 'Feature requirements, user stories, and acceptance criteria',
    },
    {
      type: 'content_outline',
      label: 'Content Outline',
      description: 'Structured outline for articles, guides, or documentation',
    },
    {
      type: 'custom',
      label: 'Custom Output',
      description: 'Specify your own output format',
    },
  ];
}

/**
 * Validate execution result against the plan
 */
export function validateExecutionResult(
  result: ExecutionResult,
  plan: Plan
): {
  valid: boolean;
  issues: string[];
  coverage: number; // What percentage of strategy steps were executed
} {
  const issues: string[] = [];

  // Check alignment score
  if (result.selfAssessment.alignmentWithPlan < 0.7) {
    issues.push(
      `Low alignment with plan (${(result.selfAssessment.alignmentWithPlan * 100).toFixed(0)}%)`
    );
  }

  // Check constraints
  if (!result.selfAssessment.constraintsSatisfied) {
    issues.push('Not all constraints were satisfied');
  }

  // Check strategy coverage
  const totalSteps = plan.strategy.length;
  const executedSteps = result.strategyStepsExecuted.length;
  const coverage = totalSteps > 0 ? executedSteps / totalSteps : 0;

  if (coverage < 0.8) {
    issues.push(
      `Only ${(coverage * 100).toFixed(0)}% of strategy steps were executed`
    );
  }

  // Add any self-identified issues
  if (result.selfAssessment.potentialIssues.length > 0) {
    issues.push(...result.selfAssessment.potentialIssues);
  }

  return {
    valid: issues.length === 0,
    issues,
    coverage,
  };
}
