/**
 * API Route: Pressure Test Plan
 * POST /api/pressure-test
 * 
 * Critically evaluates a plan, challenges assumptions,
 * and determines readiness for execution.
 */

import { NextRequest, NextResponse } from 'next/server';
import { pressureTestPlan } from '@/lib/ai/pressureTest';
import { PressureTestRequest } from '@/lib/types';
import { PressureTestRequestSchema } from '@/lib/validation/schemas';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request using Zod schema
    const validation = PressureTestRequestSchema.safeParse(body);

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

    const { plan, originalInput } = validation.data;

    // Pressure test the plan
    const result = await pressureTestPlan({ plan, originalInput });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in /api/pressure-test:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}
