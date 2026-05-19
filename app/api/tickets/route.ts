/**
 * Tickets API Route
 * Handles issue/feedback submissions from users
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// Validation schema for ticket submissions
const TicketSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200, 'Title too long'),
  description: z.string().min(10, 'Description must be at least 10 characters').max(2000, 'Description too long'),
  type: z.enum(['bug', 'feature_request', 'feedback', 'question']),
  userAgent: z.string().optional(),
  url: z.string().url().optional(),
  reproductionSteps: z.string().optional(),
  expectedBehavior: z.string().optional(),
  actualBehavior: z.string().optional(),
});

// Simple validation to detect test submissions
function isTestSubmission(title: string, description: string): boolean {
  const testKeywords = ['test', 'testing', 'dummy', 'placeholder', 'example'];
  const titleLower = title.toLowerCase().trim();
  const descLower = description.toLowerCase().trim();

  // Check if title or description is just a test keyword
  if (testKeywords.includes(titleLower) || testKeywords.includes(descLower)) {
    return true;
  }

  // Check if description is very short and might be a test
  if (description.trim().length < 15) {
    return true;
  }

  return false;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validationResult = TicketSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid ticket data',
          details: validationResult.error.format(),
        },
        { status: 400 }
      );
    }

    const ticket = validationResult.data;

    // Check for test submissions
    if (isTestSubmission(ticket.title, ticket.description)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Test submissions are not allowed',
          message: 'Please provide a meaningful title and description for your issue.',
        },
        { status: 400 }
      );
    }

    // Generate a ticket ID
    const ticketId = `KS-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;

    // In a real application, you would:
    // 1. Save to a database
    // 2. Send notifications
    // 3. Create issues in project management tools
    // For now, we'll just log it and return success

    console.log('New ticket submitted:', {
      id: ticketId,
      timestamp: new Date().toISOString(),
      ...ticket,
      clientInfo: {
        userAgent: request.headers.get('user-agent'),
        ip: request.headers.get('x-forwarded-for') || 'unknown',
      },
    });

    return NextResponse.json({
      success: true,
      ticketId,
      message: 'Your issue has been submitted successfully. You can reference it with ID: ' + ticketId,
    });

  } catch (error) {
    console.error('Error processing ticket submission:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to process ticket submission',
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Basic endpoint info
  return NextResponse.json({
    endpoint: 'Keystone AI Ticket System',
    version: '1.0.0',
    supportedMethods: ['POST'],
    schema: {
      title: 'string (5-200 chars)',
      description: 'string (10-2000 chars)',
      type: 'bug | feature_request | feedback | question',
      reproductionSteps: 'string (optional)',
      expectedBehavior: 'string (optional)',
      actualBehavior: 'string (optional)',
      url: 'string URL (optional)',
    },
  });
}