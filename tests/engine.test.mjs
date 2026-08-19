import test from 'node:test';
import assert from 'node:assert/strict';
import {
  QUESTIONS,
  createAnswer,
  canAdvance,
  deriveProfile,
  buildItemHypotheses,
  buildCoachingSummary,
} from '../src/engine.mjs';

test('positive axis requires seven initial choices and three final choices', () => {
  const question = QUESTIONS.find((item) => item.id === 'experience');
  const answer = createAnswer(question.id);

  answer.initial = question.verbs.slice(0, 6).map((verb) => verb.id);
  assert.equal(canAdvance(question, answer, 'initial'), false);

  answer.initial.push(question.verbs[6].id);
  assert.equal(canAdvance(question, answer, 'initial'), true);

  answer.final = answer.initial.slice(0, 2);
  assert.equal(canAdvance(question, answer, 'final'), false);

  answer.final.push(answer.initial[2]);
  assert.equal(canAdvance(question, answer, 'final'), true);
});

test('profile derives a role with visible selected-verb evidence', () => {
  const answers = {
    experience: { final: ['analyze', 'design', 'explain'] },
    strength: { final: ['analyze', 'organize', 'teach'] },
    learning: { final: ['research', 'compare', 'synthesize'] },
    problemSolving: { final: ['analyze', 'breakDown', 'test'] },
    motivation: { final: ['teach', 'support', 'improve'] },
    interest: { final: ['automate', 'design', 'improve'] },
    energyCost: { final: ['sell'], alternatives: { sell: 'partner' } },
  };

  const profile = deriveProfile(answers);
  assert.ok(profile.roles.some((role) => role.id === 'diagnostic-designer'));
  const role = profile.roles.find((item) => item.id === 'diagnostic-designer');
  assert.deepEqual(role.evidence, ['analyze', 'design', 'explain']);
  assert.match(profile.operatingConstraints[0].mitigation, /파트너|역할/);
});

test('item hypotheses ask for customer discovery when customer or problem is absent', () => {
  const profile = deriveProfile({
    experience: { final: ['analyze', 'design', 'explain'] },
    strength: { final: ['analyze', 'organize', 'teach'] },
    learning: { final: ['research', 'compare', 'synthesize'] },
    problemSolving: { final: ['analyze', 'breakDown', 'test'] },
    motivation: { final: ['teach', 'support', 'improve'] },
    interest: { final: ['automate', 'design', 'improve'] },
    energyCost: { final: [], alternatives: {} },
  });

  const hypotheses = buildItemHypotheses(profile, { customer: '', problem: '' });
  assert.equal(hypotheses[0].status, 'needs-customer-discovery');
  assert.match(hypotheses[0].nextAction, /인터뷰/);
});

test('customer-specific item title avoids attaching Korean particles to customer names', () => {
  const profile = { roles: [{ title: '진단·설계자', evidence: ['analyze', 'design', 'explain'] }], operatingConstraints: [] };
  const [hypothesis] = buildItemHypotheses(profile, { customer: '1인 교육 사업자', problem: '프로그램 설계를 반복한다' });
  assert.equal(hypothesis.title, '1인 교육 사업자 대상 진단·설계자형 제안');
  assert.match(hypothesis.description, /고객\(1인 교육 사업자\)이/);
  assert.match(hypothesis.description, /문제 “프로그램 설계를 반복한다”에 대해/);
});

test('coaching summary separates internal fit from market validation', () => {
  const summary = buildCoachingSummary({
    roles: [{ title: '진단·설계자', evidence: ['analyze', 'design', 'explain'] }],
    operatingConstraints: [],
  }, [{ status: 'hypothesis', title: '교육자용 진단·설계자형 제안' }]);

  assert.match(summary.internalFit, /진단·설계자/);
  assert.match(summary.marketBoundary, /시장 검증/);
  assert.match(summary.marketBoundary, /보장하지/);
});
