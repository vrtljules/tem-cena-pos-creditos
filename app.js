const TEXT = {
  pt: {
    title: "Tem cena pós-créditos?",
    search: "Busque o filme…",
    now: "Em cartaz",
    soon: "Em breve",
    fAll: "Todos",
    fYes: "Com cena extra",
    fUnknown: "Ainda não sabemos",
    loading: "Carregando filmes…",
    empty: "Nenhum filme encontrado.",
    noData: "Os dados ainda estão sendo preparados. Volte em algumas horas.",
    error: "Não foi possível carregar os filmes agora.",
    both: "Durante e depois dos créditos",
    after: "Tem cena pós-créditos",
    during: "Tem cena durante os créditos",
    unknown: "Ainda não sabemos",
    none: "Não tem cena extra",
    confirmed: "✓ Confirmado por nós.",
    unknownHint: "Ninguém marcou cena extra no TMDB ainda. Isso não quer dizer que não tem.",
    fix: "Ver ou corrigir no TMDB",
    release: "Estreia",
    updated: "Atualizado em",
    note: "Os dados são atualizados 3 vezes por dia e vêm da comunidade do TMDB. Os filmes com ✓ foram confirmados por nós. Filmes que acabaram de estrear podem levar alguns dias para ter a informação.",
    attributionPt: "Este site usa o TMDB e as APIs do TMDB, mas não é endossado, certificado ou aprovado pelo TMDB.",
    locale: "pt-BR",
  },
  en: {
    title: "Is there a post-credits scene?",
    search: "Search for a movie…",
    now: "In theaters",
    soon: "Coming soon",
    fAll: "All",
    fYes: "Has an extra scene",
    fUnknown: "We don't know yet",
    loading: "Loading movies…",
    empty: "No movies found.",
    noData: "The data is still being prepared. Check back in a few hours.",
    error: "Couldn't load the movies right now.",
    both: "During and after the credits",
    after: "Post-credits scene",
    during: "Scene during the credits",
    unknown: "We don't know yet",
    none: "No extra scene",
    confirmed: "✓ Confirmed by us.",
    unknownHint: "No one has tagged an extra scene on TMDB yet. That doesn't mean there isn't one.",
    fix: "View or fix on TMDB",
    release: "Release",
    updated: "Updated",
    note: "Data is refreshed 3 times a day and comes from the TMDB community. Movies marked ✓ were confirmed by us. Brand-new releases can take a few days to get tagged.",
    attributionPt: "",
    locale: "en-US",
  },
};

const IMG_BIG = "https://image.tmdb.org/t/p/w342";
const IMG_SMALL = "https://image.tmdb.org/t/p/w154";
const COLORS = { yes: "var(--yes)", during: "var(--during)", none: "var(--none)", unknown: "var(--unknown)" };
const $ = (sel) => document.querySelector(sel);

let lang = pickLang();
let section = "now";
let filter = "all";
let data = null;
let loadError = false;
let visible = [];
let selectedId = null;

function pickLang() {
  try {
    const saved = localStorage.getItem("lang");
    if (saved === "pt" || saved === "en") return saved;
  } catch (e) { /* storage indisponível */ }
  return (navigator.language || "pt").toLowerCase().startsWith("pt") ? "pt" : "en";
}

const normalize = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

function formatDate(iso, withTime) {
  if (!iso) return "";
  const d = withTime ? new Date(iso) : new Date(iso + "T12:00:00");
  const opts = withTime
    ? { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }
    : { day: "2-digit", month: "2-digit", year: "numeric" };
  return d.toLocaleString(TEXT[lang].locale, opts);
}

function kindOf(m) {
  if (m.after) return "yes";
  if (m.during) return "during";
  return m.confirmed ? "none" : "unknown";
}

function labelOf(m) {
  const t = TEXT[lang];
  if (m.during && m.after) return t.both;
  if (m.after) return t.after;
  if (m.during) return t.during;
  return m.confirmed ? t.none : t.unknown;
}

const titleOf = (m) => (lang === "en" ? m.titleEn || m.titlePt : m.titlePt || m.titleEn);
const otherTitleOf = (m) => (lang === "en" ? m.titlePt : m.titleEn);

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

function metaOf(m) {
  const parts = [];
  const other = otherTitleOf(m);
  if (other && normalize(other) !== normalize(titleOf(m))) parts.push(other);
  if (m.releaseDate) parts.push(`${TEXT[lang].release}: ${formatDate(m.releaseDate)}`);
  return parts.join(" · ");
}

function computeVisible() {
  if (!data?.movies) return [];
  const q = normalize($("#search").value);
  return data.movies.filter((m) => {
    if (q) {
      if (!normalize(m.titlePt).includes(q) && !normalize(m.titleEn).includes(q)) return false;
    } else if (m.section !== section) return false;
    if (filter === "yes") return m.after || m.during;
    if (filter === "unknown") return !m.after && !m.during && !m.confirmed;
    return true;
  });
}

