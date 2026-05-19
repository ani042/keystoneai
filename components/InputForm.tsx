/**
 * Input Form Component
 * Captures goal, target audience, and constraints
 * Supports URL import to auto-populate context
 */

'use client';

import { useState } from 'react';
import { UserInput } from '@/lib/types';
import { validateUserInput } from '@/lib/validation/schemas';

interface InputFormProps {
  onSubmit: (input: UserInput) => void;
  isLoading: boolean;
  initialValues?: Partial<UserInput>;
}

interface UrlAnalysis {
  productDescription: string;
  suggestedGoal: string;
  suggestedAudience: string;
  suggestedConstraints: string[];
  additionalContext: string;
}

export default function InputForm({ onSubmit, isLoading, initialValues }: InputFormProps) {
  const [goal, setGoal] = useState(initialValues?.goal || '');
  const [targetAudience, setTargetAudience] = useState(initialValues?.targetAudience || '');
  const [constraints, setConstraints] = useState<string[]>(initialValues?.constraints || []);
  const [newConstraint, setNewConstraint] = useState('');
  const [additionalContext, setAdditionalContext] = useState(initialValues?.additionalContext || '');

  // Validation state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  // URL import state
  const [url, setUrl] = useState('');
  const [isFetchingUrl, setIsFetchingUrl] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [urlSuccess, setUrlSuccess] = useState(false);

  // Enhanced validation function
  const validateInput = (inputData: Partial<UserInput>) => {
    const errors: Record<string, string> = {};

    // Use Zod validation first
    const validation = validateUserInput(inputData);
    if (!validation.success) {
      validation.error.errors.forEach((error) => {
        const field = error.path[0] as string;
        errors[field] = error.message;
      });
    }

    // Additional meaningful content checks
    if (inputData.goal) {
      const goalWords = inputData.goal.trim().split(/\s+/).filter(word => word.length > 0);
      const hasOnlyRandomChars = /^[a-zA-Z]*$/.test(inputData.goal.replace(/\s/g, '')) &&
        goalWords.length <= 2 &&
        goalWords.every(word => word.length < 8 && !/^(the|and|for|with|from|that|this|have|will|can|should|would|could|need|want|get|make|take|give|help|find|work|use|build|create|develop|improve|increase|grow|launch|start|become|achieve)$/i.test(word));

      if (hasOnlyRandomChars) {
        errors.goal = 'Please provide a meaningful goal description with clear objectives and context.';
      }
    }

    if (inputData.targetAudience) {
      const audienceWords = inputData.targetAudience.trim().split(/\s+/).filter(word => word.length > 0);
      const hasOnlyRandomChars = /^[a-zA-Z]*$/.test(inputData.targetAudience.replace(/\s/g, '')) &&
        audienceWords.length <= 2 &&
        audienceWords.every(word => word.length < 8 && !/^(people|users|customers|clients|audience|market|group|demographic|age|young|old|business|companies|professionals|students|developers|managers|owners|buyers|sellers|men|women|adults|teens)$/i.test(word));

      if (hasOnlyRandomChars) {
        errors.targetAudience = 'Please provide a meaningful description of your target audience with specific demographics or characteristics.';
      }
    }

    return errors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);

    const inputData = {
      goal: goal.trim(),
      targetAudience: targetAudience.trim(),
      constraints: constraints.filter((c: string) => c.trim()),
      additionalContext: additionalContext.trim() || undefined,
    };

    const errors = validateInput(inputData);
    setValidationErrors(errors);

    // Only submit if there are no validation errors
    if (Object.keys(errors).length === 0) {
      onSubmit(inputData);
    }
  };

  // Handle field changes with validation
  const handleGoalChange = (value: string) => {
    setGoal(value);
    if (hasAttemptedSubmit) {
      const errors = validateInput({ goal: value.trim(), targetAudience: targetAudience.trim() });
      setValidationErrors(prev => ({ ...prev, goal: errors.goal || '' }));
    }
  };

  const handleTargetAudienceChange = (value: string) => {
    setTargetAudience(value);
    if (hasAttemptedSubmit) {
      const errors = validateInput({ goal: goal.trim(), targetAudience: value.trim() });
      setValidationErrors(prev => ({ ...prev, targetAudience: errors.targetAudience || '' }));
    }
  };

  const handleFetchUrl = async () => {
    if (!url.trim()) return;
    
    setIsFetchingUrl(true);
    setUrlError(null);
    setUrlSuccess(false);

    try {
      const response = await fetch('/api/fetch-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch URL');
      }

      if (data.analysis) {
        const analysis = data.analysis as UrlAnalysis;
        
        // Auto-populate fields with suggestions
        if (analysis.suggestedGoal && !goal) {
          setGoal(analysis.suggestedGoal);
        }
        if (analysis.suggestedAudience && !targetAudience) {
          setTargetAudience(analysis.suggestedAudience);
        }
        if (analysis.suggestedConstraints && analysis.suggestedConstraints.length > 0) {
          setConstraints(prev => [...new Set([...prev, ...analysis.suggestedConstraints])]);
        }
        
        // Build additional context
        const contextParts: string[] = [];
        if (analysis.productDescription) {
          contextParts.push(`Product/Service: ${analysis.productDescription}`);
        }
        if (analysis.additionalContext) {
          contextParts.push(analysis.additionalContext);
        }
        if (data.extracted?.title) {
          contextParts.push(`Source: ${data.extracted.title} (${url})`);
        }
        
        if (contextParts.length > 0) {
          setAdditionalContext(prev => {
            const newContext = contextParts.join('\n\n');
            return prev ? `${prev}\n\n${newContext}` : newContext;
          });
        }

        setUrlSuccess(true);
      }
    } catch (err) {
      setUrlError(err instanceof Error ? err.message : 'Failed to fetch URL');
    } finally {
      setIsFetchingUrl(false);
    }
  };

  const addConstraint = () => {
    if (newConstraint.trim()) {
      setConstraints([...constraints, newConstraint.trim()]);
      setNewConstraint('');
    }
  };

  const removeConstraint = (index: number) => {
    setConstraints(constraints.filter((_: string, i: number) => i !== index));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* URL Import Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
        <label className="block text-sm font-semibold text-blue-900 mb-2">
          🔗 Import from URL (optional)
        </label>
        <p className="text-sm text-blue-700 mb-3">
          Drop a link to your product, landing page, or any relevant webpage to auto-fill context.
        </p>
        <div className="flex gap-2">
          <input
            type="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setUrlError(null);
              setUrlSuccess(false);
            }}
            placeholder="https://your-product.com"
            className="flex-1 px-4 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            disabled={isFetchingUrl || isLoading}
          />
          <button
            type="button"
            onClick={handleFetchUrl}
            disabled={!url.trim() || isFetchingUrl || isLoading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {isFetchingUrl ? (
              <>
                <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                Fetching...
              </>
            ) : (
              <>
                📥 Import
              </>
            )}
          </button>
        </div>
        {urlError && (
          <p className="text-sm text-red-600 mt-2">❌ {urlError}</p>
        )}
        {urlSuccess && (
          <p className="text-sm text-green-600 mt-2">✅ Content imported! Review and edit the suggestions below.</p>
        )}
      </div>

      {/* Goal */}
      <div>
        <label htmlFor="goal" className="block text-sm font-semibold text-gray-700 mb-2">
          🎯 What do you want to achieve?
        </label>
        <p className="text-sm text-gray-500 mb-2">
          Be specific. Include measurable outcomes if possible.
        </p>
        <textarea
          id="goal"
          value={goal}
          onChange={(e) => handleGoalChange(e.target.value)}
          placeholder="Example: Launch a landing page that converts 5% of visitors into email subscribers within 30 days"
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent resize-none h-24 ${
            validationErrors.goal
              ? 'border-red-300 focus:ring-red-500 bg-red-50'
              : 'border-gray-300 focus:ring-blue-500'
          }`}
          required
          disabled={isLoading}
        />
        {validationErrors.goal && (
          <p className="text-sm text-red-600 mt-1 flex items-start gap-1">
            <span>⚠️</span>
            <span>{validationErrors.goal}</span>
          </p>
        )}
      </div>

      {/* Target Audience */}
      <div>
        <label htmlFor="audience" className="block text-sm font-semibold text-gray-700 mb-2">
          👥 Who is your target audience?
        </label>
        <p className="text-sm text-gray-500 mb-2">
          Be specific about demographics, behaviors, and pain points.
        </p>
        <textarea
          id="audience"
          value={targetAudience}
          onChange={(e) => handleTargetAudienceChange(e.target.value)}
          placeholder="Example: First-time founders aged 25-40 who are building B2B SaaS products and struggling with go-to-market strategy"
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent resize-none h-24 ${
            validationErrors.targetAudience
              ? 'border-red-300 focus:ring-red-500 bg-red-50'
              : 'border-gray-300 focus:ring-blue-500'
          }`}
          required
          disabled={isLoading}
        />
        {validationErrors.targetAudience && (
          <p className="text-sm text-red-600 mt-1 flex items-start gap-1">
            <span>⚠️</span>
            <span>{validationErrors.targetAudience}</span>
          </p>
        )}
      </div>

      {/* Constraints */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          🚧 Constraints (optional but recommended)
        </label>
        <p className="text-sm text-gray-500 mb-2">
          Budget limits, timeline, resources, technical requirements, brand guidelines, etc.
        </p>
        
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newConstraint}
            onChange={(e) => setNewConstraint(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addConstraint())}
            placeholder="Add a constraint..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={addConstraint}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            disabled={isLoading}
          >
            Add
          </button>
        </div>

        {constraints.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {constraints.map((constraint: string, index: number) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
              >
                {constraint}
                <button
                  type="button"
                  onClick={() => removeConstraint(index)}
                  className="text-blue-400 hover:text-blue-600"
                  disabled={isLoading}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Additional Context */}
      <div>
        <label htmlFor="context" className="block text-sm font-semibold text-gray-700 mb-2">
          📄 Additional Context (optional)
        </label>
        <p className="text-sm text-gray-500 mb-2">
          Any other information that might be relevant.
        </p>
        <textarea
          id="context"
          value={additionalContext}
          onChange={(e) => setAdditionalContext(e.target.value)}
          placeholder="Example: We've already tried Facebook ads with limited success. Our main competitor is X. We have a design system in place..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none h-28"
          disabled={isLoading}
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading || !goal.trim() || !targetAudience.trim() || (hasAttemptedSubmit && Object.keys(validationErrors).some(key => validationErrors[key]))}
        className="w-full py-3 px-6 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <span className="spinner" />
            Generating Plan...
          </>
        ) : (
          <>
            Generate Plan
            <span>→</span>
          </>
        )}
      </button>
    </form>
  );
}
