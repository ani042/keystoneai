/**
 * Execution Panel Component
 * Shows the output type selector and execution results
 */

'use client';

import { useState } from 'react';
import type { ExecutionResult, OutputType, Plan } from '@/lib/types';
import { getOutputTypes } from '@/lib/ai/execute';

interface ExecutionPanelProps {
  plan: Plan;
  onExecute: (outputType: OutputType, customInstructions?: string) => void;
  result: ExecutionResult | null;
  isLoading: boolean;
}

const OUTPUT_TYPES = [
  {
    type: 'landing_page_copy' as OutputType,
    label: 'Landing Page Copy',
    description: 'Headlines, subheadlines, CTAs, and body copy for a landing page',
    icon: '📄',
  },
  {
    type: 'email_campaign' as OutputType,
    label: 'Email Campaign',
    description: 'A series of emails with subject lines and body content',
    icon: '📧',
  },
  {
    type: 'marketing_strategy' as OutputType,
    label: 'Marketing Strategy',
    description: 'Detailed marketing plan with channels, tactics, and timelines',
    icon: '📊',
  },
  {
    type: 'product_spec' as OutputType,
    label: 'Product Specification',
    description: 'Feature requirements, user stories, and acceptance criteria',
    icon: '📋',
  },
  {
    type: 'content_outline' as OutputType,
    label: 'Content Outline',
    description: 'Structured outline for articles, guides, or documentation',
    icon: '📝',
  },
  {
    type: 'custom' as OutputType,
    label: 'Custom Output',
    description: 'Specify your own output format',
    icon: '✨',
  },
];

export default function ExecutionPanel({
  plan,
  onExecute,
  result,
  isLoading,
}: ExecutionPanelProps) {
  const [selectedType, setSelectedType] = useState<OutputType | null>(null);
  const [customInstructions, setCustomInstructions] = useState('');

  const handleExecute = () => {
    if (!selectedType) return;
    onExecute(selectedType, customInstructions || undefined);
  };

  if (result) {
    return <ExecutionResultDisplay result={result} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Execute Plan</h2>
        <p className="text-gray-500 mt-1">
          Select the type of output you want to generate from the approved plan.
        </p>
      </div>

      {/* Output Type Selection */}
      <div className="grid grid-cols-2 gap-4">
        {OUTPUT_TYPES.map((output) => (
          <button
            key={output.type}
            onClick={() => setSelectedType(output.type)}
            className={`p-4 rounded-lg border-2 text-left transition-all ${
              selectedType === output.type
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl">{output.icon}</span>
              <div>
                <p className="font-semibold text-gray-900">{output.label}</p>
                <p className="text-sm text-gray-500 mt-1">{output.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Custom Instructions */}
      {selectedType && (
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Additional Instructions (optional)
          </label>
          <textarea
            value={customInstructions}
            onChange={(e) => setCustomInstructions(e.target.value)}
            placeholder="Any specific requirements for this output..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none h-24"
          />
        </div>
      )}

      {/* Plan Summary */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-semibold text-gray-700 mb-2">Plan Being Executed</h3>
        <p className="text-gray-600">{plan.objective}</p>
        <p className="text-sm text-gray-500 mt-2">
          {plan.strategy.length} strategy steps • {plan.constraints.length} constraints
        </p>
      </div>

      {/* Execute Button */}
      <button
        onClick={handleExecute}
        disabled={!selectedType || isLoading}
        className="w-full py-3 px-6 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <span className="spinner" />
            Executing...
          </>
        ) : (
          <>
            🚀 Execute Plan
          </>
        )}
      </button>
    </div>
  );
}

function ExecutionResultDisplay({ result }: { result: ExecutionResult }) {
  const alignmentPercent = Math.round(result.selfAssessment.alignmentWithPlan * 100);
  
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">🎉 Execution Complete</h2>
          <p className="text-gray-500 text-sm mt-1">
            Generated {result.content.type.replace(/_/g, ' ')} • {new Date(result.executedAt).toLocaleString()}
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          alignmentPercent >= 80 ? 'bg-green-100 text-green-700' :
          alignmentPercent >= 60 ? 'bg-yellow-100 text-yellow-700' :
          'bg-red-100 text-red-700'
        }`}>
          {alignmentPercent}% aligned
        </span>
      </div>

      {/* Content Title */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-xl font-bold text-blue-900">{result.content.title}</h3>
      </div>

      {/* Content Sections */}
      <div className="space-y-4">
        {result.content.sections.map((section, i) => (
          <div key={i} className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-2">{section.heading}</h4>
            <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
              {section.content}
            </div>
            {section.notes && (
              <p className="text-xs text-gray-400 mt-3 italic">Note: {section.notes}</p>
            )}
          </div>
        ))}
      </div>

      {/* Self Assessment */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-3">📊 Self Assessment</h3>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center p-3 bg-white rounded">
            <p className="text-sm text-gray-500">Plan Alignment</p>
            <p className={`text-2xl font-bold ${alignmentPercent >= 80 ? 'text-green-600' : alignmentPercent >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
              {alignmentPercent}%
            </p>
          </div>
          <div className="text-center p-3 bg-white rounded">
            <p className="text-sm text-gray-500">Constraints</p>
            <p className={`text-2xl font-bold ${result.selfAssessment.constraintsSatisfied ? 'text-green-600' : 'text-red-600'}`}>
              {result.selfAssessment.constraintsSatisfied ? '✓ Satisfied' : '✗ Issues'}
            </p>
          </div>
        </div>

        {result.selfAssessment.potentialIssues.length > 0 && (
          <div className="mt-3">
            <p className="text-sm font-medium text-orange-700">Potential Issues:</p>
            <ul className="text-sm text-orange-600 mt-1">
              {result.selfAssessment.potentialIssues.map((issue, i) => (
                <li key={i}>• {issue}</li>
              ))}
            </ul>
          </div>
        )}

        {result.selfAssessment.suggestedImprovements.length > 0 && (
          <div className="mt-3">
            <p className="text-sm font-medium text-blue-700">Suggested Improvements:</p>
            <ul className="text-sm text-blue-600 mt-1">
              {result.selfAssessment.suggestedImprovements.map((imp, i) => (
                <li key={i}>• {imp}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Constraints Honored */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="font-semibold text-green-900 mb-2">✓ Constraints Honored</h3>
        <div className="flex flex-wrap gap-2">
          {result.constraintsHonored.map((constraint, i) => (
            <span key={i} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
              {constraint}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
