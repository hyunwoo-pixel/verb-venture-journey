const verb = (id, label, functionTag) => ({ id, label, functionTag });

const sharedVerbs = [
  verb('analyze', '분석한다', 'analysis'),
  verb('design', '설계한다', 'design'),
  verb('explain', '설명한다', 'relationship'),
  verb('organize', '정리한다', 'analysis'),
  verb('teach', '가르친다', 'growth'),
  verb('research', '조사한다', 'explore'),
  verb('compare', '비교한다', 'analysis'),
  verb('synthesize', '통합한다', 'design'),
  verb('breakDown', '분해한다', 'analysis'),
  verb('test', '검증한다', 'improve'),
  verb('improve', '개선한다', 'improve'),
  verb('automate', '자동화한다', 'execution'),
  verb('support', '지원한다', 'relationship'),
  verb('build', '만든다', 'execution'),
  verb('connect', '연결한다', 'relationship'),
  verb('propose', '제안한다', 'influence'),
  verb('sell', '판매한다', 'influence'),
  verb('manage', '관리한다', 'execution'),
  verb('wait', '기다린다', 'explore'),
  verb('compete', '경쟁한다', 'influence'),
  verb('avoid', '회피한다', 'explore'),
  verb('delay', '미룬다', 'execution'),
  verb('control', '통제한다', 'execution'),
  verb('partner', '파트너와 역할을 나눈다', 'relationship'),
  verb('face', '직면한다', 'execution'),
  verb('ask', '요청한다', 'relationship'),
  verb('route', '우회한다', 'design'),
  verb('start', '시작한다', 'execution'),
  verb('split', '쪼갠다', 'design'),
  verb('agree', '합의한다', 'relationship'),
  verb('observe', '관찰한다', 'explore'),
  verb('setCriteria', '기준을 세운다', 'design'),
];

const byId = Object.fromEntries(sharedVerbs.map((item) => [item.id, item]));
const makeQuestion = (id, title, prompt, pool, phase = 'positive') => ({
  id,
  title,
  prompt,
  phase,
  initialLimit: phase === 'energy' ? 5 : 7,
  finalLimit: phase === 'energy' ? 5 : 3,
  verbs: pool.map((id) => byId[id]),
});

export const QUESTIONS = [
  makeQuestion('experience', '경험', '실제로 반복해 온 업무 행동을 7개 고르세요.', ['analyze', 'design', 'explain', 'organize', 'teach', 'build', 'connect', 'propose', 'manage', 'research', 'improve', 'automate']),
  makeQuestion('strength', '강점', '다른 사람이 도움을 받았던 행동을 7개 고르세요.', ['analyze', 'organize', 'teach', 'explain', 'support', 'connect', 'design', 'research', 'compare', 'improve', 'propose', 'build']),
  makeQuestion('learning', '학습·성장', '새로운 것을 내 것으로 만드는 행동을 7개 고르세요.', ['research', 'compare', 'synthesize', 'test', 'improve', 'observe', 'build', 'teach', 'design', 'split', 'ask', 'start']),
  makeQuestion('problemSolving', '문제 해결', '예상 밖의 문제 앞에서 취하는 행동을 7개 고르세요.', ['analyze', 'breakDown', 'test', 'face', 'ask', 'route', 'agree', 'design', 'improve', 'observe', 'setCriteria', 'connect']),
  makeQuestion('motivation', '동기 에너지', '보상과 별개로 오래 하고 싶은 행동을 7개 고르세요.', ['teach', 'support', 'improve', 'design', 'build', 'connect', 'research', 'automate', 'propose', 'explain', 'organize', 'start']),
  makeQuestion('energyCost', '에너지 비용', '반복되면 특히 부담스럽거나 소진되는 행동을 5개 고르세요.', ['sell', 'manage', 'wait', 'compete', 'avoid', 'delay', 'control', 'propose', 'build', 'face', 'ask', 'organize'], 'energy'),
  makeQuestion('interest', '흥미·관심', '지금 더 탐색하고 싶은 행동을 7개 고르세요.', ['automate', 'design', 'improve', 'research', 'build', 'teach', 'connect', 'propose', 'analyze', 'test', 'support', 'start']),
];

export const OBJECT_TAGS = ['사람의 성장', '정보·지식', '제품·서비스', '업무 프로세스', '고객·시장', '관계·커뮤니티'];

export const AVOIDANCE_ALTERNATIVES = {
  sell: ['partner', 'propose', 'explain', 'setCriteria'],
  manage: ['automate', 'partner', 'setCriteria', 'split'],
  wait: ['test', 'start', 'setCriteria', 'route'],
  compete: ['collaborate', 'design', 'focus', 'setCriteria'],
  avoid: ['face', 'breakDown', 'ask', 'route'],
  delay: ['start', 'split', 'ask', 'remove'],
  control: ['partner', 'agree', 'observe', 'setCriteria'],
};

const alternativeLabels = {
  collaborate: '협력한다', focus: '집중한다', remove: '제거한다',
};

