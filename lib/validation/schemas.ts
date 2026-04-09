/**
 * Zod schemas for runtime validation
 * These ensure API inputs are properly validated
 */

import { z } from 'zod';

// ============================================
// INPUT VALIDATION
// ============================================

export const UserInputSchema = z.object({
  goal: z.string().min(10, 'Goal must be at least 10 characters'),
  targetAudience: z.string().min(10, 'Target audience must be at least 10 characters'),
  constraints: z.array(z.string()).optional().default([]),
  additionalContext: z.string().optional(),
});

export const ClarifyingAnswerSchema = z.object({
  questionId: z.string().uuid(),
  answer: z.string().min(1, 'Answer cannot be empty'),
});

export const GeneratePlanRequestSchema = z.object({
  input: UserInputSchema,
  clarifyingAnswers: z.array(ClarifyingAnswerSchema).optional(),
});

// ============================================
// PLAN VALIDATION
// ============================================

export const StrategyStepSchema = z.object({
  order: z.number().int().positive(),
  action: z.string().min(1),
  rationale: z.string().min(1),
  dependencies: z.array(z.number()).default([]),
  estimatedEffort: z.enum(['low', 'medium', 'high']),
});

export const RiskSchema = z.object({
  description: z.string().min(1),
  likelihood: z.enum(['low', 'medium', 'high']),
  impact: z.enum(['low', 'medium', 'high']),
  mitigation: z.string().optional(),
});

export const PlanSchema = z.object({
  id: z.string().uuid(),
  createdAt: z.string().datetime(),
  objective: z.string().min(1),
  constraints: z.array(z.string()),
  assumptions: z.array(z.string()),
  unknowns: z.array(z.string()),
  strategy: z.array(StrategyStepSchema).min(1),
  risks: z.array(RiskSchema),
  openQuestions: z.array(z.string()),
  confidence: z.number().min(0).max(1),
  estimatedComplexity: z.enum(['low', 'medium', 'high']),
  version: z.number().int().positive(),
  previousVersionId: z.string().uuid().optional(),
});

// ============================================
// PRESSURE TEST VALIDATION
// ============================================

export const PressureTestRequestSchema = z.object({
  plan: PlanSchema,
  originalInput: UserInputSchema,
});

// ============================================
// APPROVAL VALIDATION
// ============================================

export const ApprovalSchema = z.object({
  id: z.string().uuid(),
  planId: z.string().uuid(),
  critiqueId: z.string().uuid(),
  approvedAt: z.string().datetime(),
  decision: z.enum(['approved', 'rejected', 'approved_with_modifications']),
  modifications: z.array(z.string()).optional(),
  acknowledgedRisks: z.array(z.string()),
  notes: z.string().optional(),
});

// ============================================
// EXECUTION VALIDATION
// ============================================

export const OutputTypeSchema = z.enum([
  'landing_page_copy',
  'email_campaign',
  'marketing_strategy',
  'product_spec',
  'content_outline',
  'custom',
]);

export const ExecuteRequestSchema = z.object({
  plan: PlanSchema,
  approval: ApprovalSchema,
  outputType: OutputTypeSchema,
  customInstructions: z.string().optional(),
});

// ============================================
// TYPE EXPORTS (inferred from schemas)
// ============================================

export type ValidatedUserInput = z.infer<typeof UserInputSchema>;
export type ValidatedPlan = z.infer<typeof PlanSchema>;
export type ValidatedApproval = z.infer<typeof ApprovalSchema>;
export type ValidatedOutputType = z.infer<typeof OutputTypeSchema>;

// ============================================
// VALIDATION HELPERS
// ============================================

export function validateUserInput(input: unknown) {
  return UserInputSchema.safeParse(input);
}

export function validatePlan(plan: unknown) {
  return PlanSchema.safeParse(plan);
}

export function validateApproval(approval: unknown) {
  return ApprovalSchema.safeParse(approval);
}

export function validateExecuteRequest(request: unknown) {
  return ExecuteRequestSchema.safeParse(request);
}
