import {
  QUESTIONS,
  OBJECT_TAGS,
  AVOIDANCE_ALTERNATIVES,
  labelFor,
  createAnswer,
  canAdvance,
  deriveProfile,
  buildItemHypotheses,
  buildCoachingSummary,
} from './engine.mjs';

const app = document.querySelector('#app');
const state = {
  started: false,
  questionIndex: 0,
  mode: 'initial',
  answers: Object.fromEntries(QUESTIONS.map((question) => [question.id, createAnswer(question.id)])),
  context: { customer: '', problem: '' },
};

const escapeHtml = (value = '') => String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]);
const question = () => QUESTIONS[state.questionIndex];
const answer = () => state.answers[question().id];
const selected = (ids, id) => ids.includes(id) ? ' selected' : '';

function shell(content, progress = 0) {
  return `<div class="shell">
    <header class="topbar">
      <div><p class="eyebrow">무료 · 익명 · 코칭 세션용</p><h1>창업 행동 여정</h1></div>
      <p class="session-note">입력은 이 브라우저 안에서만 처리됩니다.<br>새로고침하면 새 세션이 시작됩니다.</p>
    </header>
    <div class="progress" aria-label="진행 상태">${Array.from({ length: 7 }, (_, index) => `<span class="${index < progress ? 'active' : ''}"></span>`).join('')}</div>
    ${content}
  </div>`;
}

function renderIntro() {
  app.innerHTML = shell(`<section class="card narrow">
    <p class="step">창업 아이템을 정답처럼 추천하지 않습니다</p>
    <h2>내가 오래 할 수 있는 방식에서<br>검증할 사업 가설을 찾습니다.</h2>
    <p class="lead">7개의 행동 장면에서 동사를 고르고, 실제 사례와 불편한 업무 조건을 함께 적습니다. 결과는 창업자 역할과 사업 구조를 검토하기 위한 초안이며, 고객의 지불 의사나 시장성을 보장하지 않습니다.</p>
    <div class="notice"><strong>약 15~20분</strong>이 걸립니다. 개인 성찰과 코칭 대화에 쓰는 도구이며, 성격·적성·정신건강을 진단하지 않습니다.</div>
    <div class="actions right"><button class="button" data-action="start">여정 시작하기</button></div>
  </section>`);
}

function renderSelection() {
  const current = question();
  const currentAnswer = answer();
  const isEnergy = current.phase === 'energy';
  const ids = isEnergy ? currentAnswer.final : currentAnswer[state.mode];
  const limit = isEnergy ? current.finalLimit : state.mode === 'initial' ? current.initialLimit : current.finalLimit;
  const pool = state.mode === 'final' && !isEnergy ? current.verbs.filter((verb) => currentAnswer.initial.includes(verb.id)) : current.verbs;
  const instruction = isEnergy
    ? '반복되면 특히 부담스럽거나 소진되는 행동을 고르세요. 이것은 결함이 아니라, 사업 구조에서 줄이거나 보완할 업무 조건입니다.'
    : state.mode === 'initial'
      ? current.prompt
      : '처음 고른 행동 중 지금의 나를 가장 잘 설명하는 3개만 남겨주세요.';
  const canContinue = canAdvance(current, currentAnswer, isEnergy ? 'final' : state.mode);
  app.innerHTML = shell(`<section class="card">
    <p class="step">${state.questionIndex + 1} / 7 · ${current.title}${state.mode === 'final' && !isEnergy ? ' · 좁혀보기' : ''}</p>
    <h2>${state.mode === 'final' && !isEnergy ? '지금 가장 중요한 행동을 남겨주세요' : current.title === '에너지 비용' ? '부담은 사업 설계의 단서입니다' : current.title + '을(를) 돌아볼 시간입니다'}</h2>
    <p class="lead">${instruction}</p>
    <div class="counter">선택 ${ids.length} / ${limit}</div>
    <div class="verb-grid">${pool.map((verb) => `<button class="verb${isEnergy ? ' cost' : ''}${selected(ids, verb.id)}" data-verb="${verb.id}" aria-pressed="${ids.includes(verb.id)}">${verb.label}</button>`).join('')}</div>
    <div class="actions">
      <button class="button secondary" data-action="back" ${state.questionIndex === 0 && state.mode === 'initial' ? 'disabled' : ''}>이전</button>
      <button class="button" data-action="next" ${canContinue ? '' : 'disabled'}>${isEnergy ? '대안 행동 고르기' : state.mode === 'initial' ? '3개로 좁히기' : '사례와 대상 적기'}</button>
    </div>
  </section>`, state.questionIndex);
}

