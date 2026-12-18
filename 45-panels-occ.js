/* ============================================================
   8. Painéis (abas)
   ============================================================ */
const PANELS = {};
function ago(k) { return (S.usedActs || (S.usedActs = {}))[k]; }
function spend(k, n) { const u = S.usedActs || (S.usedActs = {}); u[k] = (u[k] || 0) + (n || 1); }
function freeAct(k) { return !(S.usedActs || {})[k]; }

/* ---------------- OCUPAÇÕES ---------------- */
PANELS.occ = function () {
  const itens = [];
  const e = S.edu;

  if (S.prisao) {
    const celulas = (S.pessoas || []).filter(p => p.tag === "celula" && p.vivo);
    const itensPrisao = [
        { sec: "Cumprindo pena" },
        { i: "🏋️", t: "Malhar no pátio", s: "+Saúde, +respeito dos detentos", r: "1x/ano", disabled: !!ago("prisaoGym"), on: () => { spend("prisaoGym"); addStat("health", ri(4, 8)); if (chance(0.2)) log("👊 Você ganhou respeito no bloco. Ninguém mais te incomoda.", "crime"); else log("🏋️ Treino pesado atrás das grades.", "warn"); UI.closeSheet(); } },
        { i: "📚", t: "Estudar na biblioteca da cadeia", s: "+Inteligência", r: "1x/ano", disabled: !!ago("prisaoStudy"), on: () => { spend("prisaoStudy"); addStat("smarts", ri(3, 7)); log("📖 Você terminou um curso pelo programa da prisão.", "school"); UI.closeSheet(); } },
        { i: "🧱", t: "Tentar fugir", s: "Quase nunca dá certo", r: "Risco alto", on: () => {
          const ok = chance(0.06 + S.stats.smarts / 900);
          if (ok) { log("🚁 Você escapou pelo muro dos fundos. Agora é um fugitivo.", "crime"); S.prisao = null; S.fugitivo = true; addStat("happy", 10); }
          else { S.prisao.restante += 2; addStat("happy", -12); log("🚨 Pegaram você no corredor. <b>+2 anos</b> de pena.", "bad"); }
          UI.closeSheet(); } },
        { i: "✍️", t: "Trabalho interno", s: "Pouco dinheiro, mas o tempo rende", r: "1x/ano", disabled: !!ago("prisaoTrab"), on: () => { spend("prisaoTrab"); addMoney(600); addStat("happy", -2); addStat("smarts", 1); log("🧹 Você faxina os banheiros por migalhas e ganha dias de boa conduta.", "warn"); UI.closeSheet(); } }
    ];
    if (S.julgamento) itensPrisao.push({ sec: "⚖️ Seu caso" }, { i: "⚖️", t: "Ver a ata do julgamento", s: "O que aconteceu e como foi defendido", r: "ata", on: () => UI.go("julgamento") });
    if (!ago("apelacao" + S.ano)) {
      itensPrisao.push({ i: "🏛️", t: "Apelação pelo defensor público", s: "Grátis, mas a chance é pequena", r: "1x/ano", on: () => {
        spend("apelacao" + S.ano);
        if (chance(0.18)) { S.prisao.restante = Math.max(0, S.prisao.restante - 1); log("🏛️ A apelação pública arrancou <b>1 ano</b> da pena. A fila andou — dessa vez.", "good"); }
        else { log("🏛️ 'Negado e mantido.' O defensor público leu a decisão e o pátio ficou em silêncio.", "bad"); }
        UI.closeSheet(); UI.renderAll(); persist();
      } });
      const custoApel = Math.round(40000 * S.custos);
      itensPrisao.push({ i: "💼", t: "Contratar advogado de apelação", s: "Defesa de verdade contra a sentença", r: `~${money(custoApel)} · 1x/ano`, on: () => {
        if (!pay(custoApel)) return UI.toast("O advogado de apelação custa " + money(custoApel) + ".");
        spend("apelacao" + S.ano);
        if (chance(0.45)) { const corta = ri(1, 2); S.prisao.restante = Math.max(0, S.prisao.restante - corta); log(`💼 O advogado particular desmontou pontos do processo: <b>-${corta} ano(s)</b> da pena.`, "good"); }
        else log("💼 O dinheiro comprou uma defesa cara — e uma negativa educada. A pena segue intacta.", "bad");
        UI.closeSheet(); UI.renderAll(); persist();
      } });
    }
    if (celulas.length) {
      itensPrisao.push({ sec: "🧱 Companhia de celula" });
      for (const c of celulas) {
        const pn = c.nome.split(" ")[0];
        itensPrisao.push({ i: "🧱", t: pn, s: `${c.idade} anos · ${c.mem.favor > 0 ? "te deve um favor" : c.mem.rancor > 0 ? "guarda rancor de você" : "ainda te observa"}`, r: "conviver", disabled: !!ago("cela" + c.key), on: () => {
          spend("cela" + c.key);
          const acao = ri(1, 3);
          if (acao === 1) { c.mem.favor++; addStat("happy", ri(2, 5)); log(`🧱 Você e ${esc(pn)} dividiram o fim de dia em conversa. Na cadeia, atenção vale mais que ouro.`, "good"); }
          else if (acao === 2) { c.mem.favor += 2; addStat("happy", ri(3, 6)); log(`🧱 Você dividiu sua comida com ${esc(pn)}. Ele não esqueceu — e na celula, quem não esquece, protege.`, "love"); }
          else {
            if (chance(0.45)) { c.mem.rancor += 2; addStat("happy", -4); log(`🧱 Você provocou ${esc(pn)} no corredor. Ele guardou a frase — e guardou o rosto.`, "bad"); if (c.mem.rancor >= 3 && chance(0.5)) { inimigoDoNpc(c); log(`🩸 ${esc(pn)} virou seu inimigo formal — e a cadeia tem memória longa.`, "bad"); } }
            else { addStat("happy", ri(2, 4)); log(`🧱 Você provocou ${esc(pn)} e ele riu. Briga de celula às vezes vira amizade de celula.`, "warn"); }
          }
          UI.closeSheet(); UI.renderAll(); persist();
        } });
      }
    }
    return {
      titulo: "🔒 Na prisão", sub: `${S.prisao.restante} ano(s) restante(s) de ${S.prisao.total}`,
      itens: itensPrisao
    };
  }

  if (S.idade < 19 || e.curso) itens.push({ hint: "🎓 Notas, Encceja, vestibular e matrícula ficam na aba <b>🎓 Escola</b>." });

  // ---- trabalho atual ----
  if (S.job) {
    const j = S.job;
    itens.push({ sec: "💼 " + j.nome });
    itens.push({ i: j.icone, t: `${j.nome} · ${j.nivel + 1}/${j.niveis.length}`, s: `${money(j.salario)}/mês · ${j.anos} ano(s) · chefe ${j.chefe.nome.split(" ")[0]} (${j.chefe.cool > 55 ? "tranquilo" : "durão"})`, r: `Desempenho ${Math.round(j.perf)}%`, disabled: true });
    itens.push({ i: "🔨", t: "Trabalhar mais", s: "+Desempenho, -Felicidade", r: "1x/ano", disabled: !!ago("trab"), on: () => { trabalhoMais(); } });
    itens.push({ i: "📈", t: "Pedir aumento", s: "Pode sair pela culatra", r: `${clamp(Math.round((28 + (j.perf - 45) * 0.7 + (j.chefe.cool - 50) * 0.3)), 5, 90)}%`, on: pedirAumento });
    itens.push({ i: "🪑", t: "Clima com colegas", s: `Popularidade ${Math.round(j.pop)}%`, r: "ver", on: () => UI.go("colegas") });
    itens.push({ i: "⏱️", t: "Ajustar jornada", s: `${j.hrs}h por semana`, r: "mudar", on: () => UI.go("horas") });
    if (S.idade >= 62) itens.push({ i: "🏖️", t: "Aposentar", s: "Pensão proporcional ao último salário", r: "Irreversível", on: () => UI.confirm("Aposentar-se?", `Você receberia ${money(Math.round(j.salario * (0.55 + Math.min(0.35, j.anos * 0.02))))} por mês.`, () => { aposentar(); }) });
    itens.push({ i: "🚪", t: "Pedir demissão", s: "Sem direito a multa, mas você fica livre", r: "Livre", on: () => UI.confirm("Renunciar ao cargo?", "Você perde o salário imediato.", () => { log(`📄 Você pediu demissão de ${S.job.nome}.`, "warn"); S.job = null; addStat("happy", ri(-4, 8)); UI.closeSheet(); }) });
  } else if (S.aposentado) {
    itens.push({ sec: "🏖️ Aposentadoria" });
    itens.push({ i: "🌅", t: "Pensão mensal", s: "Você não trabalha mais", r: money(S.pensao || 0) + "/mês", disabled: true });
    if (S.idade >= 50) itens.push({ i: "💼", t: "Voltar a trabalhar", s: "Cancela a pensão", on: () => { S.aposentado = false; S.pensao = 0; log("👔 Você voltou ao mercado de trabalho. Adeus pensão.", "warn"); UI.closeSheet(); } });
  } else if (S.idade >= 14) {
    itens.push({ sec: "💼 Procurar emprego" });
    if (S.idade < 16) {
      itens.push({ i: "🧋", t: "Bicos de adolescente", s: "Entregar, cuidar de crianças, passear com cachorro", on: () => UI.go("bicos") });
    } else {
      const lista = listagemEmpregos();
      if (S.registro) itens.push({ hint: "🗂️ Seu antecedente criminal fecha vagas em empresas sérias. Só serviços informais e alguns ofícios aceitam você." });
      itens.push({ hint: `Vagas renovadas em ${S.ano}. Cada emprego exige escolaridade e atributos. Sua escolaridade atual: <b>${["nenhuma", "ensino médio", "técnico", "superior", "pós"][S.edu.diploma] || "nenhuma"}</b>.` });
      for (const c of lista) {
        const pctMatch = matchCarreira(c);
        itens.push({
          i: c.icone, t: c.nome,
          s: `${money(c.sal[0])}–${money(c.sal[1])}/mês · exige ${["nada", "ensino médio", "técnico", "faculdade", "pós"][c.edu]}${faltaLicenca(c) ? " · falta " + nomeLicenca(c.extra) : ""}`,
          r: pctMatch ? pctMatch + "%" : "bloqueado", rk: pctMatch >= 60 ? "ok" : pctMatch >= 30 ? "" : "no",
          disabled: pctMatch <= 0,
          on: () => applyJob(c)
        });
      }
      itens.push({ i: "🕶️", t: "Vida criminosa", s: "Golpes, furtos, quadrilha — dinheiro rápido, risco alto", on: () => UI.go("crime") });
    }
  } else {
    itens.push({ hint: "Você é novo demais para trabalhar. Foque nos estudos — e nos bicos a partir dos 14." });
  }
  // ---- segundo emprego (só cabe se a jornada atual for curta) ----
  if (S.job2) {
    itens.push({ sec: "💪 Segundo emprego" });
    itens.push({ i: S.job2.icone, t: S.job2.nome, s: `${money(S.job2.salario)}/mês · ${S.job2.hrs}h/semana extras · cai tudo junto no fim do ano`, r: "cansativo", disabled: true });
    itens.push({ i: "🚪", t: "Abandonar o segundo emprego", s: "Descansa o corpo, perde a renda", on: () => UI.confirm("Abandonar o segundo emprego?", `Você deixa de receber ${money(S.job2.salario)}/mês — e o cansaço alivia.`, () => { log(`🚪 Você largou o ${S.job2.nome}. A semana respirou; o bolso, não.`, "warn"); S.job2 = null; UI.closeSheet(); }) });
  } else if (S.job && S.job.hrs <= 40 && S.idade >= 16) {
    itens.push({ sec: "💪 Segundo emprego" });
    itens.push({ i: "💪", t: "Procurar um segundo emprego", s: "Sua jornada atual é curta — dá para somar renda (e cansaço)", r: "ver ofícios", on: () => UI.go("job2") });
  } else if (S.job && S.job.hrs > 40 && S.idade >= 16) {
    itens.push({ hint: "💪 Sua jornada já está cheia — sem tempo para um segundo emprego. Ajuste a jornada na aba ⏱️ se quiser abrir espaço." });
  }

  return { titulo: "Ocupações", sub: `${S.idade} anos · patrimônio ${money(netWorth())}`, itens };
};

