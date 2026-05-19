import { NextRequest, NextResponse } from 'next/server';

interface TicketData {
  title: string;
  description: string;
  reproductionSteps?: string;
  priority: 'low' | 'medium' | 'high';
  category: 'bug' | 'feature' | 'improvement';
}

// Validation function to check for meaningful content
function validateMeaningfulContent(value: string, fieldName: string): string | null {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return `${fieldName} is required`;
  }

  if (trimmedValue.length < 10) {
    return `${fieldName} must be at least 10 characters long and provide meaningful information`;
  }

  // Check if input is just numbers (like '11213')
  if (/^\d+$/.test(trimmedValue)) {
    return `${fieldName} cannot be just numbers. Please provide a clear description of the issue or request`;
  }

  // Check for very simple input
  const wordCount = trimmedValue.split(/\s+/).length;
  if (wordCount < 3) {
    return `${fieldName} must contain at least 3 words to provide sufficient context`;
  }

  // Check for common placeholder or test text
  const lowercaseValue = trimmedValue.toLowerCase();
  const invalidPatterns = [
    /^test+$/,
    /^test\s*\d*$/,
    /^placeholder$/,
    /^lorem\s+ipsum/,
    /^asdf+$/,
    /^qwerty+$/,
    /^hello+$/,
    /^hi+$/,
  ];

  if (invalidPatterns.some(pattern => pattern.test(lowercaseValue))) {
    return `${fieldName} appears to be test or placeholder text. Please provide a real description`;
  }

  return null;
}

export async function POST(request: NextRequest) {
  try {
    const body: TicketData = await request.json();

    // Validate required fields
    const titleError = validateMeaningfulContent(body.title, 'Title');
    if (titleError) {
      return NextResponse.json({
        success: false,
        error: titleError,
        field: 'title'
      }, { status: 400 });
    }

    const descriptionError = validateMeaningfulContent(body.description, 'Description');
    if (descriptionError) {
      return NextResponse.json({
        success: false,
        error: descriptionError,
        field: 'description'
      }, { status: 400 });
    }

    // Validate enum values
    if (!['low', 'medium', 'high'].includes(body.priority)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid priority value'
      }, { status: 400 });
    }

    if (!['bug', 'feature', 'improvement'].includes(body.category)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid category value'
      }, { status: 400 });
    }

    // Create ticket object (in a real app, this would be saved to a database)
    const ticket = {
      id: `ticket_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: body.title.trim(),
      description: body.description.trim(),
      reproductionSteps: body.reproductionSteps?.trim() || null,
      priority: body.priority,
      category: body.category,
      status: 'open',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Log the ticket (in a real app, save to database)
    console.log('New ticket created:', ticket);

    // Return success response
    return NextResponse.json({
      success: true,
      ticket: {
        id: ticket.id,
        title: ticket.title,
        status: ticket.status,
        createdAt: ticket.createdAt,
      }
    });

  } catch (error) {
    console.error('Error processing ticket submission:', error);

    return NextResponse.json({
      success: false,
      error: 'Invalid request format or server error'
    }, { status: 400 });
  }
}

export async function GET() {
  // For demonstration purposes, return info about the ticket endpoint
  return NextResponse.json({
    message: 'Ticket submission endpoint',
    methods: ['POST'],
    validation: {
      title: 'Required, minimum 10 characters, at least 3 words, meaningful content',
      description: 'Required, minimum 10 characters, at least 3 words, meaningful content',
      reproductionSteps: 'Optional',
      priority: 'Required, one of: low, medium, high',
      category: 'Required, one of: bug, feature, improvement'
    },
    examples: {
      invalid: ['11213', 'test', 'asdf', 'hello', 'bug'],
      valid: ['Login form validation error when submitting empty fields']
    }
  });
}