function renderEvidence() {
  const current = question();
  const currentAnswer = answer();
  app.innerHTML = shell(`<section class="card">
    <p class="step">${state.questionIndex + 1} / 7 · ${current.title} · 사례 연결</p>
    <h2>선택을 실제 장면에 연결해 주세요.</h2>
    <p class="lead">동사만으로는 창업 아이템을 알 수 없습니다. 이 행동을 주로 어디에 쓰고 싶은지, 실제로 했던 장면이 무엇인지 짧게 남겨주세요.</p>
    <div class="evidence-list">${currentAnswer.final.map((verbId) => `<article class="evidence-item">
      <h3>${labelFor(verbId)}</h3>
      <label for="object-${verbId}">주로 무엇에 이 행동을 하고 싶은가?</label>
      <select id="object-${verbId}" data-object="${verbId}"><option value="">선택해 주세요</option>${OBJECT_TAGS.map((tag) => `<option ${currentAnswer.objects[verbId] === tag ? 'selected' : ''}>${tag}</option>`).join('')}</select>
      <label for="case-${verbId}">실제 사례 또는 최근 장면 <span aria-hidden="true">*</span></label>
      <textarea id="case-${verbId}" data-case="${verbId}" placeholder="예: 고객 상담 내용을 유형별로 정리해 다음 프로그램의 커리큘럼을 다시 설계했다.">${escapeHtml(currentAnswer.cases[verbId] ?? '')}</textarea>
    </article>`).join('')}</div>
    <div class="actions"><button class="button secondary" data-action="back">이전</button><button class="button" data-action="next">다음 질문으로</button></div>
  </section>`, state.questionIndex + 1);
}

function renderAlternatives() {
  const currentAnswer = answer();
  app.innerHTML = shell(`<section class="card">
    <p class="step">6 / 7 · 에너지 비용 · 대안 행동</p>
    <h2>부담을 없애기보다,<br>더 나은 운영 방식을 고릅니다.</h2>
    <p class="lead">각 행동이 힘든 순간, 지금의 나에게 더 필요한 대응을 하나씩 고르세요. 결과에는 ‘약점’이 아니라 역할 분장·자동화·범위 조정 조건으로 반영됩니다.</p>
    ${currentAnswer.final.map((cost) => `<div class="alternative"><div class="cost-label">${labelFor(cost)}</div><select data-alternative="${cost}"><option value="">대안 행동 선택</option>${(AVOIDANCE_ALTERNATIVES[cost] ?? []).map((id) => `<option value="${id}" ${currentAnswer.alternatives[cost] === id ? 'selected' : ''}>${labelFor(id)}</option>`).join('')}</select></div>`).join('')}
    <div class="actions"><button class="button secondary" data-action="back">이전</button><button class="button" data-action="next" ${currentAnswer.final.every((id) => currentAnswer.alternatives[id]) ? '' : 'disabled'}>다음 질문으로</button></div>
  </section>`, 6);
}

function renderContext() {
  app.innerHTML = shell(`<section class="card">
    <p class="step">마지막 · 아이템 가설의 재료</p>
    <h2>누구의 어떤 문제를<br>먼저 살펴볼까요?</h2>
    <p class="lead">여기를 비워도 결과는 볼 수 있습니다. 다만 고객과 반복 문제가 없으면, 도구는 아이템을 지어내지 않고 고객 발견 인터뷰를 먼저 제안합니다.</p>
    <div class="context-grid">
      <div><label for="customer">먼저 탐색할 고객</label><input id="customer" value="${escapeHtml(state.context.customer)}" placeholder="예: 1인 교육 사업자" /></div>
      <div><label for="problem">그 고객의 반복 문제</label><input id="problem" value="${escapeHtml(state.context.problem)}" placeholder="예: 상담 이후 프로그램 설계가 매번 처음부터 시작된다" /></div>
    </div>
    <div class="actions"><button class="button secondary" data-action="back">이전</button><button class="button" data-action="results">내 결과 검토하기</button></div>
  </section>`, 7);
}

