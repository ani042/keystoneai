# Keystone AI

A structured AI decision-making tool built around a strict "Plan → Pressure Test → Execute" workflow.

## Philosophy

This is NOT a chatbot. It's a decision-making collaborator that:
- Asks clarifying questions when inputs are incomplete
- Generates structured plans before any execution
- Critically challenges assumptions (pressure test)
- Requires explicit human approval before execution
- Executes tasks ONLY after plan approval

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
```

Add your OpenAI API key to `.env.local`

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Architecture

```
/lib
  /ai
    - plan.ts          # Plan generation logic
    - pressureTest.ts  # Critical evaluation logic
    - execute.ts       # Execution logic
    - prompts.ts       # System prompts for each mode
  /types
    - index.ts         # Core TypeScript types
  /store
    - workflow.ts      # Zustand state management

/app
  /api
    /plan             # POST /api/plan
    /pressure-test    # POST /api/pressure-test
    /execute          # POST /api/execute
  page.tsx            # Main workflow UI
```

## Workflow States

1. **INPUT** - User provides goal, audience, constraints
2. **CLARIFY** - System asks follow-up questions if needed
3. **PLAN** - Structured plan generation
4. **PRESSURE_TEST** - Critical evaluation of plan
5. **APPROVAL** - Human approval gate
6. **EXECUTE** - Output generation (only after approval)

## License

MIT

This repo is now connected with [Choji](https://choji.ai).
