/**
 * API Route: Fetch URL Content
 * POST /api/fetch-url
 * 
 * Fetches and extracts content from a URL for context
 */

import { NextRequest, NextResponse } from 'next/server';
import { fetchUrlContent } from '@/lib/utils/urlFetcher';
import { callOpenAIJSON } from '@/lib/ai/client';

interface UrlAnalysis {
  productDescription: string;
  suggestedGoal: string;
  suggestedAudience: string;
  suggestedConstraints: string[];
  additionalContext: string;
}

const ANALYZE_URL_PROMPT = `You are analyzing a webpage to help a user create a strategic plan. Extract key information and suggest inputs for the planning tool.

Return a JSON object with:
{
  "productDescription": "Brief description of what this product/service/company is",
  "suggestedGoal": "A suggested goal the user might want to achieve (be specific and actionable)",
  "suggestedAudience": "Who the target audience appears to be based on the content",
  "suggestedConstraints": ["Array of potential constraints or considerations"],
  "additionalContext": "Any other relevant context from the page"
}

Be specific and actionable. If the page is unclear, make reasonable assumptions and note them.`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    if (!body.url || typeof body.url !== 'string') {
      return NextResponse.json(
        { success: false, error: 'URL is required' },
        { status: 400 }
      );
    }

    // Validate URL format
    try {
      new URL(body.url);
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid URL format' },
        { status: 400 }
      );
    }

    // Fetch the URL content
    const extracted = await fetchUrlContent(body.url);
    
    if (!extracted.success) {
      return NextResponse.json(
        { success: false, error: extracted.error || 'Failed to fetch URL' },
        { status: 400 }
      );
    }

    // If we got content, use AI to analyze it
    const userMessage = `Analyze this webpage:

URL: ${extracted.url}
Title: ${extracted.title}
Description: ${extracted.description}

Content:
${extracted.mainContent}`;

    try {
      const analysis = await callOpenAIJSON<UrlAnalysis>(
        ANALYZE_URL_PROMPT,
        userMessage
      );

      return NextResponse.json({
        success: true,
        extracted: {
          title: extracted.title,
          description: extracted.description,
        },
        analysis,
      });
    } catch (aiError) {
      // If AI analysis fails, still return the extracted content
      console.error('AI analysis failed:', aiError);
      return NextResponse.json({
        success: true,
        extracted: {
          title: extracted.title,
          description: extracted.description,
          content: extracted.mainContent,
        },
        analysis: null,
        warning: 'AI analysis failed, returning raw extracted content',
      });
    }
  } catch (error) {
    console.error('Error in /api/fetch-url:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}
