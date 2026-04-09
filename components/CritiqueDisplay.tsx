/**
 * Critique Display Component
 * Shows the pressure test results
 */

'use client';

import { Critique, getVerdictDisplay } from '@/lib/types';

interface CritiqueDisplayProps {
  critique: Critique;
  originalConfidence: number;
  onApprove: () => void;
  onRevisePlan: () => void;
  isLoading: boolean;
}

function VerdictBadge({ verdict }: { verdict: Critique['verdict'] }) {
  const { label, icon } = getVerdictDisplay(verdict);
  const colors = {
    ready: 'bg-green-100 text-green-800 border-green-300',
    proceed_with_caution: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    revise: 'bg-red-100 text-red-800 border-red-300',
  };

  return (
    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 font-semibold ${colors[verdict]}`}>
      <span>{icon}</span>
      {label}
    </span>
  );
}

function ConfidenceComparison({ original, adjusted }: { original: number; adjusted: number }) {
  const change = adjusted - original;
  const changePercent = Math.round(change * 100);
  
  return (
    <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
      <div className="text-center">
        <p className="text-sm text-gray-500">Original</p>
        <p className="text-2xl font-bold text-gray-700">{Math.round(original * 100)}%</p>
      </div>
      <div className="text-2xl text-gray-400">→</div>
      <div className="text-center">
        <p className="text-sm text-gray-500">Adjusted</p>
        <p className={`text-2xl font-bold ${adjusted < 0.4 ? 'text-red-600' : adjusted < 0.7 ? 'text-yellow-600' : 'text-green-600'}`}>
          {Math.round(adjusted * 100)}%
        </p>
      </div>
      {change !== 0 && (
        <span className={`px-2 py-1 rounded text-sm font-medium ${change < 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {change > 0 ? '+' : ''}{changePercent}%
        </span>
      )}
    </div>
  );
}

function SeverityBadge({ severity }: { severity: string }) {
  const colors: Record<string, string> = {
    low: 'bg-green-100 text-green-700',
    medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-orange-100 text-orange-700',
    critical: 'bg-red-100 text-red-700',
  };
  
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium uppercase ${colors[severity] || colors.medium}`}>
      {severity}
    </span>
  );
}

export default function CritiqueDisplay({
  critique,
  originalConfidence,
  onApprove,
  onRevisePlan,
  isLoading,
}: CritiqueDisplayProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Pressure Test Results</h2>
          <p className="text-gray-500 text-sm mt-1">Critical evaluation of your plan</p>
        </div>
        <VerdictBadge verdict={critique.verdict} />
      </div>

      {/* Verdict Rationale */}
      <div className="bg-slate-100 border border-slate-300 rounded-lg p-4">
        <h3 className="font-semibold text-slate-900 mb-2">📊 Overall Assessment</h3>
        <p className="text-slate-700">{critique.verdictRationale}</p>
      </div>

      {/* Confidence Comparison */}
      <ConfidenceComparison original={originalConfidence} adjusted={critique.adjustedConfidence} />

      {/* Must Address (Critical) */}
      {critique.mustAddress.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="font-semibold text-red-900 mb-3 flex items-center gap-2">
            🚨 Must Address Before Execution
          </h3>
          <ul className="space-y-2">
            {critique.mustAddress.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-red-800">
                <span className="text-red-500 font-bold">!</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Weak Assumptions */}
      {critique.weakAssumptions.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <h3 className="font-semibold text-amber-900 mb-3">⚠️ Weak Assumptions</h3>
          <div className="space-y-4">
            {critique.weakAssumptions.map((wa, i) => (
              <div key={i} className="bg-white rounded p-3 border border-amber-100">
                <p className="font-medium text-gray-900">"{wa.assumption}"</p>
                <p className="text-amber-700 text-sm mt-1"><strong>Weakness:</strong> {wa.weakness}</p>
                <p className="text-amber-600 text-sm mt-1"><strong>To validate:</strong> {wa.suggestedValidation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Risks */}
      {critique.risks.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <h3 className="font-semibold text-orange-900 mb-3">⚡ Identified Risks</h3>
          <div className="space-y-3">
            {critique.risks.map((risk, i) => (
              <div key={i} className="bg-white rounded p-3 border border-orange-100">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-gray-900">{risk.risk}</p>
                  <SeverityBadge severity={risk.severity} />
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  <strong>Probability:</strong> {risk.probability} • <strong>Consequence:</strong> {risk.consequence}
                </p>
                {risk.mitigation && (
                  <p className="text-sm text-green-700 mt-2">
                    <strong>Mitigation:</strong> {risk.mitigation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Blind Spots */}
      {critique.blindSpots.length > 0 && (
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <h3 className="font-semibold text-purple-900 mb-2">👁️ Blind Spots</h3>
          <ul className="space-y-1">
            {critique.blindSpots.map((spot, i) => (
              <li key={i} className="text-purple-800 flex items-start gap-2">
                <span className="text-purple-500">•</span>
                {spot}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Alternative Strategies */}
      {critique.alternativeStrategies.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-3">💡 Alternative Strategies</h3>
          <div className="space-y-4">
            {critique.alternativeStrategies.map((alt, i) => (
              <div key={i} className="bg-white rounded p-3 border border-blue-100">
                <p className="font-medium text-gray-900">{alt.description}</p>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <p className="text-xs font-medium text-green-600 uppercase">Pros</p>
                    <ul className="text-sm text-gray-600">
                      {alt.pros.map((pro, j) => (
                        <li key={j}>+ {pro}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-red-600 uppercase">Cons</p>
                    <ul className="text-sm text-gray-600">
                      {alt.cons.map((con, j) => (
                        <li key={j}>- {con}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <p className="text-sm text-blue-600 mt-2">
                  <strong>Consider when:</strong> {alt.whenToConsider}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Should Consider */}
      {critique.shouldConsider.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-semibold text-yellow-900 mb-2">📝 Should Consider</h3>
          <ul className="space-y-1">
            {critique.shouldConsider.map((item, i) => (
              <li key={i} className="text-yellow-800 flex items-start gap-2">
                <span className="text-yellow-500">•</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Nice to Have */}
      {critique.niceToHave.length > 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold text-gray-700 mb-2">✨ Nice to Have</h3>
          <ul className="space-y-1">
            {critique.niceToHave.map((item, i) => (
              <li key={i} className="text-gray-600 flex items-start gap-2">
                <span className="text-gray-400">•</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          onClick={onRevisePlan}
          disabled={isLoading}
          className="flex-1 py-3 px-6 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 disabled:opacity-50 transition-colors"
        >
          ← Revise Plan
        </button>
        <button
          onClick={onApprove}
          disabled={isLoading || critique.verdict === 'revise'}
          className={`flex-1 py-3 px-6 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 ${
            critique.verdict === 'revise'
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : critique.verdict === 'proceed_with_caution'
              ? 'bg-yellow-500 text-white hover:bg-yellow-600'
              : 'bg-green-500 text-white hover:bg-green-600'
          }`}
        >
          {isLoading ? (
            <span className="spinner" />
          ) : critique.verdict === 'revise' ? (
            'Revision Required'
          ) : (
            <>
              ✓ Approve & Execute
              <span>→</span>
            </>
          )}
        </button>
      </div>

      {critique.verdict === 'revise' && (
        <p className="text-center text-red-600 text-sm">
          The plan needs revision before it can be approved. Address the critical issues above.
        </p>
      )}

      {critique.verdict === 'proceed_with_caution' && (
        <p className="text-center text-yellow-600 text-sm">
          By approving, you acknowledge the risks and uncertainties identified above.
        </p>
      )}
    </div>
  );
}