function aposentar() {
  const j = S.job;
  S.pensao = Math.round(j.salario * (0.55 + Math.min(0.35, j.anos * 0.02)));
  S.job = null; S.aposentado = true;
  log(`🏖️ Você se aposentou. Pensão de <b>${money(S.pensao)}</b> por mês.`, "good");
  addStat("happy", 16);
  UI.closeSheet();
}

function listagemEmpregos() {
  if (!S.vagas || S.vagasAno !== S.ano) {
    const pool = DATA.carreiras.filter(c => !c.ilegal && !(c.anoMin && S.ano < c.anoMin) && !(c.anoMax && S.ano > c.anoMax) && c.edu <= S.edu.diploma + (S.edu.diploma >= 1 ? 0 : 0) && (!S.blacklist || !S.blacklist.includes(c.k)));
    const bag = pool.map(c => ({ ...c, w: (c.w || 2) * (c.edu === 0 ? 1.3 : 1) }));
    S.vagas = [];
    while (S.vagas.length < 8 && bag.length) {
      const c = wpick(bag); bag.splice(bag.indexOf(c), 1); S.vagas.push(c.k);
    }
    S.vagasAno = S.ano;
  }
  return S.vagas.map(k => carreira(k)).filter(Boolean);
}

const LICENCAS = { concurso: "aprovação em concurso público", crm: "registro no CRM", oab: "carteira da OAB", anac: "licença de piloto" };
function faltaLicenca(c) { return !!c.extra && !(S.edu.pos || []).includes(c.extra) && !S.flags["lic_" + c.extra]; }
function nomeLicenca(k) { return LICENCAS[k] || k; }