function renderResults() {
  const profile = deriveProfile(state.answers);
  const hypotheses = buildItemHypotheses(profile, state.context);
  const summary = buildCoachingSummary(profile, hypotheses);
  app.innerHTML = shell(`<section class="card">
    <p class="step">완료 · 코칭 대화용 초안</p>
    <h2>이 결과를 정답이 아니라<br>다음 질문의 출발점으로 씁니다.</h2>
    <section class="result-section"><h3>현재의 역할 가설</h3>${profile.roles.map((role) => `<article class="result-card"><h4>${role.title}</h4><p>${role.description}</p><div class="chips">${role.evidence.map((id) => `<span class="chip">${labelFor(id)}</span>`).join('')}</div><p class="helper">가능한 사업 구조: ${role.structures.join(' · ')}</p></article>`).join('')}</section>
    <section class="result-section"><h3>운영에서 보완할 조건</h3>${profile.operatingConstraints.length ? profile.operatingConstraints.map((item) => `<article class="result-card"><h4>${item.costLabel}${item.alternative ? ` → ${labelFor(item.alternative)}` : ''}</h4><p>${item.mitigation}</p></article>`).join('') : '<p class="empty">에너지 비용 선택이 없거나, 별도 보완 조건이 기록되지 않았습니다.</p>'}</section>
    <section class="result-section"><h3>검토할 아이템 가설</h3>${hypotheses.map((item) => `<article class="result-card"><h4>${item.title}</h4><p>${item.description ?? ''}</p><p><strong>다음 행동:</strong> ${item.nextAction}</p>${item.evidence?.length ? `<div class="chips">${item.evidence.map((id) => `<span class="chip">${labelFor(id)}</span>`).join('')}</div>` : ''}</article>`).join('')}</section>
    <section class="result-section"><div class="boundary"><strong>코칭 메모</strong><br>${summary.internalFit}<br><br>${summary.marketBoundary}</div></section>
    <div class="actions"><button class="button secondary" data-action="back">입력 수정하기</button><button class="button" data-action="restart">새 세션 시작</button></div>
  </section>`, 7);
}

function render() {
  if (!state.started) return renderIntro();
  if (state.mode === 'results') return renderResults();
  if (state.questionIndex >= QUESTIONS.length) return renderContext();
  if (state.mode === 'evidence') return renderEvidence();
  if (state.mode === 'alternatives') return renderAlternatives();
  return renderSelection();
}

function toggleVerb(id) {
  const current = question();
  const currentAnswer = answer();
  const key = current.phase === 'energy' ? 'final' : state.mode;
  const ids = currentAnswer[key];
  const limit = current.phase === 'energy' ? current.finalLimit : state.mode === 'initial' ? current.initialLimit : current.finalLimit;
  if (ids.includes(id)) currentAnswer[key] = ids.filter((item) => item !== id);
  else if (ids.length < limit) currentAnswer[key] = [...ids, id];
  render();
}

function next() {
  const current = question();
  if (current.phase === 'energy') {
    if (state.mode === 'alternatives') {
      state.questionIndex += 1;
      state.mode = 'initial';
    } else {
      state.mode = 'alternatives';
    }
    return render();
  }
  if (state.mode === 'initial') { state.mode = 'final'; return render(); }
  if (state.mode === 'final') { state.mode = 'evidence'; return render(); }
  state.questionIndex += 1;
  state.mode = 'initial';
  render();
}

function back() {
  if (state.questionIndex >= QUESTIONS.length) { state.questionIndex = QUESTIONS.length - 1; state.mode = 'evidence'; return render(); }
  const current = question();
  if (state.mode === 'alternatives') { state.mode = 'initial'; return render(); }
  if (state.mode === 'evidence') { state.mode = 'final'; return render(); }
  if (state.mode === 'final') { state.mode = 'initial'; return render(); }
  if (state.questionIndex > 0) { state.questionIndex -= 1; state.mode = QUESTIONS[state.questionIndex].phase === 'energy' ? 'alternatives' : 'evidence'; }
  render();
}

app.addEventListener('click', (event) => {
  const verbButton = event.target.closest('[data-verb]');
  if (verbButton) return toggleVerb(verbButton.dataset.verb);
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  if (action === 'start') { state.started = true; return render(); }
  if (action === 'next') return next();
  if (action === 'back') return back();
  if (action === 'results') { state.questionIndex = QUESTIONS.length; state.mode = 'results'; return render(); }
  if (action === 'restart') { location.reload(); }
});

app.addEventListener('input', (event) => {
  if (event.target.matches('[data-case]')) answer().cases[event.target.dataset.case] = event.target.value;
  if (event.target.id === 'customer') state.context.customer = event.target.value;
  if (event.target.id === 'problem') state.context.problem = event.target.value;
});

app.addEventListener('change', (event) => {
  if (event.target.matches('[data-object]')) answer().objects[event.target.dataset.object] = event.target.value;
  if (event.target.matches('[data-alternative]')) { answer().alternatives[event.target.dataset.alternative] = event.target.value; render(); }
});

render();
