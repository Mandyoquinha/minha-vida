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
function crimePego(crimeNome) {
  const leisBase = DATA.leisPorPais[S.pais] || { penaMul: 1, sonega: 0.1, notas: [] };
  /* em eras de repressão (ditadura, Estado Novo, partido único) a pena é mais dura */
  const rep = typeof repressaoAtual === "function" ? repressaoAtual() : null;
  const leis = rep ? { ...leisBase, penaMul: leisBase.penaMul * 1.3, sonega: Math.max(0.02, leisBase.sonega - 0.05) } : leisBase;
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
  const crime = crimeNome || "um crime";
  const grave = S.job && S.job.ilegal ? ri(1, 6) : ri(1, 3);
  const nota = (leis.notas || []).length ? leis.notas[ri(0, leis.notas.length - 1)] : "";
  const custoAdv = Math.round(60000 * S.custos * leis.penaMul);

  const condenar = (anos, defesa, texto) => {
    anos = Math.max(1, Math.round(anos));
    S.registro = true;
    S.job = null;
    S.job2 = null;
    S.prisao = { restante: anos, total: anos };
    S.julgamento = { ano: S.ano, crime, defesa, anos, texto };
    addStat("happy", -20);
    S.karma = clamp(S.karma - 12, 0, 100);
    garantirPessoas("celula", 4);
    log(`⚖️ <b>${anos} ano(s) de prisão</b> por ${crime}. ${texto}`, "crime");
    UI.renderAll(); persist();
  };

  /* menor de idade: medida socioeducativa curta, sem tribunal interativo */
  if (S.idade < 18) {
    condenar(1, "medida socioeducativa (menor de idade)", "Seus pais assinaram tudo em silêncio no carro de volta.");
    UI.closeSheet();
    return;
  }

  const ev = {
    id: "julgamento", icone: "⚖️", titulo: "O tribunal de " + (S.cidade ? S.cidade.nome : S.paisNome),
    texto: `Você foi preso(a) por <b>${crime}</b> em ${S.paisNome}, ${S.ano}. ${nota} A defesa é sua decisão — e cada caminho muda a pena.${rep ? ` O país vive <b>${rep.nome}</b> (${rep.nota}): a lei da época pesa mais.` : ""}`,
    opts: [
      { t: "Advogado particular", i: "💼", s: `${money(custoAdv)} · defesa de verdade, pena menor`, custo: custoAdv, fx: () => {
          pay(custoAdv);
          condenar(grave * leis.penaMul * rf(0.4, 0.75), "advogado particular contratado", "A defesa montou tese, trouxe testemunha e o juiz caiu no argumento.");
          return { stats: {} };
        } },
      { t: "Defensor público (grátis)", i: "🏛️", fx: () => {
          condenar(grave * leis.penaMul * rf(0.8, 1.1), "defensor público", "O defensor fez o que deu — mas a fila é longa e a tese, curta.");
          return { stats: {} };
        } },
      { t: "Tentar 'resolver' nos bastidores", i: "💸", chance: clamp(leis.sonega + 0.12 - (S.registro ? 0.05 : 0), 0.02, 0.5),
        drama: (ok) => ok ? "💸 A brecha funcionou: o processo morreu na gaveta." : "💸 Quem você tentou subornar virou delator — e te entregou de graça.",
        fx: () => {
          const multa = Math.round(grave * 9000 * S.custos * leis.penaMul);
          S.money = Math.max(-50000, S.money - multa);
          S.registro = true;
          S.karma = clamp(S.karma - 4, 0, 100);
          S.julgamento = { ano: S.ano, crime, defesa: "'multa administrativa' nos bastidores", anos: 0, texto: `Processo arquivado na gaveta por <b>${money(multa)}</b>. Na ficha, o registro ficou.` };
          addStat("happy", -6);
          log(`💸 Deu para resolver sem cadeia: <b>${money(multa)}</b> e um processo arquivado. ${nota}`, "warn");
          UI.renderAll(); persist();
          return { stats: {} };
        },
        fail: () => {
          condenar(grave * leis.penaMul * rf(1, 2.2) + 2, "tentativa de suborno fracassada", "O suborno vazou e virou agravante: a pena veio com juros.");
          return { stats: {} };
        } },
      { t: "Charme no tribunal", i: "😏", s: "Só para maiores — abre portas e fecha portas", chance: () => clamp(0.25 + S.stats.looks / 300, 0.05, 0.6),
        drama: (ok) => ok ? "😏 A sala inteira virou o seu lado: a pena caiu antes do martelo." : "😏 O charme virou escândalo — e escândalo virou pena extra.",
        fx: () => {
          condenar(grave * leis.penaMul * rf(0.5, 0.9), "charmê público no tribunal", "Você transformou a audiência em torcida — e a torcida pesou na sentença.");
          return { stats: {} };
        },
        fail: () => {
          condenar(grave * leis.penaMul * rf(1.1, 2.2) + 2, "charmê fracassado", "O escândalo tomou o noticiário — e o juiz, o lado oposto.");
          return { stats: {} };
        } },
      { t: "Cooperar com a acusação", i: "📞", fx: () => {
          flag("delator", true);
          S.karma = clamp(S.karma - 15, 0, 100);
          condenar(grave * leis.penaMul * rf(0.5, 1.1) * 0.5, "colaboração com a acusação", "Você entregou nomes — a pena encolheu, mas a rua parou de te chamar pelo nome.");
          return { stats: {} };
        } }
    ]
  };
  UI.closeSheet();
  setTimeout(() => UI.event(ev, () => { UI.renderAll(); persist(); }), 40);
}
