/* SK airplus — 텍스트 모션 레이어 (motion.js 다음에 로드)
   레퍼런스 10종 중 기업 홈페이지 톤에 맞는 것만 골라 "한 번, 짧게" 쓴다.
   - Typewriter      : 히어로 eyebrow, 메인 섹션 번호 라벨
   - Split + Blur    : 히어로 제목(글자 단위), 서브페이지 h1
   - Blur Reveal     : 히어로 보조문구, 서브페이지 핵심 문장(.key), 메인 섹션 설명
   - Gradient Sweep  : 메인 섹션 제목의 마지막 줄(빛이 한 번 스침)
   - Word Rotator    : 01 공기→공정 그림의 단계 캡션
   - 3D Flip         : 탭 전환 시 패널 제목(메인 ESG, 연혁)
   - Wave            : 산업 인덱스·원소 카드 hover 시 이름/기호
   - Marker          : 서브페이지 핵심 문장의 핵심 구절, 메인 STEP 03 노트
   - Underline Draw  : 메인 CONNECT 제목, 본문 인라인 링크
   - Number Counter  : ESG 수치, 공기 구성비(%), 액화 온도(℃)
   prefers-reduced-motion 이면 글자는 원래대로 두고 형광펜만 정적으로 칠한다. */
(() => {
  'use strict';
  const root = document.documentElement;
  const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ---------- 공통: 화면에 들어오면 한 번 실행 ---------- */
  const onceIn = (() => {
    const map = new WeakMap();
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      (map.get(e.target) || []).forEach(fn => fn(e.target));
    }), { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    return (el, fn) => { const fns = map.get(el) || []; fns.push(fn); map.set(el, fns); io.observe(el); };
  })();
  const markIn = el => el.classList.add('tm-in');

  /* ---------- 글자 분할: 단어 단위로 묶어 줄바꿈은 그대로 ---------- */
  let charIndex = 0;
  function charsHTML(text) {
    return text.split(/(\s+)/).map(w => {
      if (!w) return '';
      if (/^\s+$/.test(w)) return ' ';
      return '<span class="tm-w">' + [...w].map(ch => `<span class="tm-ch" style="--c:${charIndex++}">${ch}</span>`).join('') + '</span>';
    }).join('');
  }
  /* 제목(heading)용: 스크린리더는 aria-label 로 원문을 읽는다 */
  function splitHeading(el) {
    const label = el.textContent.replace(/\s+/g, ' ').trim();
    const lines = el.innerHTML.split(/<br\s*\/?>/i).map(s => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    charIndex = 0;
    el.innerHTML = lines.map((t, i) => `<span class="tm-line" aria-hidden="true" style="--l:${i}">${charsHTML(t)}</span>`).join('');
    el.setAttribute('aria-label', label);
    el.classList.add('tm-chars');
  }
  /* 링크 안 텍스트용: aria-hidden 없이 글자만 나눈다(링크 이름 보존) */
  function splitInline(el) {
    if (el.dataset.tmSplit) return;
    charIndex = 0;
    el.innerHTML = charsHTML(el.textContent.trim());
    el.dataset.tmSplit = '1';
  }

  /* ---------- 1) Typewriter ---------- */
  function typewrite(el, text, { speed = 42, delay = 0 } = {}) {
    clearTimeout(el._tmT);
    let box = el.querySelector(':scope > .tm-type');
    if (!box) {
      el.insertAdjacentHTML('beforeend', '<span class="tm-sr"></span><span class="tm-type" aria-hidden="true"><span class="tm-typed"></span><i class="tm-caret"></i></span>');
      box = el.querySelector(':scope > .tm-type');
    }
    el.querySelector(':scope > .tm-sr').textContent = text;
    const out = box.querySelector('.tm-typed');
    box.classList.remove('is-done');
    out.textContent = '';
    if (!motionOK) { out.textContent = text; box.classList.add('is-done'); return; }
    let i = 0;
    const tick = () => {
      out.textContent = text.slice(0, ++i);
      if (i < text.length) el._tmT = setTimeout(tick, speed + Math.random() * speed * 0.5);
      else el._tmT = setTimeout(() => box.classList.add('is-done'), 1400);
    };
    el._tmT = setTimeout(tick, delay);
  }
  window.airplusType = typewrite;

  const heroEyebrow = document.querySelector('#hero-eyebrow');
  if (heroEyebrow && motionOK) {
    const t = heroEyebrow.textContent.trim();
    heroEyebrow.textContent = '';
    typewrite(heroEyebrow, t, { delay: 250 });
  }
  if (motionOK) $$('.home .section-index').forEach(el => {
    // <span>01</span> 뒤의 영문 라벨만 타이핑한다
    const node = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
    if (!node) return;
    const t = node.textContent.trim();
    node.textContent = ' ';
    typewrite(el, t, { delay: 99999 }); clearTimeout(el._tmT);   // 자리만 만들어 둔다
    onceIn(el, () => typewrite(el, t, { speed: 34, delay: 150 }));
  });

  /* ---------- 2) Split Letters + Blur : 서브페이지 h1 ---------- */
  if (motionOK) $$('.ph-head h1').forEach(h => {
    h.classList.remove('split-ready');
    delete h.dataset.splitDone;
    splitHeading(h);
    onceIn(h, markIn);
  });
  // 메인 히어로 제목은 home-motion.js 의 airplusSetLines 가 글자 단위로 만든다(장면 전환 때도 재생)

  /* ---------- 3) Blur Reveal ---------- */
  if (motionOK) {
    $$('.ph-head .key, .home .section-desc').forEach(el => { el.classList.add('tm-blur'); onceIn(el, markIn); });
  }
  window.airplusReplay = el => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; };

  /* ---------- 4) Gradient Sweep : 메인 섹션 제목 마지막 줄 ---------- */
  if (motionOK) $$('.home h2[data-split]').forEach(h => {
    if (h.id === 'connect-title') return;           // CONNECT 는 밑줄 긋기로
    const lines = h.querySelectorAll('.split-line > span');
    const last = lines[lines.length - 1];
    if (last) last.classList.add('tm-sweep');
  });

  /* ---------- 5) Underline Draw ---------- */
  const connect = document.querySelector('#connect-title');
  if (connect) {
    const line = connect.querySelector('.split-line > span') || connect;
    line.classList.add('tm-underline');
    if (motionOK) onceIn(connect, () => setTimeout(() => line.classList.add('tm-in'), 700)); else line.classList.add('tm-in');
  }
  $$('.inline-link').forEach(a => { a.classList.add('tm-uline'); if (motionOK) onceIn(a, markIn); else markIn(a); });

  /* ---------- 6) Marker Highlight ---------- */
  const markerPhrases = ['2045년 Net Zero', '8개 산업', '세 가지 방식', '안전을 최우선 가치', '투명한 이사회 운영', '최소한의 개인정보만'];
  function wrapPhrase(el, phrase) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      const idx = n.textContent.indexOf(phrase);
      if (idx < 0) continue;
      const after = n.splitText(idx); after.splitText(phrase.length);
      const mark = document.createElement('mark'); mark.className = 'tm-mark';
      after.replaceWith(mark); mark.appendChild(after);
      return mark;
    }
    return null;
  }
  $$('.ph-head .key').forEach(key => {
    const phrase = markerPhrases.find(p => key.textContent.includes(p));
    const mark = phrase && wrapPhrase(key, phrase);
    if (!mark) return;
    if (motionOK) onceIn(key, () => setTimeout(() => mark.classList.add('tm-in'), 650)); else mark.classList.add('tm-in');
  });
  $$('.step-note b').forEach(b => {
    b.classList.add('tm-mark');
    if (motionOK) onceIn(b, () => setTimeout(() => b.classList.add('tm-in'), 250)); else b.classList.add('tm-in');
  });

  /* ---------- 7) Wave : hover 시 글자가 한 번 출렁 ---------- */
  if (motionOK) $$('.industry-index .ix-name, .element .el-sym').forEach(splitInline);

  /* ---------- 8) 3D Flip : 탭 패널이 열릴 때 제목 회전 등장 ---------- */
  if (motionOK) {
    const flip = panel => {
      const h = panel.querySelector('h3'); if (!h) return;
      h.classList.remove('tm-flip'); void h.offsetWidth; h.classList.add('tm-flip');
    };
    const mo = new MutationObserver(list => list.forEach(m => { if (!m.target.hidden) flip(m.target); }));
    $$('[role="tabpanel"]').forEach(p => mo.observe(p, { attributes: true, attributeFilter: ['hidden'] }));
  }

  /* ---------- 9) Word Rotator : 01 그림 단계 캡션 ---------- */
  const cap = document.querySelector('.air-caption');
  if (cap && motionOK) cap.classList.add('tm-rotator');

  /* ---------- 10) Number Counter ---------- */
  function countUp(el, end, { from = 0, dur = 1400, decimals = 0 } = {}) {
    if (!motionOK) { el.textContent = end.toFixed(decimals); return; }
    const t0 = performance.now();
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), k = 1 - Math.pow(1 - p, 4);
      el.textContent = (from + (end - from) * k).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  window.airplusCountUp = countUp;
  // data-count (ESG 수치 등). 연도처럼 큰 수는 data-count-from 부터 센다
  $$('[data-count]').forEach(el => onceIn(el, () => {
    countUp(el, parseFloat(el.dataset.count), { from: parseFloat(el.dataset.countFrom || 0), dur: 1600 });
  }));
  // 공기 구성비·끓는점 숫자는 JS 로 감싼다(문구는 그대로)
  const wrapNum = (el, re) => {
    el.innerHTML = el.innerHTML.replace(re, (m, n) => m.replace(n, `<span class="tm-num" data-end="${n}">${n}</span>`));
    return el.querySelector('.tm-num');
  };
  const vis = document.querySelector('.air-vis');
  if (vis) {
    const pct = $$('.gas-label em', vis).map(em => wrapNum(em, /(\d+)%/)).filter(Boolean);
    const temps = $$('.gas-temp', vis).map(t => wrapNum(t, /(\d+)℃/)).filter(Boolean);
    if (motionOK) {
      pct.forEach(n => (n.textContent = '0'));
      temps.forEach(n => (n.textContent = '0'));
      onceIn(vis, () => pct.forEach((n, i) => setTimeout(() => countUp(n, +n.dataset.end, { dur: 1200 }), 300 + i * 120)));
      let tempsDone = false;
      new MutationObserver(() => {
        if (tempsDone || vis.dataset.stage !== '2') return;
        tempsDone = true;
        temps.forEach((n, i) => setTimeout(() => countUp(n, +n.dataset.end, { dur: 1100 }), 250 + i * 100));
      }).observe(vis, { attributes: true, attributeFilter: ['data-stage'] });
    }
  }

  root.classList.add('tm-ready');
})();
