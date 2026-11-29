// Atualiza data/filmes.json com os filmes em cartaz e em breve no Brasil,
// marcando se o TMDB tem as palavras-chave de cena durante/após os créditos.
//
// Uso: TMDB_TOKEN=... node scripts/update.mjs
// O token NUNCA deve ser escrito em arquivo. No GitHub ele vem do secret TMDB_TOKEN.

import { writeFile, mkdir, readFile } from "node:fs/promises";

const API = process.env.TMDB_API_BASE || "https://api.themoviedb.org/3";
const TOKEN = process.env.TMDB_TOKEN;
const OUT = process.env.OUT_FILE || "data/filmes.json";
const CONFIRM = process.env.CONFIRM_FILE || "data/confirmacoes.json";

// Palavras-chave do TMDB. Conferimos pelo id e pelo nome, por segurança.
const AFTER = { id: 179430, name: "aftercreditsstinger" };
const DURING = { id: 179431, name: "duringcreditsstinger" };

const MAX_NOW_PAGES = 10;   // em cartaz
const MAX_SOON_PAGES = 3;   // em breve
const DELAY_MS = 250;       // ~4 requisições por segundo, bem abaixo do limite
const RECENT_DAYS = 90;
const MAX_NOW_MOVIES = 60;  // os 60 mais populares em cartaz
const MAX_SOON_MOVIES = 30;     // "em cartaz" = estreou nos últimos 90 dias

if (!TOKEN) {
  console.error("Falta o TMDB_TOKEN (configure o secret no GitHub).");
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function tmdb(path, params = {}) {
  const url = new URL(API + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  for (let attempt = 1; attempt <= 3; attempt++) {
    await sleep(DELAY_MS);
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${TOKEN}`, accept: "application/json" },
    });
    if (res.ok) return res.json();
    if (res.status === 429 || res.status >= 500) {
      await sleep(2000 * attempt);
      continue;
    }
    // Não mostra a URL completa nem cabeçalhos, para nunca vazar nada.
    throw new Error(`TMDB respondeu ${res.status} em ${path}`);
  }
  throw new Error(`TMDB não respondeu depois de 3 tentativas em ${path}`);
}

async function listPages(path, maxPages) {
  const results = [];
  const first = await tmdb(path, { language: "pt-BR", region: "BR", page: 1 });
  results.push(...first.results);
  const total = Math.min(first.total_pages || 1, maxPages);
  for (let page = 2; page <= total; page++) {
    const data = await tmdb(path, { language: "pt-BR", region: "BR", page });
    results.push(...data.results);
  }
  return results;
}

function hasKeyword(keywords, kw) {
  return keywords.some((k) => k.id === kw.id || k.name === kw.name);
}

function englishTitle(details) {
  const tr = details.translations?.translations || [];
  const en =
    tr.find((t) => t.iso_639_1 === "en" && t.iso_3166_1 === "US") ||
    tr.find((t) => t.iso_639_1 === "en");
  return en?.data?.title || (details.original_language === "en" ? details.original_title : "") || details.title;
}

// Confirmações feitas à mão pela Júlia: { "<id do TMDB>": { "filme": "...", "durante": bool, "depois": bool } }
// Elas valem mais que as palavras-chave do TMDB. durante=false e depois=false = "Não tem" (confirmado).
async function loadConfirmations() {
  let raw;
  try {
    raw = await readFile(CONFIRM, "utf8");
  } catch {
    return new Map(); // sem arquivo = sem confirmações
  }
  let json;
  try {
    json = JSON.parse(raw);
  } catch (err) {
    throw new Error(`O arquivo ${CONFIRM} tem um erro de formatação (vírgula, aspas ou chave faltando): ${err.message}`);
  }
  const map = new Map();
  for (const [id, c] of Object.entries(json)) {
    if (!/^\d+$/.test(id)) throw new Error(`Em ${CONFIRM}: "${id}" não é um id do TMDB (só números).`);
    if (typeof c?.durante !== "boolean" || typeof c?.depois !== "boolean") {
      throw new Error(`Em ${CONFIRM}, filme ${id}: "durante" e "depois" precisam ser true ou false.`);
    }
    map.set(Number(id), { during: c.durante, after: c.depois });
  }
  return map;
}

async function main() {
  const confirmations = await loadConfirmations();
  const now = await listPages("/movie/now_playing", MAX_NOW_PAGES);
  const soon = await listPages("/movie/upcoming", MAX_SOON_PAGES);

  // O "em cartaz" do TMDB inclui relançamentos e filmes antigos; ficamos só com
  // estreias recentes para a lista não encher de títulos velhos.
  const day = 24 * 60 * 60 * 1000;
  const today = new Date().toISOString().slice(0, 10);
  const cutoff = new Date(Date.now() - RECENT_DAYS * day).toISOString().slice(0, 10);

  const seen = new Map();
  for (const m of now) {
    if (!seen.has(m.id) && m.release_date && m.release_date >= cutoff) seen.set(m.id, "now");
  }
  for (const m of soon) {
    if (!seen.has(m.id) && m.release_date && m.release_date >= today) seen.set(m.id, "soon");
  }

  const movies = [];
  for (const [id, section] of seen) {
    try {
      const d = await tmdb(`/movie/${id}`, {
        language: "pt-BR",
        append_to_response: "keywords,translations",
      });
      const kws = d.keywords?.keywords || [];
      const c = confirmations.get(id);
      movies.push({
        id,
        section,
        titlePt: d.title,
        titleEn: englishTitle(d),
        poster: d.poster_path || null,
        releaseDate: d.release_date || null,
        popularity: Math.round(d.popularity || 0),
        during: c ? c.during : hasKeyword(kws, DURING),
        after: c ? c.after : hasKeyword(kws, AFTER),
        confirmed: Boolean(c),
      });
    } catch (err) {
      console.warn(`Pulando filme ${id}: ${err.message}`);
    }
  }

  if (movies.length === 0) throw new Error("Nenhum filme encontrado; mantendo o arquivo anterior.");

  // Mais populares primeiro: o carrossel começa pelos filmes que mais gente vai ver.
  movies.sort((a, b) => b.popularity - a.popularity);
  // Filmes confirmados à mão sempre ficam na lista, mesmo fora do top.
  const pick = (section, max) => {
    const list = movies.filter((m) => m.section === section);
    const top = list.slice(0, max);
    return [...top, ...list.slice(max).filter((m) => m.confirmed)];
  };
  const kept = [...pick("now", MAX_NOW_MOVIES), ...pick("soon", MAX_SOON_MOVIES)];
  movies.length = 0;
  movies.push(...kept);

  await mkdir(OUT.split("/").slice(0, -1).join("/") || ".", { recursive: true });
  await writeFile(OUT, JSON.stringify({ updatedAt: new Date().toISOString(), movies }, null, 1) + "\n");
  const used = movies.filter((m) => m.confirmed).length;
  console.log(`OK: ${movies.length} filmes salvos em ${OUT} (${used} de ${confirmations.size} confirmações estão em cartaz/em breve)`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
