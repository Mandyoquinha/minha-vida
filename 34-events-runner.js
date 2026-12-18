/* ============================================================
   6. Sistema de eventos (popups com escolhas)
   ============================================================ */
function karmaBias(ev) {
  if (!ev.karma) return 1;
  const d = Math.abs((S.karma) - ev.karma);
  return clamp(1.6 - d / 45, 0.15, 1.6);
}

function eventosDoAno() {
  const pool = [];
  for (const ev of DATA.eventos) {
    if (S.idade < (ev.min || 0) || S.idade > (ev.max == null ? 130 : ev.max)) continue;
    if (S.prisao && !ev.prisioneiro) continue;
    if (ev.once && S.eventosVistos.includes(ev.id) && !ev.repeat) continue;
    if (!ev.once && (S.eventosVistos.filter(x => x === ev.id).length || 0) >= (ev.rep || 1) && !ev.repeat) continue;
    if (ev.cond && !safeCond(ev)) continue;
    if (ev.exige && !requisito(ev.exige)) continue;
    pool.push({ ...ev, w: (ev.w || 3) * karmaBias(ev) });
  }
  const out = [];
  const n = pool.length > 3 ? ri(1, 3) : pool.length;
  const bag = pool.slice();
  for (let i = 0; i < n && bag.length; i++) {
    const chosen = wpick(bag);
    bag.splice(bag.indexOf(chosen), 1);
    out.push(chosen);
    S.eventosVistos.push(chosen.id);
  }
  return out;
}

function safeCond(ev) { try { return !!ev.cond(S); } catch (e) { return false; } }

function requisito(r) {
  if (!r) return true;
  for (const k in r) {
    if (STAT_KEYS.includes(k) && S.stats[k] < r[k]) return false;
    if (k === "edu" && S.edu.diploma < r.edu) return false;
    if (k === "age" && S.idade < r.age) return false;
    if (k === "money" && S.money < r.money) return false;
    if (k === "job" && (!S.job || S.job.k !== r.job)) return false;
    if (k === "fame" && S.fame < r.fame) return false;
    if (k === "flag" && !flag(r.flag)) return false;
    if (k === "par" && !S.rels.some(x => x.vivo && (x.kind === "par" || x.meta.casado))) return false;
    if (k === "semPar" && S.rels.some(x => x.vivo && x.kind === "par")) return false;
    if (k === "filho" && !S.rels.some(x => x.vivo && x.kind === "filho")) return false;
  }
  return true;
}

function showNextEvent(list, done) {
  if (!S || S.phase !== "alive") return;
  if (!list || !list.length) return done && done();
  const ev = list[0];
  const resto = list.slice(1);
  UI.event(ev, () => showNextEvent(resto, done));
}

/* Resolve a escolha do jogador. Contrato do fx: objeto PLANO
   { stats:{...}, money, fame, karma, flags, rels, notas, perf, job, death, causa, text, k, next } */
/* `after` continua a fila de eventos do ano (encadeamento seguro). */
function resolveOption(ev, o, after) {
  let res;
  const antes = S.log.length;
  if (o.chance != null) {
    let p = typeof o.chance === "function" ? o.chance(S) : o.chance;
    if (o.attr) {
      const v = S.stats[o.attr];
      p += (v - (o.dc || 50)) / 130;
      if (o.attr === "health" && hasTrait("obstinado")) p += 0.05;
      if (hasTrait("atrevido") && p < 0.9) p += 0.06;
    }
    if (o.karmaHelps) p += (S.karma - 50) / 300;
    const ok = chance(clamp(p, 0.02, 0.97));
    res = ok ? (o.fx || o.ok) : (o.fail || o.fx);
    if (o.drama) log(o.drama(ok, S), o.tipoK || (ok ? "good" : "bad"));
    if (o.result) res = o.result(ok, S, res);
  } else {
    res = o.fx;
  }
  if (typeof res === "function") res = res(S, ev);
  if (!res) res = {};
  if (res.fx) applyFx(res.fx);
  applyFx(res);
  if (res.text) log(res.text, res.k || o.k || "warn");
  if (S.log.length === antes && !res.text) {
    log(`${o.i || "▫️"} Você escolheu: <b>${o.t}</b>.`, o.tipoK || "warn");
  }
  if (res.death) { UI.closeEvent(); die(res.causa || "acidente", res.deathText); return "dead"; }
  if (ev.once) flag("ev_" + ev.id, true);
  if (res.next) { UI.closeEvent(); setTimeout(() => UI.event(res.next, res.afterDone || after || (() => { })), 260); return "chain"; }
  return true;
}

