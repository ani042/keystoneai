/**
 * URL Content Fetcher
 * Extracts relevant content from a webpage for context
 */

export interface ExtractedContent {
  title: string;
  description: string;
  mainContent: string;
  url: string;
  success: boolean;
  error?: string;
}

/**
 * Fetch and extract content from a URL
 */
export async function fetchUrlContent(url: string): Promise<ExtractedContent> {
  try {
    // Validate URL
    const parsedUrl = new URL(url);
    
    // Fetch the page
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; KeystoneAI/1.0; +https://keystone.ai)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      // Timeout after 10 seconds
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.status} ${response.statusText}`);
    }

    const html = await response.text();
    
    // Extract content from HTML
    const extracted = extractFromHtml(html, url);
    
    return {
      ...extracted,
      url,
      success: true,
    };
  } catch (error) {
    return {
      title: '',
      description: '',
      mainContent: '',
      url,
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch URL',
    };
  }
}

/**
 * Extract relevant content from HTML
 */
function extractFromHtml(html: string, url: string): Omit<ExtractedContent, 'url' | 'success' | 'error'> {
  // Remove scripts, styles, and comments
  let cleanHtml = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<noscript\b[^<]*(?:(?!<\/noscript>)<[^<]*)*<\/noscript>/gi, '');

  // Extract title
  const titleMatch = cleanHtml.match(/<title[^>]*>([^<]+)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1].trim()) : '';

  // Extract meta description
  const descMatch = cleanHtml.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i)
    || cleanHtml.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']description["']/i);
  const description = descMatch ? decodeHtmlEntities(descMatch[1].trim()) : '';

  // Extract Open Graph description as fallback
  const ogDescMatch = cleanHtml.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i);
  const ogDescription = ogDescMatch ? decodeHtmlEntities(ogDescMatch[1].trim()) : '';

  // Extract main content - look for common content containers
  let mainContent = '';
  
  // Try to find main content area
  const mainSelectors = [
    /<main[^>]*>([\s\S]*?)<\/main>/i,
    /<article[^>]*>([\s\S]*?)<\/article>/i,
    /<div[^>]*class=["'][^"']*content[^"']*["'][^>]*>([\s\S]*?)<\/div>/i,
    /<div[^>]*id=["']content["'][^>]*>([\s\S]*?)<\/div>/i,
  ];

  for (const selector of mainSelectors) {
    const match = cleanHtml.match(selector);
    if (match && match[1]) {
      mainContent = match[1];
      break;
    }
  }

  // If no main content found, use body
  if (!mainContent) {
    const bodyMatch = cleanHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    mainContent = bodyMatch ? bodyMatch[1] : cleanHtml;
  }

  // Clean the main content - remove HTML tags and normalize whitespace
  mainContent = mainContent
    .replace(/<nav\b[^<]*(?:(?!<\/nav>)<[^<]*)*<\/nav>/gi, '') // Remove nav
    .replace(/<header\b[^<]*(?:(?!<\/header>)<[^<]*)*<\/header>/gi, '') // Remove header
    .replace(/<footer\b[^<]*(?:(?!<\/footer>)<[^<]*)*<\/footer>/gi, '') // Remove footer
    .replace(/<aside\b[^<]*(?:(?!<\/aside>)<[^<]*)*<\/aside>/gi, '') // Remove aside
    .replace(/<[^>]+>/g, ' ') // Remove remaining tags
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();

  // Decode HTML entities
  mainContent = decodeHtmlEntities(mainContent);

  // Truncate to reasonable length (first ~2000 chars for context)
  if (mainContent.length > 2000) {
    mainContent = mainContent.substring(0, 2000) + '...';
  }

  return {
    title,
    description: description || ogDescription,
    mainContent,
  };
}

/**
 * Decode common HTML entities
 */
function decodeHtmlEntities(text: string): string {
  const entities: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
    '&nbsp;': ' ',
    '&mdash;': '—',
    '&ndash;': '–',
    '&hellip;': '…',
    '&copy;': '©',
    '&reg;': '®',
    '&trade;': '™',
  };

  let decoded = text;
  for (const [entity, char] of Object.entries(entities)) {
    decoded = decoded.replace(new RegExp(entity, 'gi'), char);
  }

  // Handle numeric entities
  decoded = decoded.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code, 10)));
  decoded = decoded.replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)));

  return decoded;
}

/**
 * Generate a summary prompt for the AI to create context from URL content
 */
export function buildUrlContextPrompt(extracted: ExtractedContent): string {
  return `Based on this webpage content, extract key information about the product/service/company:

URL: ${extracted.url}
Title: ${extracted.title}
Description: ${extracted.description}

Page Content:
${extracted.mainContent}

Please provide a structured summary with:
1. What is this product/service?
2. Who is the target audience?
3. Key features or benefits mentioned
4. Any constraints or limitations noted`;
}
