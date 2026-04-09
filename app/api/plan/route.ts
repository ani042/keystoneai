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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request structure
    if (!body.input) {
      return NextResponse.json(
        { success: false, error: 'Missing input in request body' },
        { status: 400 }
      );
    }

    const { input, clarifyingAnswers } = body as GeneratePlanRequest;

    // Basic validation
    if (!input.goal || typeof input.goal !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Goal is required and must be a string' },
        { status: 400 }
      );
    }

    if (!input.targetAudience || typeof input.targetAudience !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Target audience is required and must be a string' },
        { status: 400 }
      );
    }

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
