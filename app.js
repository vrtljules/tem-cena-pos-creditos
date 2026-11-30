/* Tem cena pós-créditos? — static front-end. No framework, no build step. */
(function () {
  'use strict';

  const DATA_URL = 'data/filmes.json';
  const POSTER_BASE = 'https://image.tmdb.org/t/p/w342';
  const TMDB_MOVIE = 'https://www.themoviedb.org/movie/';
  const STATUSES = ['post', 'during', 'both', 'none', 'unknown'];
  const EXTRA = new Set(['post', 'during', 'both']);

  /* ---------- Copy ---------- */
  const T = {
    pt: {
      htmlLang: 'pt-BR',
      kicker: 'SESSÃO EXTRA?',
      title: 'Tem cena<br class="br-m"> pós‑créditos?',
      langLabel: 'Idioma',
      searchLabel: 'Buscar filme',
      searchPh: 'Buscar filme (PT ou EN)',
      listLabel: 'Lista',
      filterLabel: 'Filtrar',
      tabNow: 'Em cartaz',
      tabSoon: 'Em breve',
      fAll: 'Todos',
      fExtra: 'Com cena extra',
      fUnknown: 'Ainda não sabemos',
      note: 'Canhoto tracejado = ninguém marcou ainda (não quer dizer “sem cena”).',
      legendLink: 'Legenda ↓',
      legendTitle: 'COMO LER O CANHOTO',
      status: {
        post: { code: 'PÓS-CRÉDITOS', full: 'Tem cena pós-créditos', hint: 'Fique até o fim.' },
        during: { code: 'DURANTE', full: 'Tem cena durante os créditos', hint: 'Aparece no meio dos créditos.' },
        both: { code: 'DURANTE + PÓS', full: 'Durante e depois dos créditos', hint: 'Duas cenas: não saia cedo.' },
        none: { code: 'SEM CENA', full: 'Não tem cena extra', hint: 'Conferido por nós. Pode ir.' },
        unknown: { code: 'NÃO SABEMOS', full: 'Ainda não sabemos', hint: 'Ninguém marcou ainda. Não quer dizer que não tem.' }
      },
      stamp: '✓ CONFIRMADO',
      confirmedFull: 'Confirmado por nós',
      confirmedHint: 'Conferido à mão.',
      opens: 'Abre no TMDB.',
      noPoster: 'SEM PÔSTER',
      loading: 'Imprimindo ingressos…',
      emptyKicker: 'SESSÃO ESGOTADA',
      emptyTitle: (q) => `Nada com “${q}”`,
      emptyBody: 'Confira a grafia ou tente o título em inglês.',
      emptyFilter: 'Nenhum filme com esse filtro.',
      clear: 'Limpar busca',
      showAll: 'Ver todos',
      noDataKicker: 'EM BREVE',
      noDataTitle: 'A lista ainda não saiu',
      noDataBody: 'Atualizamos 3 vezes por dia.',
      seeNow: 'Ver em cartaz',
      errorKicker: 'PROJETOR QUEBROU',
      errorTitle: 'Não conseguimos carregar os filmes',
      errorBody: 'Sinal fraco no cinema? Tente de novo em instantes.',
      retry: 'Tentar de novo',
      updated: (d) => `ATUALIZADO ${d}`,
      results: (n) => (n === 1 ? '1 filme' : `${n} filmes`),
      dataNote: 'Filmes, pôsteres e marcações de cena vêm do TMDB (palavras‑chave da comunidade). Os carimbos ✓ CONFIRMADO são conferidos por nós. Atualizado 3 vezes por dia. Gratuito, sem anúncios, sem login.'
    },
    en: {
      htmlLang: 'en',
      kicker: 'EXTRA SCENE?',
      title: 'Is there a<br class="br-m"> post‑credits scene?',
      langLabel: 'Language',
      searchLabel: 'Search movie',
      searchPh: 'Search movie (EN or PT)',
      listLabel: 'List',
      filterLabel: 'Filter',
      tabNow: 'In theaters',
      tabSoon: 'Coming soon',
      fAll: 'All',
      fExtra: 'Has extra scene',
      fUnknown: "We don't know yet",
      note: 'Dashed stub = nobody has tagged it yet (it doesn’t mean “no scene”).',
      legendLink: 'Legend ↓',
      legendTitle: 'HOW TO READ THE STUB',
      status: {
        post: { code: 'POST-CREDITS', full: 'Post-credits scene', hint: 'Stay until the very end.' },
        during: { code: 'DURING', full: 'Scene during the credits', hint: 'Shows up mid-credits.' },
        both: { code: 'DURING + POST', full: 'During and after the credits', hint: 'Two scenes: don’t leave early.' },
        none: { code: 'NO SCENE', full: 'No extra scene', hint: 'Checked by us. You can go.' },
        unknown: { code: "DON'T KNOW", full: "We don't know yet", hint: 'Nobody has tagged it yet. It doesn’t mean there isn’t one.' }
      },
      stamp: '✓ CONFIRMED',
      confirmedFull: 'Confirmed by us',
      confirmedHint: 'Checked by hand.',
      opens: 'Opens on TMDB.',
      noPoster: 'NO POSTER',
      loading: 'Printing tickets…',
      emptyKicker: 'SOLD OUT',
      emptyTitle: (q) => `Nothing for “${q}”`,
      emptyBody: 'Check the spelling or try the Portuguese title.',
      emptyFilter: 'No movies match this filter.',
      clear: 'Clear search',
      showAll: 'Show all',
      noDataKicker: 'COMING SOON',
      noDataTitle: 'The list isn’t out yet',
      noDataBody: 'We update 3 times a day.',
      seeNow: 'See in theaters',
      errorKicker: 'PROJECTOR BROKE',
      errorTitle: 'We couldn’t load the movies',
      errorBody: 'Weak signal in the theater? Try again in a moment.',
      retry: 'Try again',
      updated: (d) => `UPDATED ${d}`,
      results: (n) => (n === 1 ? '1 movie' : `${n} movies`),
      dataNote: 'Movies, posters and scene tags come from TMDB (community keywords). ✓ CONFIRMED stamps are checked by us. Updated 3 times a day. Free, no ads, no login.'
    }
  };

  /* ---------- Icons: a tiny "credits timeline" ---------- */
  const ICON = {
    post: '<line x1="2" y1="6" x2="14" y2="6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="6" r="3.2" fill="currentColor"/>',
    during: '<line x1="2" y1="6" x2="20" y2="6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="10" cy="6" r="3.2" fill="currentColor"/>',
    both: '<line x1="2" y1="6" x2="14" y2="6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="7" cy="6" r="3" fill="currentColor"/><circle cx="20" cy="6" r="3" fill="currentColor"/>',
    none: '<line x1="2" y1="6" x2="14" y2="6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M17.5 3.5l5 5M22.5 3.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    unknown: '<line x1="2" y1="6" x2="22" y2="6" stroke="currentColor" stroke-width="2" stroke-dasharray="2.5 3" stroke-linecap="round"/>'
  };
  const icon = (s) => `<svg viewBox="0 0 24 12" aria-hidden="true">${ICON[s]}</svg>`;

  /* ---------- State ---------- */
  const state = {
    lang: readLang(),
    tab: 'nowPlaying',
    filter: 'all',
    q: '',
    data: null,
    phase: 'loading' // loading | ready | error
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const view = $('#view');
  const live = $('#live');

  function readLang() {
    try {
      const saved = localStorage.getItem('lang');
      if (saved === 'pt' || saved === 'en') return saved;
    } catch (e) { /* storage blocked */ }
    const p = new URLSearchParams(location.search).get('lang');
    return p === 'en' ? 'en' : 'pt';
  }

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function norm(s) {
    return String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }

  function sanitizeStatus(s) {
    return STATUSES.includes(s) ? s : 'unknown';
  }

  /* ---------- Static copy ---------- */
  function applyCopy() {
    const t = T[state.lang];
    document.documentElement.lang = t.htmlLang;
    document.title = state.lang === 'pt' ? 'Tem cena pós-créditos?' : 'Is there a post-credits scene?';
    $$('[data-i18n]').forEach((el) => { el.textContent = t[el.dataset.i18n]; });
    $$('[data-i18n-html]').forEach((el) => { el.innerHTML = t[el.dataset.i18nHtml]; });
    $$('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t[el.dataset.i18nPlaceholder]; });
    $$('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t[el.dataset.i18nAria]); });
    $('#list-heading').textContent = state.tab === 'nowPlaying' ? t.tabNow : t.tabSoon;
    $$('.seg-btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)));
    renderLegend();
    renderUpdated();
  }

  function renderLegend() {
    const t = T[state.lang];
    const items = STATUSES.map((s) => `
      <div class="legend-item">
        <span class="legend-code" style="color: var(--s-${s === 'unknown' ? 'both' : s})">${esc(t.status[s].code)}</span>
        <span><strong>${esc(t.status[s].full)}</strong><small>${esc(t.status[s].hint)}</small></span>
      </div>`).join('');
    const stamp = `
      <div class="legend-item">
        <span class="legend-stamp">${esc(t.stamp)}</span>
        <span><strong>${esc(t.confirmedFull)}</strong><small>${esc(t.confirmedHint)}</small></span>
      </div>`;
    $('#legend-grid').innerHTML = items + stamp;
  }

  function renderUpdated() {
    const el = $('#updated');
    if (!state.data || !state.data.updatedAt) { el.textContent = ''; return; }
    const d = new Date(state.data.updatedAt);
    if (isNaN(d)) { el.textContent = ''; return; }
    const fmt = new Intl.DateTimeFormat(state.lang === 'pt' ? 'pt-BR' : 'en-GB', {
      timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
    }).format(d).replace(',', ' ·');
    el.textContent = T[state.lang].updated(fmt);
  }

  /* ---------- Data ---------- */
  async function load() {
    state.phase = 'loading';
    render();
    try {
      const res = await fetch(DATA_URL, { cache: 'no-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const json = await res.json();
      // data/filmes.json (gerado por scripts/update.mjs): { updatedAt, movies: [{ section, during, after, confirmed, ... }] }
      const movies = (json.movies || []).map((m) => ({ ...m, status: statusOf(m) }));
      state.data = {
        updatedAt: json.updatedAt,
        nowPlaying: movies.filter((m) => m.section === 'now').map(clean),
        upcoming: movies.filter((m) => m.section === 'soon').map(clean)
      };
      state.phase = 'ready';
    } catch (err) {
      console.error(err);
      state.phase = 'error';
    }
    renderUpdated();
    render();
  }

  // Sem marcação no TMDB = "unknown". "none" só quando a Júlia confirmou à mão.
  function statusOf(m) {
    if (m.during && m.after) return 'both';
    if (m.after) return 'post';
    if (m.during) return 'during';
    return m.confirmed ? 'none' : 'unknown';
  }

  function clean(m) {
    return {
      id: m.id,
      titlePt: m.titlePt || m.titleEn || '',
      titleEn: m.titleEn || m.titlePt || '',
      poster: m.poster || null,
      demoArt: m.demoArt || null, // only used by the sample data
      status: sanitizeStatus(m.status),
      confirmed: !!m.confirmed,
      _search: norm((m.titlePt || '') + ' ' + (m.titleEn || ''))
    };
  }

  function currentList() {
    return (state.data && state.data[state.tab]) || [];
  }

  function applyFilters(list) {
    const q = norm(state.q);
    return list.filter((m) => {
      if (q && !m._search.includes(q)) return false;
      if (state.filter === 'extra') return EXTRA.has(m.status);
      if (state.filter === 'unknown') return m.status === 'unknown';
      return true;
    });
  }

  function updateCounts(list) {
    const q = norm(state.q);
    const base = q ? list.filter((m) => m._search.includes(q)) : list;
    const counts = {
      all: base.length,
      extra: base.filter((m) => EXTRA.has(m.status)).length,
      unknown: base.filter((m) => m.status === 'unknown').length
    };
    $$('[data-count]').forEach((el) => { el.textContent = state.phase === 'ready' ? counts[el.dataset.count] : ''; });
  }

  /* ---------- Render ---------- */
  // Mantém o título dentro das 4 linhas do canhoto: se não couber, diminui a fonte só daquele filme.
  function fitTitles() {
    $$('.stub-title').forEach((el) => {
      el.style.fontSize = '';
      el.classList.remove('tight');
      let size = parseFloat(getComputedStyle(el).fontSize);
      // Não quebra palavras no meio: se uma palavra não cabe na largura, a fonte diminui.
      const tooBig = () => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
      while (tooBig() && size > 8) {
        size -= 0.5;
        el.style.fontSize = size + 'px';
      }
      if (tooBig()) el.classList.add('tight'); // último recurso: quebra a palavra
    });
    // O selo também fica em uma linha: se não couber no canhoto, diminui um pouco.
    $$('.status').forEach((row) => {
      const code = row.querySelector('.status-code');
      if (!code) return;
      code.style.fontSize = '';
      let size = parseFloat(getComputedStyle(code).fontSize);
      while (row.scrollWidth > row.clientWidth + 1 && size > 8) {
        size -= 0.5;
        code.style.fontSize = size + 'px';
      }
    });
  }
  let fitTimer;
  window.addEventListener('resize', () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitTitles, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTitles);

  function render() {
    const t = T[state.lang];
    if (state.phase === 'loading') {
      updateCounts([]);
      view.innerHTML = `<div role="status"><p class="loading-label">${esc(t.loading)}</p>
        <ul class="grid" aria-hidden="true">${'<li class="ticket skeleton"><div class="poster"></div><div class="stub"></div></li>'.repeat(9)}</ul></div>`;
      return;
    }
    if (state.phase === 'error') {
      updateCounts([]);
      view.innerHTML = `<div class="state" role="alert">
        <span class="state-kicker alert">${esc(t.errorKicker)}</span>
        <h3>${esc(t.errorTitle)}</h3>
        <p>${esc(t.errorBody)}</p>
        <button type="button" class="btn btn-cream" data-action="retry">${esc(t.retry)}</button>
      </div>`;
      live.textContent = t.errorTitle;
      return;
    }

    const list = currentList();
    updateCounts(list);

    if (list.length === 0) {
      view.innerHTML = `<div class="state">
        <div class="state-card dashed">
          <span class="state-kicker">${esc(t.noDataKicker)}</span>
          <h3>${esc(t.noDataTitle)}</h3>
          <p>${esc(t.noDataBody)}</p>
        </div>
        ${state.tab === 'upcoming' ? `<button type="button" class="btn btn-accent" data-action="go-now">${esc(t.seeNow)}</button>` : ''}
      </div>`;
      live.textContent = t.noDataTitle;
      return;
    }

    const shown = applyFilters(list);
    if (shown.length === 0) {
      const q = state.q.trim();
      view.innerHTML = `<div class="state">
        <div class="state-card cream">
          <span class="state-kicker">${esc(t.emptyKicker)}</span>
          <h3>${q ? esc(t.emptyTitle(q)) : esc(t.emptyFilter)}</h3>
          <hr>
          <p>${q ? esc(t.emptyBody) : ''}</p>
        </div>
        ${q ? `<button type="button" class="btn btn-ghost" data-action="clear">${esc(t.clear)}</button>`
            : `<button type="button" class="btn btn-ghost" data-action="all">${esc(t.showAll)}</button>`}
      </div>`;
      live.textContent = q ? t.emptyTitle(q) : t.emptyFilter;
      return;
    }

    view.innerHTML = `<ul class="grid">${shown.map(card).join('')}</ul>`;
    fitTitles();
    live.textContent = t.results(shown.length);
  }

  function card(m) {
    const t = T[state.lang];
    const title = state.lang === 'pt' ? m.titlePt : m.titleEn;
    const st = t.status[m.status];
    const label = `${title}. ${st.full}.${m.confirmed ? ' ' + t.confirmedFull + '.' : ''} ${t.opens}`;
    let poster;
    if (m.poster) {
      poster = `<img src="${POSTER_BASE}${esc(m.poster)}" alt="" loading="lazy" decoding="async">`;
    } else if (m.demoArt) {
      poster = `<div style="position:absolute;inset:0;background:${esc(m.demoArt)}"></div>`;
    } else {
      poster = `<div class="poster-ph"><small>${esc(t.noPoster)}</small><span>${esc(title)}</span></div>`;
    }
    const href = m.id ? TMDB_MOVIE + encodeURIComponent(m.id) : 'https://www.themoviedb.org/';
    return `<li>
      <a class="ticket s-${m.status}" href="${href}" target="_blank" rel="noopener" aria-label="${esc(label)}">
        <div class="poster">${poster}${m.confirmed ? `<span class="stamp" aria-hidden="true">${esc(t.stamp)}</span>` : ''}</div>
        <div class="stub" aria-hidden="true">
          <span class="stub-title">${esc(title)}</span>
          <span class="status">${icon(m.status)}<span class="status-code">${esc(st.code)}</span></span>
        </div>
      </a>
    </li>`;
  }

  /* ---------- Events ---------- */
  function setPressed(selector, attr, value) {
    $$(selector).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[attr] === value)));
  }

  $$('.seg-btn').forEach((b) => b.addEventListener('click', () => {
    state.lang = b.dataset.lang;
    try { localStorage.setItem('lang', state.lang); } catch (e) { /* ignore */ }
    applyCopy();
    render();
  }));

  $$('.tab').forEach((b) => b.addEventListener('click', () => {
    state.tab = b.dataset.tab;
    setPressed('.tab', 'tab', state.tab);
    $('#list-heading').textContent = state.tab === 'nowPlaying' ? T[state.lang].tabNow : T[state.lang].tabSoon;
    render();
  }));

  $$('.chip').forEach((b) => b.addEventListener('click', () => {
    state.filter = b.dataset.filter;
    setPressed('.chip', 'filter', state.filter);
    render();
  }));

  let timer;
  $('#q').addEventListener('input', (e) => {
    clearTimeout(timer);
    timer = setTimeout(() => { state.q = e.target.value; render(); }, 120);
  });

  view.addEventListener('click', (e) => {
    const a = e.target.closest('[data-action]');
    if (!a) return;
    const act = a.dataset.action;
    if (act === 'retry') load();
    if (act === 'clear') { $('#q').value = ''; state.q = ''; render(); $('#q').focus(); }
    if (act === 'all') { state.filter = 'all'; setPressed('.chip', 'filter', 'all'); render(); }
    if (act === 'go-now') { state.tab = 'nowPlaying'; setPressed('.tab', 'tab', state.tab); render(); }
  });

  applyCopy();
  load();
})();
