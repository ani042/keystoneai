/**
 * Bug Report API Route
 * Handles bug report submissions
 */

import { NextRequest, NextResponse } from 'next/server';

interface BugReport {
  title: string;
  description: string;
  category: string;
  steps: string;
  expected: string;
  actual: string;
  urgency: string;
}

// Validation functions
function validateBugReport(data: any): data is BugReport {
  if (!data || typeof data !== 'object') return false;

  const required = ['title', 'description', 'category', 'steps', 'expected', 'actual', 'urgency'];

  for (const field of required) {
    if (!data[field] || typeof data[field] !== 'string' || !data[field].trim()) {
      return false;
    }
  }

  // Additional validation for placeholder text
  const placeholderPatterns = [
    /^[a-z]+$/i, // Only letters (like "ewaeadasd")
    /^test+$/i, // Just "test"
    /^[^a-z]*$/i, // No letters
    /^(asdf|qwer|zxcv|hjkl|uiop)+$/i, // Keyboard mashing
  ];

  // Check title and description for placeholder patterns
  for (const pattern of placeholderPatterns) {
    if (pattern.test(data.title.trim()) || pattern.test(data.description.trim())) {
      return false;
    }
  }

  return true;
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    // Validate the bug report data
    if (!validateBugReport(data)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid bug report data. Please provide meaningful descriptions without placeholder text.',
        },
        { status: 400 }
      );
    }

    // In a real implementation, you would:
    // 1. Save to a database
    // 2. Send notifications to the development team
    // 3. Create tickets in your issue tracking system (e.g., GitHub Issues, JIRA)
    // 4. Send acknowledgment emails

    // For now, we'll just log the bug report and return success
    console.log('Bug report received:', {
      timestamp: new Date().toISOString(),
      title: data.title,
      category: data.category,
      urgency: data.urgency,
      // Don't log full details in production for privacy
    });

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1000));

    return NextResponse.json({
      success: true,
      message: 'Bug report submitted successfully. Our team will review it shortly.',
      reportId: `BR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    });
  } catch (error) {
    console.error('Error processing bug report:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to process bug report. Please try again.',
      },
      { status: 500 }
    );
  }
}