/**
 * Plan Display Component
 * Shows the generated plan in a structured format
 */

'use client';

import { Plan } from '@/lib/types';

interface PlanDisplayProps {
  plan: Plan;
  onPressureTest: () => void;
  isLoading: boolean;
}

function ConfidenceMeter({ confidence }: { confidence: number }) {
  const percentage = Math.round(confidence * 100);
  let colorClass = 'confidence-high';
  if (confidence < 0.4) colorClass = 'confidence-low';
  else if (confidence < 0.7) colorClass = 'confidence-medium';

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="font-medium">Plan Confidence</span>
        <span className={`font-bold ${confidence < 0.4 ? 'text-red-600' : confidence < 0.7 ? 'text-yellow-600' : 'text-green-600'}`}>
          {percentage}%
        </span>
      </div>
      <div className="confidence-meter">
        <div
          className={`confidence-fill ${colorClass}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function RiskBadge({ likelihood, impact }: { likelihood: string; impact: string }) {
  const getRiskLevel = () => {
    if (impact === 'high' || likelihood === 'high') return 'high';
    if (impact === 'medium' || likelihood === 'medium') return 'medium';
    return 'low';
  };
  
  const level = getRiskLevel();
  const colors = {
    low: 'bg-green-100 text-green-700',
    medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-red-100 text-red-700',
  };

  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${colors[level]}`}>
      {likelihood} likelihood / {impact} impact
    </span>
  );
}

export default function PlanDisplay({ plan, onPressureTest, isLoading }: PlanDisplayProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Generated Plan</h2>
          <p className="text-gray-500 text-sm">Version {plan.version} • {new Date(plan.createdAt).toLocaleString()}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          plan.estimatedComplexity === 'high' ? 'bg-red-100 text-red-700' :
          plan.estimatedComplexity === 'medium' ? 'bg-yellow-100 text-yellow-700' :
          'bg-green-100 text-green-700'
        }`}>
          {plan.estimatedComplexity} complexity
        </span>
      </div>

      {/* Confidence */}
      <ConfidenceMeter confidence={plan.confidence} />

      {/* Objective */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">🎯 Objective</h3>
        <p className="text-blue-800">{plan.objective}</p>
      </div>

      {/* Strategy */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-3">📋 Strategy</h3>
        <div className="space-y-3">
          {plan.strategy.map((step) => (
            <div key={step.order} className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold text-sm">
                {step.order}
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">{step.action}</p>
                <p className="text-sm text-gray-500 mt-1">{step.rationale}</p>
                <span className={`inline-block mt-2 px-2 py-0.5 rounded text-xs ${
                  step.estimatedEffort === 'high' ? 'bg-orange-100 text-orange-700' :
                  step.estimatedEffort === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {step.estimatedEffort} effort
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Assumptions */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <h3 className="font-semibold text-amber-900 mb-2">⚠️ Assumptions</h3>
        <ul className="space-y-1">
          {plan.assumptions.map((assumption, i) => (
            <li key={i} className="text-amber-800 flex items-start gap-2">
              <span className="text-amber-500">•</span>
              {assumption}
            </li>
          ))}
        </ul>
      </div>

      {/* Unknowns */}
      {plan.unknowns.length > 0 && (
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <h3 className="font-semibold text-purple-900 mb-2">❓ Unknowns</h3>
          <ul className="space-y-1">
            {plan.unknowns.map((unknown, i) => (
              <li key={i} className="text-purple-800 flex items-start gap-2">
                <span className="text-purple-500">•</span>
                {unknown}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Constraints */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-2">🚧 Constraints</h3>
        <div className="flex flex-wrap gap-2">
          {plan.constraints.map((constraint, i) => (
            <span key={i} className="px-3 py-1 bg-gray-200 text-gray-700 rounded-full text-sm">
              {constraint}
            </span>
          ))}
        </div>
      </div>

      {/* Risks */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <h3 className="font-semibold text-red-900 mb-3">⚡ Risks</h3>
        <div className="space-y-3">
          {plan.risks.map((risk, i) => (
            <div key={i} className="bg-white rounded p-3 border border-red-100">
              <div className="flex items-start justify-between gap-2">
                <p className="text-gray-800">{risk.description}</p>
                <RiskBadge likelihood={risk.likelihood} impact={risk.impact} />
              </div>
              {risk.mitigation && (
                <p className="text-sm text-gray-600 mt-2">
                  <span className="font-medium">Mitigation:</span> {risk.mitigation}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Open Questions */}
      {plan.openQuestions.length > 0 && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <h3 className="font-semibold text-slate-900 mb-2">🤔 Open Questions</h3>
          <ul className="space-y-1">
            {plan.openQuestions.map((question, i) => (
              <li key={i} className="text-slate-700 flex items-start gap-2">
                <span className="text-slate-400">{i + 1}.</span>
                {question}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Button */}
      <button
        onClick={onPressureTest}
        disabled={isLoading}
        className="w-full py-3 px-6 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <span className="spinner" />
            Pressure Testing...
          </>
        ) : (
          <>
            🔍 Challenge This Plan
            <span>→</span>
          </>
        )}
      </button>
    </div>
  );
}
