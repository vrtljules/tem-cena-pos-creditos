const TEXT = {
  pt: {
    title: "Tem cena pós-créditos?",
    subtitle: "Descubra se vale ficar na sala até o fim dos créditos.",
    search: "Busque o filme…",
    now: "Em cartaz",
    soon: "Em breve",
    loading: "Carregando filmes…",
    empty: "Nenhum filme encontrado.",
    noData: "Os dados ainda estão sendo preparados. Volte em algumas horas.",
    error: "Não foi possível carregar os filmes agora.",
    both: "Tem cena durante e depois dos créditos",
    after: "Tem cena pós-créditos: fique até o fim",
    during: "Tem cena durante os créditos",
    unknown: "Ainda não sabemos",
    unknownHint: "Ninguém marcou cena extra no TMDB ainda. Isso não quer dizer que não tem.",
    fix: "Ver ou corrigir no TMDB",
    release: "Estreia",
    updated: "Atualizado em",
    note: "Os dados são atualizados 3 vezes por dia e vêm da comunidade do TMDB. Filmes que acabaram de estrear podem levar alguns dias para ter a informação.",
    attributionPt: "Este site usa o TMDB e as APIs do TMDB, mas não é endossado, certificado ou aprovado pelo TMDB.",
    locale: "pt-BR",
  },
  en: {
    title: "Is there a post-credits scene?",
    subtitle: "Find out if it's worth staying until the credits end.",
    search: "Search for a movie…",
    now: "In theaters",
    soon: "Coming soon",
    loading: "Loading movies…",
    empty: "No movies found.",
    noData: "The data is still being prepared. Check back in a few hours.",
    error: "Couldn't load the movies right now.",
    both: "Scenes during and after the credits",
    after: "Post-credits scene: stay until the end",
    during: "Scene during the credits",
    unknown: "We don't know yet",
    unknownHint: "No one has tagged an extra scene on TMDB yet. That doesn't mean there isn't one.",
    fix: "View or fix on TMDB",
    release: "Release",
    updated: "Updated",
    note: "Data is refreshed 3 times a day and comes from the TMDB community. Brand-new releases can take a few days to get tagged.",
    attributionPt: "",
    locale: "en-US",
  },
};

const IMG = "https://image.tmdb.org/t/p/w185";
const $ = (sel) => document.querySelector(sel);

let lang = pickLang();
let section = "now";
let data = null;
let loadError = false;

function pickLang() {
  try {
    const saved = localStorage.getItem("lang");
    if (saved === "pt" || saved === "en") return saved;
  } catch (e) { /* storage indisponível */ }
  return (navigator.language || "pt").toLowerCase().startsWith("pt") ? "pt" : "en";
}

function normalize(s) {
  return (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

function formatDate(iso, withTime) {
  if (!iso) return "";
  const t = TEXT[lang];
  const d = withTime ? new Date(iso) : new Date(iso + "T12:00:00");
  const opts = withTime
    ? { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }
    : { day: "2-digit", month: "2-digit", year: "numeric" };
  return d.toLocaleString(t.locale, opts);
}

function badgeFor(m) {
  const t = TEXT[lang];
  if (m.during && m.after) return ["yes", t.both];
  if (m.after) return ["yes", t.after];
  if (m.during) return ["during", t.during];
  return ["unknown", t.unknown];
}

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderStatic() {
  const t = TEXT[lang];
  document.documentElement.lang = t.locale;
  document.title = t.title;
  $("#title").textContent = t.title;
  $("#subtitle").textContent = t.subtitle;
  $("#search").placeholder = t.search;
  $("#search").setAttribute("aria-label", t.search);
  $("#tab-now").textContent = t.now;
  $("#tab-soon").textContent = t.soon;
  $("#note").textContent = t.note;
  $("#attribution-pt").textContent = t.attributionPt;
  document.querySelectorAll(".lang button").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  document.querySelectorAll(".tabs button").forEach((b) =>
    b.setAttribute("aria-selected", String(b.dataset.section === section)));
  $("#updated").textContent = data?.updatedAt ? `${t.updated} ${formatDate(data.updatedAt, true)}` : "";
}

function renderList() {
  const t = TEXT[lang];
  const list = $("#list");
  const status = $("#status");
  list.replaceChildren();

  if (loadError) { status.textContent = t.error; return; }
  if (!data) { status.textContent = t.loading; return; }
  if (!data.movies?.length) { status.textContent = t.noData; return; }

  const q = normalize($("#search").value);
  const movies = data.movies.filter((m) => {
    if (q) return normalize(m.titlePt).includes(q) || normalize(m.titleEn).includes(q);
    return m.section === section;
  });

  status.textContent = movies.length ? "" : t.empty;

  for (const m of movies) {
    const title = lang === "en" ? (m.titleEn || m.titlePt) : (m.titlePt || m.titleEn);
    const other = lang === "en" ? m.titlePt : m.titleEn;
    const [kind, label] = badgeFor(m);

    const li = el("li", { class: "card" });
    const img = el("img", {
      class: "poster", loading: "lazy", alt: "",
      src: m.poster ? IMG + m.poster : "data:image/gif;base64,R0lGODlhAQABAAAAACw=",
    });
    const body = el("div");
    body.append(el("h2", {}, title));
    const metaParts = [];
    if (other && normalize(other) !== normalize(title)) metaParts.push(other);
    if (m.releaseDate) metaParts.push(`${t.release}: ${formatDate(m.releaseDate)}`);
    body.append(el("p", { class: "meta" }, metaParts.join(" · ")));
    body.append(el("span", { class: `badge ${kind}` }, label));

    const hint = el("p", { class: "hint" });
    if (kind === "unknown") hint.append(document.createTextNode(t.unknownHint + " "));
    const link = el("a", {
      href: `https://www.themoviedb.org/movie/${encodeURIComponent(m.id)}`,
      target: "_blank", rel: "noopener",
    }, t.fix);
    hint.append(link);
    body.append(hint);

    li.append(img, body);
    list.append(li);
  }
}

function render() { renderStatic(); renderList(); }

document.querySelectorAll(".lang button").forEach((b) =>
  b.addEventListener("click", () => {
    lang = b.dataset.lang;
    try { localStorage.setItem("lang", lang); } catch (e) { /* ok */ }
    render();
  }));

document.querySelectorAll(".tabs button").forEach((b) =>
  b.addEventListener("click", () => {
    section = b.dataset.section;
    $("#search").value = "";
    render();
  }));

$("#search").addEventListener("input", renderList);

render();

fetch("data/filmes.json", { cache: "no-cache" })
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((json) => { data = json; render(); })
  .catch(() => { loadError = true; render(); });