function renderStatic() {
  const t = TEXT[lang];
  document.documentElement.lang = t.locale;
  document.title = t.title;
  $("#title").textContent = t.title;
  $("#search").placeholder = t.search;
  $("#search").setAttribute("aria-label", t.search);
  $("#tab-now").textContent = t.now;
  $("#tab-soon").textContent = t.soon;
  $("#f-all").textContent = t.fAll;
  $("#f-yes").textContent = t.fYes;
  $("#f-unknown").textContent = t.fUnknown;
  $("#note").textContent = t.note;
  $("#attribution-pt").textContent = t.attributionPt;
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  document.querySelectorAll(".pills button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.section === section)));
  document.querySelectorAll(".filters button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
  $("#updated").textContent = data?.updatedAt ? `${t.updated} ${formatDate(data.updatedAt, true)}` : "";
}

function renderCarousel() {
  const box = $("#carousel");
  box.replaceChildren();
  for (const m of visible) {
    const btn = el("button", { type: "button", class: "poster-btn", "data-id": m.id, "aria-label": titleOf(m) });
    if (m.poster) {
      btn.append(el("img", { src: IMG_BIG + m.poster, alt: "", loading: "lazy" }));
    } else {
      btn.append(el("span", { class: "no-img" }, titleOf(m)));
    }
    const dot = el("span", { class: "dot" });
    dot.style.background = COLORS[kindOf(m)];
    btn.append(dot);
    btn.addEventListener("click", () => select(m.id, true));
    box.append(btn);
  }
  box.style.display = visible.length ? "" : "none";
}

function renderList() {
  const t = TEXT[lang];
  const list = $("#list");
  const status = $("#status");
  list.replaceChildren();

  if (loadError) { status.textContent = t.error; return; }
  if (!data) { status.textContent = t.loading; return; }
  if (!data.movies?.length) { status.textContent = t.noData; return; }
  status.textContent = visible.length ? "" : t.empty;

  for (const m of visible) {
    const kind = kindOf(m);
    const li = el("li", { class: "card", "data-id": m.id });
    li.append(el("img", {
      class: "thumb", alt: "", loading: "lazy",
      src: m.poster ? IMG_SMALL + m.poster : "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
    }));
    const body = el("div");
    body.append(el("h3", {}, titleOf(m)));
    body.append(el("p", { class: "meta" }, metaOf(m)));
    body.append(el("span", { class: `chip ${kind}` }, labelOf(m)));
    const hint = el("p", { class: "hint" });
    if (m.confirmed) hint.append(document.createTextNode(t.confirmed + " "));
    else if (kind === "unknown") hint.append(document.createTextNode(t.unknownHint + " "));
    const link = el("a", { href: `https://www.themoviedb.org/movie/${encodeURIComponent(m.id)}`, target: "_blank", rel: "noopener" }, t.fix);
    link.addEventListener("click", (e) => e.stopPropagation());
    hint.append(link);
    body.append(hint);
    li.append(body);
    li.addEventListener("click", () => {
      select(m.id, true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    list.append(li);
  }
}

function renderSpotlight() {
  const m = visible.find((x) => x.id === selectedId);
  $("#spot-title").textContent = m ? titleOf(m) : "";
  $("#spot-meta").textContent = m ? metaOf(m) : "";
  const badge = $("#spot-badge");
  badge.className = m ? `chip ${kindOf(m)}` : "chip";
  badge.textContent = m ? labelOf(m) : "";
}

function markSelected() {
  document.querySelectorAll(".poster-btn").forEach((b) => b.classList.toggle("active", Number(b.dataset.id) === selectedId));
  document.querySelectorAll(".card").forEach((c) => c.classList.toggle("selected", Number(c.dataset.id) === selectedId));
  renderSpotlight();
}

function select(id, scroll) {
  selectedId = id;
  markSelected();
  if (scroll) {
    const btn = document.querySelector(`.poster-btn[data-id="${id}"]`);
    btn?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }
}

// Marca como selecionado o pôster que está no centro enquanto a pessoa rola.
let scrollTimer;
$("#carousel").addEventListener("scroll", () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => {
    const box = $("#carousel");
    const center = box.getBoundingClientRect().left + box.clientWidth / 2;
    let best = null, bestDist = Infinity;
    box.querySelectorAll(".poster-btn").forEach((b) => {
      const r = b.getBoundingClientRect();
      const dist = Math.abs(r.left + r.width / 2 - center);
      if (dist < bestDist) { bestDist = dist; best = b; }
    });
    if (best && Number(best.dataset.id) !== selectedId) select(Number(best.dataset.id), false);
  }, 80);
});

function render() {
  visible = computeVisible();
  if (!visible.some((m) => m.id === selectedId)) selectedId = visible[0]?.id ?? null;
  renderStatic();
  renderCarousel();
  renderList();
  markSelected();
  const box = $("#carousel");
  const btn = box.querySelector(`.poster-btn[data-id="${selectedId}"]`);
  if (btn) box.scrollLeft = btn.offsetLeft - (box.clientWidth - btn.offsetWidth) / 2;
}

document.querySelectorAll(".lang button").forEach((b) =>
  b.addEventListener("click", () => {
    lang = b.dataset.lang;
    try { localStorage.setItem("lang", lang); } catch (e) { /* ok */ }
    render();
  }));

document.querySelectorAll(".pills button").forEach((b) =>
  b.addEventListener("click", () => {
    section = b.dataset.section;
    $("#search").value = "";
    render();
  }));

document.querySelectorAll(".filters button").forEach((b) =>
  b.addEventListener("click", () => { filter = b.dataset.filter; render(); }));

$("#search").addEventListener("input", render);

render();

fetch("data/filmes.json", { cache: "no-cache" })
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((json) => { data = json; render(); })
  .catch(() => { loadError = true; render(); });
