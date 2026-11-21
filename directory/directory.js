/* JHL STUDIO — AI 툴 디렉토리: 검색·카테고리 필터, 제휴 링크 자리 */
(() => {
  'use strict';

  /* ------------------------------------------------------------------
     제휴 링크 자리
     여기에 '툴 키': '제휴 URL' 한 줄씩 넣으면 그 툴의 가격 링크가
     제휴 링크로 바뀌고, sponsored 표시와 아래 고지가 자동으로 붙어요.
     비워 두면 모두 공식 가격 페이지로 갑니다.
     예) cursor: 'https://partnerstack.example/xxxx',
     ------------------------------------------------------------------ */
  const AFFILIATE = {
    // 'claude-code': '',
  };

  const names = new Map();
  document.querySelectorAll('[data-card]').forEach(card => {
    const h = card.querySelector('h3');
    if (h) names.set(card.id, h.textContent.trim());
  });

  const live = [];
  Object.keys(AFFILIATE).forEach(key => {
    const url = AFFILIATE[key];
    if (!url) return;
    let used = 0;
    document.querySelectorAll(`a[data-affiliate-key="${key}"]`).forEach(a => {
      a.href = url;
      a.target = '_blank';
      a.rel = 'sponsored nofollow noopener';
      a.classList.add('is-aff');
      used++;
    });
    if (used) live.push(names.get(key) || key);
  });

  if (live.length) {
    const note = document.getElementById('affNote');
    const block = document.getElementById('affActive');
    ['affList', 'affList2'].forEach(id => {
      const list = document.getElementById(id);
      if (list) list.textContent = live.join(', ');
    });
    if (note) note.hidden = true;
    if (block) block.hidden = false;
  }

  /* ------------------------------------------------------------------
     검색·필터
     ------------------------------------------------------------------ */
  const input = document.getElementById('dirSearch');
  const freeBox = document.getElementById('dirFree');
  const chips = Array.from(document.querySelectorAll('[data-cat-filter]'));
  const chipGroup = document.querySelector('.fchips');
  const cards = Array.from(document.querySelectorAll('[data-card]'));
  const rows = Array.from(document.querySelectorAll('[data-row]'));
  const count = document.getElementById('dirCount');
  const reset = document.getElementById('dirReset');
  const empty = document.getElementById('dirEmpty');
  const tableWrap = document.getElementById('dirTableWrap');
  const total = Number(count && count.dataset.total) || cards.length;
  let cat = 'all';

  const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const lang = () => (document.documentElement.lang || 'ko').toLowerCase().startsWith('en') ? 'en' : 'ko';

  function matches(dataset, term, category, freeOnly) {
    if (category !== 'all' && dataset.cat !== category) return false;
    if (freeOnly && dataset.free !== '1') return false;
    if (!term) return true;
    const hay = String(dataset.search || '');
    return term.split(' ').every(tok => hay.indexOf(tok) !== -1);
  }

  function render() {
    const term = norm(input.value);
    const freeOnly = !!(freeBox && freeBox.checked);
    const filtered = cat !== 'all' || freeOnly || term !== '';
    let shown = 0;

    const check = el => {
      const ok = matches(el.dataset, term, cat, freeOnly);
      el.hidden = !ok;
      return ok;
    };
    cards.forEach(card => { if (check(card)) shown++; });
    rows.forEach(check);

    if (count) {
      count.textContent = filtered
        ? (lang() === 'en' ? `${shown} of ${total} tools` : `${total}개 중 ${shown}개`)
        : (lang() === 'en' ? `All ${total} tools` : `전체 ${total}개`);
    }

    chips.forEach(chip => {
      const on = chip.dataset.catFilter === cat;
      chip.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    if (chipGroup) chipGroup.setAttribute('aria-label', lang() === 'en' ? 'Category' : '카테고리');

    const none = shown === 0;
    if (empty) empty.hidden = !none;
    if (tableWrap) tableWrap.hidden = none;
    if (reset) reset.hidden = !filtered;
  }

  chips.forEach(chip => chip.addEventListener('click', () => {
    cat = chip.dataset.catFilter || 'all';
    render();
  }));

  if (input) {
    input.addEventListener('input', render);
    input.addEventListener('search', render);
  }
  if (freeBox) freeBox.addEventListener('change', render);

  if (reset) reset.addEventListener('click', () => {
    cat = 'all';
    if (input) input.value = '';
    if (freeBox) freeBox.checked = false;
    render();
    if (input) input.focus();
  });

  /* 언어를 바꾸면 개수 문구와 검색창 안내도 같이 바뀌어요 */
  document.querySelectorAll('[data-set-lang]').forEach(btn => btn.addEventListener('click', () => {
    window.setTimeout(() => {
      if (input) {
        const ph = lang() === 'en' ? input.dataset.phEn : input.dataset.phKo;
        if (ph) input.setAttribute('placeholder', ph);
      }
      render();
    }, 0);
  }));
  if (input) {
    const ph = lang() === 'en' ? input.dataset.phEn : input.dataset.phKo;
    if (ph) input.setAttribute('placeholder', ph);
  }

  window.__dirFilter = { matches };

  render();
})();
