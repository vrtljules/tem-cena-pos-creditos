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
    legend: "“Ainda não sabemos” = ninguém marcou no TMDB ainda (não quer dizer que não tem). ✓ = confirmado por nós. Toque no filme para ver ou corrigir no TMDB.",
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
    legend: "“We don't know yet” = no one has tagged it on TMDB yet (it doesn't mean there isn't one). ✓ = confirmed by us. Tap a movie to view or fix it on TMDB.",
    fix: "View or fix on TMDB",
    release: "Release",
    updated: "Updated",
    note: "Data is refreshed 3 times a day and comes from the TMDB community. Movies marked ✓ were confirmed by us. Brand-new releases can take a few days to get tagged.",
    attributionPt: "",
    locale: "en-US",
  },
};

const IMG = "https://image.tmdb.org/t/p/w342";
const $ = (sel) => document.querySelector(sel);

let lang = pickLang();
let section = "now";
let filter = "all";
let data = null;
let loadError = false;

function pickLang() {
  try {
    const saved = localStorage.getItem("lang");
    if (saved === "pt" || saved === "en") return saved;
  } catch (e) { /* storage indisponível */ }
  return (navigator.language || "pt").toLowerCase().startsWith("pt") ? "pt" : "en";
}

const normalize = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString(TEXT[lang].locale, {
    dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo",
  });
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

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

function visibleMovies() {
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
  $("#legend").textContent = t.legend;
  $("#note").textContent = t.note;
  $("#attribution-pt").textContent = t.attributionPt;
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  document.querySelectorAll(".pills button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.section === section)));
  document.querySelectorAll(".filters button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
  $("#updated").textContent = data?.updatedAt ? `${t.updated} ${formatDate(data.updatedAt)}` : "";
}

function renderGrid() {
  const t = TEXT[lang];
  const grid = $("#grid");
  const status = $("#status");
  grid.replaceChildren();

  if (loadError) { status.textContent = t.error; return; }
  if (!data) { status.textContent = t.loading; return; }
  if (!data.movies?.length) { status.textContent = t.noData; return; }

  const movies = visibleMovies();
  status.textContent = movies.length ? "" : t.empty;

  for (const m of movies) {
    const title = titleOf(m);
    const li = el("li", { class: "tile" });
    const a = el("a", {
      href: `https://www.themoviedb.org/movie/${encodeURIComponent(m.id)}`,
      target: "_blank", rel: "noopener",
      "aria-label": `${title}: ${labelOf(m)}. ${t.fix}`,
    });
    const poster = el("div", { class: "poster" });
    if (m.poster) poster.append(el("img", { src: IMG + m.poster, alt: "", loading: "lazy" }));
    else poster.append(el("span", { class: "no-img" }, title));
    if (m.confirmed) poster.append(el("span", { class: "ok", title: t.confirmed }, "✓"));
    a.append(poster, el("h3", {}, title), el("span", { class: `chip ${kindOf(m)}` }, labelOf(m)));
    li.append(a);
    grid.append(li);
  }
}

function render() { renderStatic(); renderGrid(); }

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

$("#search").addEventListener("input", renderGrid);

render();

fetch("data/filmes.json", { cache: "no-cache" })
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((json) => { data = json; render(); })
  .catch(() => { loadError = true; render(); });
