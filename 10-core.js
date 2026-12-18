/* ============================================================
   1. Núcleo: utilitários, estado, persistência
   ============================================================ */
"use strict";

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

let seed = Date.now() % 2147483647;
function rnd() { seed = (seed * 48271) % 2147483647; return (seed - 1) / 2147483646; }
function ri(a, b) { return Math.floor(rnd() * (b - a + 1)) + a; }
function rf(a, b) { return rnd() * (b - a) + a; }
function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
function chance(p) { return rnd() < p; }
function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function some(arr, n) { return shuffle(arr).slice(0, n); }
function wpick(items) { // [{w:number, ...}]
  const tot = items.reduce((s, i) => s + (i.w || 1), 0);
  let r = rnd() * tot;
  for (const it of items) { r -= (it.w || 1); if (r <= 0) return it; }
  return items[items.length - 1];
}
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
/* Todo dinheiro é guardado numa base única; a tela mostra a moeda real do país. */
function moedaAtual() {
  const p = DATA.paises.find(x => x.k === (S ? S.pais : "br"));
  return (p && p.moeda) || { s: "R$", t: 1, d: 2 };
}
function money(n) {
  const m = moedaAtual();
  const neg = n < 0; const a = Math.abs(n) * (m.t || 1);
  const dec = m.d == null ? 2 : m.d;
  const limpar = x => x.replace(/\.?0+$/, "").replace(".", ",");
  let s;
  if (a >= 1e9) s = limpar((a / 1e9).toFixed(a >= 1e10 ? 1 : dec)) + " bi";
  else if (a >= 1e6) s = limpar((a / 1e6).toFixed(a >= 1e7 ? 1 : dec)) + " mi";
  else if (dec === 0) s = Math.round(a).toLocaleString("pt-BR");
  else s = a.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: dec });
  return (neg ? "-" : "") + m.s + " " + s;
}
function pct(n) { return Math.round(n) + "%"; }
/* ---------- estado global ---------- */
const SAVE_KEY = "minhavida.save.v1";
const LEGACY_KEY = "minhavida.legacy.v1";

let S = null;          // vida atual
let LEG = load(LEGACY_KEY) || { lives: [], unlocked: [], coin: 0, stats: { lives: 0, best: 0, deaths: {} } };

function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
function persist() { if (S && S.phase !== "title") save(SAVE_KEY, S); }

/* Um save antigo pode não ter campos que o motor passou a exigir. */
function garantir(s) {
  const listas = ["rels", "bens", "log", "eventosVistos", "paisesVividos", "carreirasFeitas", "blacklist", "tracos"];
  for (const k of listas) if (!Array.isArray(s[k])) s[k] = [];
  if (!s.paisesVividos.length) s.paisesVividos = [s.pais];
  const objetos = ["flags", "usedActs", "crimesFeitos"];
  for (const k of objetos) if (!s[k] || typeof s[k] !== "object") s[k] = {};
  if (typeof s.viagens !== "number") s.viagens = 0;
  if (typeof s.netWorthBefore35 !== "number") s.netWorthBefore35 = 0;
  if (!s.edu || typeof s.edu !== "object") s.edu = { etapa: "formado", notas: 50, diploma: 1, pos: [] };
  if (!Array.isArray(s.edu.pos)) s.edu.pos = [];
  if (!s.stats || typeof s.stats !== "object") s.stats = { happy: 50, health: 60, smarts: 50, looks: 50 };
  for (const k of STAT_KEYS) if (typeof s.stats[k] !== "number") s.stats[k] = 50;
  if (typeof s.fertilidade !== "number") s.fertilidade = 1;
  if (!s.sexualidade) s.sexualidade = "hetero";
  if (s.cidade === undefined) s.cidade = null;
  if (!s.roupa) s.roupa = "casual";
  if (!s.cabelo) s.cabelo = "escuro";
  if (!Array.isArray(s.pessoas)) s.pessoas = [];
  if (!s.social || typeof s.social !== "object") s.social = { seguidores: 0, posts: [], ultimoPost: -99 };
  if (!Array.isArray(s.social.posts)) s.social.posts = [];
  if (!s.repAno || typeof s.repAno !== "object") s.repAno = {};
  if (!Array.isArray(LEG.lives)) LEG.lives = [];
  if (!Array.isArray(LEG.unlocked)) LEG.unlocked = [];
  if (!LEG.stats) LEG.stats = { lives: 0, best: 0, deaths: {} };
  return s;
}

/* ---------- preferências de exibição ---------- */
const OPTS_KEY = "minhavida.opts.v1";
let ANIM = true;
function aplicarAnim() {
  document.body.classList.toggle("noanim", !ANIM);
  save(OPTS_KEY, { anim: ANIM });
}

/* ---------- atributos ---------- */
const STAT_KEYS = ["health", "happy", "smarts", "looks"];
const STAT_META = {
  health: { icon: "💪", label: "Saúde" },
  happy: { icon: "😄", label: "Felicidade" },
  smarts: { icon: "🧠", label: "Inteligência" },
  looks: { icon: "✨", label: "Aparência" }
};
/* A barra de Saúde mede corpo, energia e preparo físico — o jogo não tem doenças. */

function stat(k) { return Math.round(S.stats[k]); }
function addStat(k, d, silent) {
  if (!d) return 0;
  const before = S.stats[k];
  S.stats[k] = clamp(before + d, 0, 100);
  const real = S.stats[k] - before;
  if (!silent && real) UI.delta(k, real);
  return real;
}
function addStats(obj, silent) { for (const k in obj) { if (STAT_KEYS.includes(k)) addStat(k, obj[k], silent); } }
function addMoney(n) { S.money += n; if (S.money < -500000) S.money = -500000; }
function canAfford(n) { return S.money >= n; }
function pay(n) { if (S.money < n) return false; S.money -= n; return true; }
function flag(k, v) { if (v === undefined) return !!S.flags[k]; S.flags[k] = v; }
function hasTrait(t) { return (S.tracos || []).includes(t); }
function fameLevel() {
  const f = S.fame;
  if (f >= 95) return "Ícone mundial";
  if (f >= 80) return "Celebridade";
  if (f >= 60) return "Famoso";
  if (f >= 35) return "Reconhecido";
  if (f >= 15) return "Local";
  return "Anônimo";
}
function karmaLabel() {
  const k = S.karma;
  if (k >= 80) return "Alma generosa";
  if (k >= 60) return "Confiável";
  if (k >= 40) return "Neutro";
  if (k >= 20) return "Desconfiado";
  return "Perigoso";
}
function netWorth() {
  let n = S.money;
  for (const a of S.bens) n += a.value - (a.debt || 0);
  return n;
}
function ageLabel(a) {
  if (a < 2) return "bebê";
  if (a < 10) return "criança";
  if (a < 13) return "pré-adolescente";
  if (a < 18) return "adolescente";
  if (a < 25) return "jovem adulto";
  if (a < 50) return "adulto";
  if (a < 65) return "meia-idade";
  return "idoso";
}
