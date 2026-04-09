/**
 * API Route: Execute Plan
 * POST /api/execute
 * 
 * Executes an approved plan to generate the final output.
 * CRITICAL: Enforces the approval gate - execution is blocked without valid approval.
 */

import { NextRequest, NextResponse } from 'next/server';
import { executePlan } from '@/lib/ai/execute';
import { ExecuteRequest } from '@/lib/types';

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

    if (!body.approval) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Missing approval in request body. Execution requires explicit approval.',
          blockedReason: 'No approval provided' 
        },
        { status: 403 }
      );
    }

    if (!body.outputType) {
      return NextResponse.json(
        { success: false, error: 'Missing outputType in request body' },
        { status: 400 }
      );
    }

    const { plan, approval, outputType, customInstructions } = body as ExecuteRequest;

    // Validate approval
    if (approval.decision === 'rejected') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Cannot execute a rejected plan',
          blockedReason: 'Plan was rejected' 
        },
        { status: 403 }
      );
    }

    if (approval.planId !== plan.id) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Approval does not match the provided plan',
          blockedReason: 'Plan/approval mismatch' 
        },
        { status: 403 }
      );
    }

    // Execute the plan
    const result = await executePlan({
      plan,
      approval,
      outputType,
      customInstructions,
    });

    // If execution was blocked, return 403
    if (!result.success && result.blockedReason) {
      return NextResponse.json(result, { status: 403 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in /api/execute:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}