function matchCarreira(c) {
  if (c.anoMin && S.ano < c.anoMin) return 0;
  if (c.anoMax && S.ano > c.anoMax) return 0;
  if (c.edu > S.edu.diploma) return 0;
  if (faltaLicenca(c)) return 0;
  let p = 34;
  const req = c.req || {};
  for (const k in req) {
    const v = S.stats[k] || 0;
    if (v < req[k]) p -= (req[k] - v) * 1.3;
    else p += Math.min(16, (v - req[k]) * 0.5);
  }
  if (c.curso && S.edu.concluido && c.curso.includes(S.edu.concluido)) p += 22;
  if (c.curso && !c.curso.includes(S.edu.concluido) && c.curso.length && S.edu.diploma >= 3) p -= 12;
  if (hasTrait("carisma")) p += 8;
  if (S.registro) p -= 30;
  p += (S.fame - 30) / 8;
  return Math.round(clamp(p, 3, 96));
}

function applyJob(c) {
  const chanceMatch = matchCarreira(c) / 100;
  const ok = chance(chanceMatch);
  if (!ok) {
    log(`😖 Você foi <b>rejeitado</b> na vaga de ${c.nome}. "${chanceMatch < 0.35 ? "Falta experiência e formação." : "Havia alguém melhor."}"`, "bad");
    addStat("happy", -4);
  } else {
    const chefe = { nome: pick(DATA.paises.find(p => p.k === S.pais).m || DATA.paises[0].m) + " " + pick(DATA.paises.find(p => p.k === S.pais).sob), cool: ri(20, 90), prof: ri(25, 95) };
    const sal = Math.round(clamp(rf(c.sal[0], c.sal[0] + (c.sal[1] - c.sal[0]) * 0.28) * (0.9 + S.stats.smarts / 400), c.sal[0], c.sal[1]));
    S.job = { k: c.k, nome: c.niveis[0], niveis: c.niveis, icone: c.icone, cat: c.cat, nivel: 0, salario: sal, perf: ri(40, 65), pop: ri(35, 60), anos: 0, hrs: c.ilegal ? 0 : 44, chefe, ilegal: !!c.ilegal };
    log(`🎉 <b>Contratado!</b> ${c.niveis[0]} em ${c.cat}, começando com ${money(sal)}/mês.`, "good");
    addStat("happy", 12);
    if (!S.carreirasFeitas.includes(c.k)) S.carreirasFeitas.push(c.k);
    if (hasTrait("carisma")) S.job.pop = clamp(S.job.pop + 8, 0, 100);
    S.pensao = 0; S.aposentado = false;
  }
  UI.closeSheet(); UI.renderAll(); persist();
}

