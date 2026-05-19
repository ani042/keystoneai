/**
 * Stage Indicator Component
 * Shows the current stage in the workflow
 */

'use client';

import { WorkflowStage } from '@/lib/types';

interface StageIndicatorProps {
  stages: WorkflowStage[];
  currentStage: WorkflowStage;
}

const STAGE_LABELS: Record<WorkflowStage, string> = {
  INPUT: 'Input',
  CLARIFY: 'Clarify',
  PLAN: 'Plan',
  PRESSURE_TEST: 'Pressure Test',
  APPROVAL: 'Approve',
  EXECUTE: 'Execute',
  COMPLETE: 'Complete',
};

const STAGE_ICONS: Record<WorkflowStage, string> = {
  INPUT: '📝',
  CLARIFY: '❓',
  PLAN: '📋',
  PRESSURE_TEST: '🔍',
  APPROVAL: '✅',
  EXECUTE: '🚀',
  COMPLETE: '🎉',
};

export default function StageIndicator({ stages, currentStage }: StageIndicatorProps) {
  const currentIndex = stages.indexOf(currentStage);
  
  // Filter out CLARIFY if not needed (it's conditional)
  const displayStages = stages.filter(s => s !== 'CLARIFY' || currentStage === 'CLARIFY');

  return (
    <div className="w-full py-6 stage-transition">
      <div className="flex items-center justify-between max-w-4xl mx-auto px-4">
        {displayStages.map((stage, index) => {
          const stageIndex = stages.indexOf(stage);
          const isActive = stage === currentStage;
          const isComplete = stageIndex < currentIndex;
          const isFuture = stageIndex > currentIndex;

          return (
            <div key={stage} className="flex items-center flex-1 last:flex-none">
              {/* Stage circle */}
              <div className="flex flex-col items-center">
                <div
                  className={`
                    w-12 h-12 rounded-full flex items-center justify-center text-lg
                    transition-all duration-300
                    ${isActive ? 'bg-blue-500 text-white shadow-lg stage-active' : ''}
                    ${isComplete ? 'bg-green-500 text-white' : ''}
                    ${isFuture ? 'bg-gray-200 text-gray-400' : ''}
                  `}
                >
                  {isComplete ? '✓' : STAGE_ICONS[stage]}
                </div>
                <span
                  className={`
                    mt-2 text-sm font-medium
                    ${isActive ? 'text-blue-600' : ''}
                    ${isComplete ? 'text-green-600' : ''}
                    ${isFuture ? 'text-gray-400' : ''}
                  `}
                >
                  {STAGE_LABELS[stage]}
                </span>
              </div>

              {/* Connector line */}
              {index < displayStages.length - 1 && (
                <div
                  className={`
                    flex-1 h-1 mx-2 rounded
                    ${stageIndex < currentIndex ? 'bg-green-500' : 'bg-gray-200'}
                  `}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
