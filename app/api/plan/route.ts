/**
 * API Route: Generate Plan
 * POST /api/plan
 * 
 * Generates a structured plan from user input.
 * May return clarifying questions if input is incomplete.
 */

import { NextRequest, NextResponse } from 'next/server';
import { generatePlan } from '@/lib/ai/plan';
import { GeneratePlanRequest, isInputComplete } from '@/lib/types';
import { GeneratePlanRequestSchema } from '@/lib/validation/schemas';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request using Zod schema
    const validation = GeneratePlanRequestSchema.safeParse(body);

    if (!validation.success) {
      const firstError = validation.error.issues[0];
      const fieldPath = firstError.path.join('.');
      return NextResponse.json(
        {
          success: false,
          error: `Validation error in ${fieldPath}: ${firstError.message}`
        },
        { status: 400 }
      );
    }

    const { input, clarifyingAnswers } = validation.data;

    // Generate the plan
    const result = await generatePlan({
      input: {
        goal: input.goal,
        targetAudience: input.targetAudience,
        constraints: input.constraints || [],
        additionalContext: input.additionalContext,
      },
      clarifyingAnswers,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in /api/plan:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}