PANELS.horas = function () {
  const j = S.job;
  if (!j) return { titulo: "⏱️ Jornada de trabalho", sub: "Sem emprego no momento", itens: [{ hint: "Você precisa de um emprego para ajustar a jornada." }] };
  return { titulo: "⏱️ Jornada de trabalho", sub: j.nome + " · hoje " + j.hrs + "h/semana", itens: [
    { sec: "Escolha sua carga" },
    ...[35, 40, 44, 50, 55, 62, 70].map(h => ({
      i: h <= 40 ? "🌿" : h <= 52 ? "⚙️" : "🔥", t: h + " horas por semana",
      s: h <= 40 ? "Menos desempenho, mais vida" : h <= 52 ? "Equilíbrio padrão" : "Dinheiro e promoção rápidos, corpo sofre",
      r: j.hrs === h ? "atual" : "", rk: j.hrs === h ? "ok" : "", on: () => { j.hrs = h; log(`🗓️ Nova jornada: ${h}h por semana.`, "warn"); UI.closeSheet(); }
    }))
  ] };
};

PANELS.colegas = function () {
  const j = S.job;
  if (!j) return { titulo: "🪑 Clima no trabalho", sub: "Sem emprego no momento", itens: [{ hint: "Volte quando estiver trabalhando." }] };
  if (!j.amigos) {
    const p = DATA.paises.find(x => x.k === S.pais);
    j.amigos = [
      { nome: pick(p.m || p.f) + " " + pick(p.sob), pap: "colega de setor", sim: ri(25, 75), icone: "🙂" },
      { nome: pick(p.f || p.m) + " " + pick(p.sob), pap: "quem puxa saco do chefe", sim: ri(10, 60), icone: "🙄" },
      { nome: j.chefe.nome.split(" ")[0], pap: "seu chefe", sim: clamp(j.chefe.cool - 20, 5, 80), icone: "🧑‍💼" }
    ];
  }
  return { titulo: "🪑 Clima no trabalho", sub: `Popularidade: ${Math.round(j.pop)}%`, itens: [
    ...j.amigos.map(a => ({
      i: a.icone, t: a.nome, s: `${a.pap} · ${a.sim > 60 ? "gosta de você" : a.sim > 35 ? "neutro" : "não te suporta"}`, r: "interagir",
      on: () => {
        if (ago("fala" + a.nome)) return UI.toast("Já conversou com " + a.nome.split(" ")[0] + " hoje.");
        spend("fala" + a.nome);
        const o = ri(1, 3);
        if (o === 1) { a.sim = clamp(a.sim + ri(3, 10), 0, 100); j.pop = clamp(j.pop + 3, 0, 100); log(`☕ Café longo com ${esc(a.nome.split(" ")[0])}. Clima melhorou.`, "good"); }
        else if (o === 2) { a.sim = clamp(a.sim - ri(2, 9), 0, 100); j.pop = clamp(j.pop - 3, 0, 100); log(`🙃 ${esc(a.nome.split(" ")[0])} fez piada com seu trabalho. Você riu sem graça.`, "warn"); }
        else { log(`🤝 ${esc(a.nome.split(" ")[0])} te chamou para um happy hour. Você foi.`, "good"); addStat("happy", 4); }
        UI.refresh();
      }
    })),
    { hint: "Popularidade alta influencia promoções, indicações e sua felicidade no expediente." }
  ] };
};

