# Verb Venture Journey MVP — Implementation Plan

> **Approval:** The user approved building the initial free, anonymous, coaching-session MVP on 2026-08-18. This plan defines only that scope.

**Goal:** Deliver a working local web tool that guides one anonymous coaching client through seven verb-based axes and produces evidence-linked entrepreneurship hypotheses and a next validation action.

**In scope**

1. Seven axes: experience, strength, learning, problem-solving, motivation, energy cost, interest.
2. Per positive axis: choose 7 verbs, narrow to final 3, then add one action-object tag and short case note per final verb.
3. Energy-cost axis: choose 5 costly verbs and one constructive alternative for each.
4. Rule-based role/business-structure/item hypotheses with visible evidence.
5. Editable customer, problem, and 2-week validation-action slots.
6. Responsive Korean UI, back navigation, local browser-only state.

**Out of scope**

- accounts, database, analytics, payment, external LLM calls, Birkman inputs, market scoring, diagnosis/type labels, saving across refresh, deployment.

## Files

- Create: `package.json`
- Create: `index.html`
- Create: `src/engine.mjs`
- Create: `src/app.mjs`
- Create: `src/styles.css`
- Create: `tests/engine.test.mjs`
- Create: `README.md`

## TDD tasks

1. Write tests for selection limits and required transitions; run them RED; implement `createAnswer` and `canAdvance` in `src/engine.mjs`; run GREEN.
2. Write tests for evidence-linked role derivation; run RED; implement dictionary and `deriveProfile`; run GREEN.
3. Write tests for missing customer/problem handling and energy-cost mitigation; run RED; implement `buildItemHypotheses`; run GREEN.
4. Create accessible HTML shell and application controller around tested engine functions.
5. Add visual styling for the primary **Configure** surface: a guided questionnaire, not a marketing landing page.
6. Run Node tests, syntax checks, and browser-based functional checks at desktop and mobile width.

## Acceptance criteria

- A user can complete all seven axes without sign-in or network calls.
- Selection controls enforce the displayed limits.
- Results show role, business structure, and item hypotheses with source verbs.
- Results state that internal fit is not market proof and expose a next validation action.
- Energy-cost choices are framed as operating constraints and mitigations.
- No personality/clinical labels or market-success claims appear.
- Node tests pass; browser console has no errors; primary path works at desktop and 390px mobile.
