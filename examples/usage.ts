/**
 * Example Usage of Keystone AI
 * 
 * This file demonstrates how to use the AI modules programmatically.
 * Run with: npx ts-node examples/usage.ts (after setting up ts-node)
 */

import { generatePlan, revisePlan } from '../lib/ai/plan';
import { pressureTestPlan, shouldBlockExecution } from '../lib/ai/pressureTest';
import { executePlan, getOutputTypes } from '../lib/ai/execute';
import type { UserInput, Approval, OutputType } from '../lib/types';

async function runExample() {
  console.log('🎯 Keystone AI - Example Usage\n');
  console.log('=' .repeat(50));

  // Step 1: Define Input
  const userInput: UserInput = {
    goal: 'Launch a landing page that converts 5% of visitors into email subscribers within 30 days',
    targetAudience: 'First-time SaaS founders aged 25-40 who are struggling with go-to-market strategy',
    constraints: [
      'Budget: $500 maximum',
      'Timeline: 2 weeks',
      'Must work without paid advertising',
      'Single developer resource',
    ],
    additionalContext: 'We have an existing logo and brand colors. No existing email list.',
  };

  console.log('\n📝 INPUT');
  console.log('-'.repeat(30));
  console.log('Goal:', userInput.goal);
  console.log('Audience:', userInput.targetAudience);
  console.log('Constraints:', userInput.constraints?.join(', '));

  // Step 2: Generate Plan
  console.log('\n📋 GENERATING PLAN...');
  console.log('-'.repeat(30));
  
  const planResult = await generatePlan({ input: userInput });
  
  if (!planResult.success || !planResult.plan) {
    console.error('Failed to generate plan:', planResult.error);
    return;
  }

  const plan = planResult.plan;
  console.log('✓ Plan generated!');
  console.log('\nObjective:', plan.objective);
  console.log('Confidence:', (plan.confidence * 100).toFixed(0) + '%');
  console.log('Strategy Steps:', plan.strategy.length);
  console.log('Assumptions:', plan.assumptions.length);
  console.log('Risks:', plan.risks.length);

  // Step 3: Pressure Test
  console.log('\n🔍 PRESSURE TESTING...');
  console.log('-'.repeat(30));

  const critiqueResult = await pressureTestPlan({
    plan,
    originalInput: userInput,
  });

  if (!critiqueResult.success || !critiqueResult.critique) {
    console.error('Failed to pressure test:', critiqueResult.error);
    return;
  }

  const critique = critiqueResult.critique;
  console.log('✓ Pressure test complete!');
  console.log('\nVerdict:', critique.verdict.toUpperCase());
  console.log('Adjusted Confidence:', (critique.adjustedConfidence * 100).toFixed(0) + '%');
  console.log('Weak Assumptions:', critique.weakAssumptions.length);
  console.log('Must Address:', critique.mustAddress.length);
  console.log('Blind Spots:', critique.blindSpots.length);

  // Check if execution should be blocked
  const blockCheck = shouldBlockExecution(critique);
  if (blockCheck.blocked) {
    console.log('\n⚠️ EXECUTION BLOCKED');
    console.log('Reasons:', blockCheck.reasons.join('; '));
    return;
  }

  // Step 4: Approval (simulated)
  console.log('\n✅ APPROVING PLAN...');
  console.log('-'.repeat(30));

  const approval: Approval = {
    id: 'approval-001',
    planId: plan.id,
    critiqueId: critique.id,
    approvedAt: new Date().toISOString(),
    decision: critique.verdict === 'ready' ? 'approved' : 'approved_with_modifications',
    acknowledgedRisks: critique.risks.map(r => r.risk),
  };

  console.log('✓ Plan approved!');
  console.log('Decision:', approval.decision);

  // Step 5: Execute
  console.log('\n🚀 EXECUTING...');
  console.log('-'.repeat(30));

  const outputType: OutputType = 'landing_page_copy';
  console.log('Output Type:', outputType);

  const executeResult = await executePlan({
    plan,
    approval,
    outputType,
  });

  if (!executeResult.success || !executeResult.result) {
    console.error('Failed to execute:', executeResult.error || executeResult.blockedReason);
    return;
  }

  const result = executeResult.result;
  console.log('✓ Execution complete!');
  console.log('\nTitle:', result.content.title);
  console.log('Sections:', result.content.sections.length);
  console.log('Alignment:', (result.selfAssessment.alignmentWithPlan * 100).toFixed(0) + '%');
  console.log('Constraints Satisfied:', result.selfAssessment.constraintsSatisfied);

  // Print content
  console.log('\n📄 GENERATED CONTENT');
  console.log('='.repeat(50));
  for (const section of result.content.sections) {
    console.log(`\n### ${section.heading}`);
    console.log(section.content);
  }

  console.log('\n✨ Workflow Complete!');
}

// Run if executed directly
if (require.main === module) {
  runExample().catch(console.error);
}

export { runExample };