PANELS.bicos = function () {
  const bicos = [
    { t: "Passear com cachorros", i: "🐕", g: ri(300, 900), s: "Você pega 4 cachorros do bairro", st: { health: 3 } },
    { t: "Babá de fim de semana", i: "🧸", g: ri(400, 1200), s: "Crianças barulhentas, dinheiro honesto", st: { happy: -2 } },
    { t: "Vender brigadeiro na escola", i: "🧁", g: ri(250, 800), s: "Margem ótima, risco de confisco", st: { happy: 4 } },
    { t: "Ajudar a mudar móveis", i: "🛋️", g: ri(500, 1400), s: "Costas doem, bolso agradece", st: { health: 4, looks: -1 } },
    { t: "Digitalizar documentos na papelaria", i: "🗂️", g: ri(300, 700), s: "Chato, mas você aprende planilha", st: { smarts: 2 } }
  ];
  return { titulo: "🧋 Bicos de adolescente", sub: "Disponível dos 14 aos 17 anos", itens: [
    ...bicos.map(b => ({ i: b.i, t: b.t, s: b.s, r: "+" + money(b.g), rk: "ok", disabled: !!ago("bico"), on: () => { spend("bico"); addMoney(b.g); addStats(b.st); log(`💵 Você fez <b>${money(b.g)}</b> com ${b.t.toLowerCase()}.`, "money"); addStat("happy", 3); UI.closeSheet(); } })),
    { hint: "Um bico por ano. O dinheiro ajuda, mas cansa." }
  ] };
};
