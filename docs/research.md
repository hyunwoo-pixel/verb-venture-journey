# Research — Verb Venture Journey MVP

## Context

- User: Hyunwoo's entrepreneurship coaching sessions.
- MVP: free, anonymous, one-time, browser-local only.
- Input: verb choices, action-object tags, short evidence cases, energy-cost alternatives.
- Output: role and business-structure hypotheses plus entrepreneurship-item hypotheses and a 2-week validation action.
- Non-goals: accounts, persistence, payment, Birkman integration, market-demand scoring, personality labels, clinical claims.

## Source principles

- The existing seven prompt axes are experience, strength, learning, problem-solving, motivation, energy cost, and interest.
- Word Journey contributes progressive selection and alternative-choice interaction, not its words, copy, mapping, or visual identity.
- An item hypothesis is only an internal-fit hypothesis. Customer problem and willingness-to-pay evidence remain a later validation gate.

## Technical decision

Use a dependency-free static application:

- `index.html` for accessible semantic UI.
- `src/engine.mjs` for dictionary, session state, validation, and explainable derivations.
- `src/app.mjs` for browser rendering and events.
- Browser session state only; refresh starts a new session.
- Node's built-in test runner for pure engine tests.

This is intentionally deployable as a static artifact and has no user data server-side.

## Risks to check

- Seven axes can be tiring. Each stage must show progress and allow back navigation.
- Verb choices can describe an ideal self. Case notes must distinguish actual experience from aspiration.
- No role or item may be emitted without selected-verb evidence.
- Energy cost must be expressed as delegation, automation, scoping, or partnership conditions—not as a defect.