/* Utilitários usados pelos eventos */
function addRel(r) { S.rels.push(r); }
function novoAmigo() {
  const p = DATA.paises.find(x => x.k === S.pais);
  const sexo = chance(0.5) ? "mulher" : "homem";
  const nome = pick((sexo === "mulher" ? p.f : p.m) || p.m) + " " + pick(p.sob);
  return mk("amigo", "Amigo(a)", nome, S.idade + ri(-2, 3), 40 + ri(0, 40), sexo);
}
function sexoAlvo() {
  const o = S.sexualidade || "hetero";
  if (o === "bi") return chance(0.5) ? "mulher" : "homem";
  if (o === "homem") return "homem";
  if (o === "mulher") return "mulher";
  return S.genero === "m" ? "mulher" : "homem";
}
function pretendente(preferido) {
  const p = DATA.paises.find(x => x.k === S.pais);
  const sexo = preferido || sexoAlvo();
  const looks = clamp(S.stats.looks + ri(-25, 22), 1, 100);
  const nome = pick((sexo === "mulher" ? p.f : p.m) || p.m) + " " + pick(p.sob);
  return {
    key: "par_" + Math.floor(rnd() * 100000), kind: "par", rotulo: "Namorado(a)", nome,
    idade: S.idade + ri(-4, 5), rel: 45 + ri(0, 35), vivo: true, sexo,
    prof: pick(DATA.ocupasPai.concat(DATA.ocupasMae)),
    meta: { looks, dinheiro: ri(0, 3) * 1000 * p.custos, casado: false, filhos: 0 }
  };
}
function crimePego() {
  const leis = DATA.leisPorPais[S.pais] || { penaMul: 1, sonega: 0.1, notas: [] };
  /* criança: sem cadeia — os pais são chamados e a vergonha é da casa */
  if (S.idade < 14) {
    log("🚨 Um guarda te abordou e te levou até a delegacia. Seus pais chegaram vermelhos de vergonha e te levaram para casa no ombro, como se você tivesse 3 anos de novo.", "crime");
    addStat("happy", -10);
    S.karma = clamp(S.karma - 8, 0, 100);
    S.rels.forEach(r => { if (["mae", "pai"].includes(r.kind)) r.rel = clamp(r.rel - 6, 0, 100); });
    flag("pegoCrianca", true);
    UI.closeSheet();
    return;
  }
  const menor = S.idade < 18;
  const grave = S.job && S.job.ilegal ? ri(1, 6) : ri(1, 3);
  const adv = S.money > 60000 * S.custos;
  let anos = Math.max(1, Math.round(grave * leis.penaMul * (adv ? rf(0.4, 0.9) : rf(1, 2.2))));
  if (menor) anos = 1;
  /* em alguns países dá para "resolver" com propina ou brecha — com risco de piorar */
  const escapat = chance(clamp(leis.sonega + (adv ? 0.22 : 0) - (S.registro ? 0.08 : 0), 0.02, 0.55));
  if (escapat && !menor && chance(0.85)) {
    const multa = Math.round(grave * 9000 * S.custos * leis.penaMul);
    S.money = Math.max(-50000, S.money - multa);
    log(`💸 Diferente do que você esperava, em <b>${S.paisNome}</b> deu para resolver: uma "multa administrativa" de <b>${money(multa)}</b> e um processo arquivado na gaveta. ${leis.notas[0] || ""}`, "warn");
    addStat("happy", -6);
    S.karma = clamp(S.karma - 4, 0, 100);
    UI.closeSheet();
    return;
  }
  log(menor
    ? `🚨 A polícia te pegou. Menor de idade: <b>1 ano de medida socioeducativa</b>. Seus pais assinaram tudo em silêncio no carro de volta.`
    : `🚨 A polícia te pegou. ${adv ? "Seu advogado caro trabalhou" : "Defensor público sem recursos"} — <b>${anos} ano(s) de prisão</b> nas leis de ${S.paisNome}. ${leis.notas[ri(0, (leis.notas || []).length - 1)] || ""}`, "crime");
  addStat("happy", -20);
  S.karma = clamp(S.karma - 12, 0, 100);
  S.registro = true;
  S.job = null;
  S.prisao = { restante: anos, total: anos };
  UI.closeSheet();
}
