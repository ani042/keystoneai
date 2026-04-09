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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request structure
    if (!body.plan) {
      return NextResponse.json(
        { success: false, error: 'Missing plan in request body' },
        { status: 400 }
      );
    }

    if (!body.originalInput) {
      return NextResponse.json(
        { success: false, error: 'Missing originalInput in request body' },
        { status: 400 }
      );
    }

    const { plan, originalInput } = body as PressureTestRequest;

    // Validate plan has required fields
    if (!plan.id || !plan.objective || !plan.strategy) {
      return NextResponse.json(
        { success: false, error: 'Plan is missing required fields (id, objective, strategy)' },
        { status: 400 }
      );
    }

    // Validate original input
    if (!originalInput.goal || !originalInput.targetAudience) {
      return NextResponse.json(
        { success: false, error: 'Original input is missing required fields (goal, targetAudience)' },
        { status: 400 }
      );
    }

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