export function labelFor(id) {
  return byId[id]?.label ?? alternativeLabels[id] ?? id;
}

export function createAnswer(questionId) {
  return { questionId, initial: [], final: [], objects: {}, cases: {}, alternatives: {} };
}

export function canAdvance(question, answer, phase) {
  if (question.phase === 'energy') return answer.final.length === question.finalLimit;
  return phase === 'initial'
    ? answer.initial.length === question.initialLimit
    : answer.final.length === question.finalLimit;
}

const hasAll = (values, required) => required.every((value) => values.includes(value));

export function deriveProfile(answers) {
  const evidence = Object.values(answers).flatMap((answer) => answer?.final ?? []);
  const roles = [];
  if (hasAll(evidence, ['analyze', 'design', 'explain'])) {
    roles.push({
      id: 'diagnostic-designer',
      title: '진단·설계자',
      description: '복잡한 문제를 분석하고 구조화해 다른 사람이 이해·실행할 수 있게 돕는 역할 가설입니다.',
      evidence: ['analyze', 'design', 'explain'],
      structures: ['진단형 컨설팅', '교육 설계', '리서치 기반 콘텐츠'],
    });
  }
  if (hasAll(evidence, ['build', 'test', 'improve'])) {
    roles.push({
      id: 'product-builder',
      title: '실험형 제품 빌더',
      description: '만들고 검증하고 개선하는 반복을 통해 제품·서비스를 다듬는 역할 가설입니다.',
      evidence: ['build', 'test', 'improve'],
      structures: ['제품화 서비스', '자동화 구축', 'MVP 실험'],
    });
  }
  if (hasAll(evidence, ['teach', 'support', 'connect'])) {
    roles.push({
      id: 'growth-connector',
      title: '성장 지원 연결자',
      description: '사람의 성장과 관계 연결을 통해 가치를 만드는 역할 가설입니다.',
      evidence: ['teach', 'support', 'connect'],
      structures: ['코칭·교육', '커뮤니티', '매칭 프로그램'],
    });
  }
  if (!roles.length) {
    roles.push({
      id: 'explorer',
      title: '탐색 중인 실행자',
      description: '현재 선택에서 하나의 역할 조합이 충분히 반복되지 않아, 실제 사례를 더 모아 탐색해야 한다는 결과입니다.',
      evidence: [...new Set(evidence)].slice(0, 3),
      structures: ['고객 인터뷰', '작은 파일럿'],
    });
  }

  const energy = answers.energyCost ?? { final: [], alternatives: {} };
  const operatingConstraints = energy.final.map((cost) => ({
    cost,
    costLabel: labelFor(cost),
    alternative: energy.alternatives?.[cost] ?? null,
    mitigation: energy.alternatives?.[cost] === 'partner'
      ? '이 업무는 파트너와 역할을 나누거나, 현우님이 직접 수행하는 비중을 낮추는 구조를 검토합니다.'
      : '이 업무가 핵심 반복 업무가 되는지 확인하고 자동화·표준화·범위 축소 중 한 가지 보완책을 검토합니다.',
  }));

  return { roles, operatingConstraints, evidence: [...new Set(evidence)] };
}

export function buildItemHypotheses(profile, context) {
  if (!context.customer?.trim() || !context.problem?.trim()) {
    return [{
      status: 'needs-customer-discovery',
      title: '고객 발견이 먼저 필요합니다',
      description: '선택 동사로 역할 가설은 만들 수 있지만, 고객과 반복 문제 없이 아이템을 발명하면 근거가 약해집니다.',
      nextAction: '2주 안에 후보 고객 5명에게 현재 문제·기존 대안·지불 의사를 묻는 인터뷰를 진행하세요.',
      evidence: profile.roles.flatMap((role) => role.evidence),
    }];
  }
  return profile.roles.slice(0, 3).map((role) => ({
    status: 'hypothesis',
    title: `${context.customer} 대상 ${role.title}형 제안`,
    description: `고객(${context.customer})이 겪는 문제 “${context.problem}”에 대해 ${role.evidence.map(labelFor).join('·')} 방식으로 돕는 서비스/프로그램 가설입니다.`,
    nextAction: `2주 안에 ${context.customer} 5명에게 문제를 확인하고, 1회 파일럿 또는 유료 진단 제안을 테스트하세요.`,
    evidence: role.evidence,
    operatingConstraints: profile.operatingConstraints,
  }));
}

export function buildCoachingSummary(profile, hypotheses) {
  const roleNames = profile.roles.map((role) => role.title).join('·');
  const hypothesisNames = hypotheses.map((item) => item.title).join(' / ');
  return {
    internalFit: `현재 선택과 사례를 바탕으로 보면 ${roleNames} 역할 가설을 우선 검토할 수 있습니다. 결과 후보: ${hypothesisNames}.`,
    marketBoundary: '이 결과는 창업자-아이템의 내적 적합 가설이며 시장 검증이나 고객의 지불 의사를 보장하지 않습니다. 다음 단계에서 실제 고객 인터뷰와 작은 제안으로 시장 검증을 진행하세요.',
  };
}
