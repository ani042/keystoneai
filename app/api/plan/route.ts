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
      const errorMessages = validation.error.errors.map(error => {
        const field = error.path.join('.');
        return `${field}: ${error.message}`;
      });

      return NextResponse.json(
        {
          success: false,
          error: 'Invalid input data',
          details: errorMessages
        },
        { status: 400 }
      );
    }

    const { input, clarifyingAnswers } = validation.data;

    // Generate the plan (input is already validated by Zod)
    const result = await generatePlan({
      input,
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
