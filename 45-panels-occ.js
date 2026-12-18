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
    return {
      titulo: "🔒 Na prisão", sub: `${S.prisao.restante} ano(s) restante(s) de ${S.prisao.total}`,
      itens: [
        { sec: "Cumprindo pena" },
        { i: "🏋️", t: "Malhar no pátio", s: "+Saúde, +respeito dos detentos", r: "1x/ano", disabled: !!ago("prisaoGym"), on: () => { spend("prisaoGym"); addStat("health", ri(4, 8)); if (chance(0.2)) log("👊 Você ganhou respeito no bloco. Ninguém mais te incomoda.", "crime"); else log("🏋️ Treino pesado atrás das grades.", "warn"); UI.closeSheet(); } },
        { i: "📚", t: "Estudar na biblioteca da cadeia", s: "+Inteligência", r: "1x/ano", disabled: !!ago("prisaoStudy"), on: () => { spend("prisaoStudy"); addStat("smarts", ri(3, 7)); log("📖 Você terminou um curso pelo programa da prisão.", "school"); UI.closeSheet(); } },
        { i: "🧱", t: "Tentar fugir", s: "Quase nunca dá certo", r: "Risco alto", on: () => {
          const ok = chance(0.06 + S.stats.smarts / 900);
          if (ok) { log("🚁 Você escapou pelo muro dos fundos. Agora é um fugitivo.", "crime"); S.prisao = null; S.fugitivo = true; addStat("happy", 10); }
          else { S.prisao.restante += 2; addStat("happy", -12); log("🚨 Pegaram você no corredor. <b>+2 anos</b> de pena.", "bad"); }
          UI.closeSheet(); } },
        { i: "✍️", t: "Trabalho interno", s: "Pouco dinheiro, mas o tempo rende", r: "1x/ano", disabled: !!ago("prisaoTrab"), on: () => { spend("prisaoTrab"); addMoney(600); addStat("happy", -2); addStat("smarts", 1); log("🧹 Você faxina os banheiros por migalhas e ganha dias de boa conduta.", "warn"); UI.closeSheet(); } }
      ]
    };
  }

  // ---- educação ----
  if (S.idade < 19 || e.curso) {
    itens.push({ sec: "📚 Educação" });
    const rot = e.etapa === "pre" ? "Primeira infância" : e.etapa === "fund" ? "Ensino Fundamental" : e.etapa === "medio" ? "Ensino Médio" : e.curso ? "Cursando " + nomeCurso(e.curso) : e.diploma >= 3 ? "Diploma superior" : e.abandonou ? "Sem diploma" : "Formado no ensino médio";
    itens.push({ i: "🎓", t: rot, s: `Notas: ${Math.round(e.notas)}/100 · ${e.reprovou ? e.reprovou + " reprovação(ões)" : "sem reprovações"}`, r: e.curso ? `${e.anosFeitos}/${((DATA.edu.cursos.concat(DATA.edu.tecnicos, DATA.edu.pos).find(c => c.k === e.curso) || {}).anos || 4)} anos` : "", disabled: true });
    if (["pre", "fund", "medio", "fac", "tec", "pos"].includes(e.etapa))
      itens.push({ i: "📖", t: "Estudar mais", s: "+Inteligência, +notas, -Felicidade", r: "1x/ano", disabled: !!ago("study"), on: studyHarder });
    if (e.etapa === "medio" && S.idade >= 16)
      itens.push({ i: "🚪", t: "Abandonar a escola", s: "Dá liberdade agora, fecha portas depois", r: "Irreversível", on: () => UI.confirm("Sair da escola aos " + S.idade + " anos?", "Você perde o diploma do ensino médio e várias carreiras.", () => { e.abandonou = true; e.etapa = "nenhuma"; log("🚪 Você largou a escola. Seus pais ficaram devastados.", "bad"); addStat("happy", 6); S.rels.forEach(r => { if (["mae", "pai"].includes(r.kind)) r.rel = clamp(r.rel - 18, 0, 100); }); UI.closeSheet(); }) });
  } else {
    itens.push({ sec: "📚 Educação" });
    if (e.diploma < 1) itens.push({ i: "📝", t: "Fazer o Encceja (conclusão do ensino médio)", s: "Prova dura, custa taxa e tempo", r: money(450), disabled: !!ago("encceja") || !pay(450), on: () => { spend("encceja"); if (chance(0.35 + S.stats.smarts / 200)) { e.diploma = 1; e.etapa = "formado"; log("📝 <b>Aprovado no Encceja!</b> Diploma de ensino médio na mão.", "good"); addStat("happy", 12); } else log("📝 Você reprovou na prova. Tente de novo ano que vem.", "bad"); UI.closeSheet(); } });
    if (e.diploma >= 1 && !e.curso && S.idade >= 18 && e.diploma < 3)
      itens.push({ i: "🏛️", t: "Prestar faculdade", s: "Escolha um curso e o forma", r: "Vestibular", on: () => UI.go("fac") });
    if (e.diploma >= 1 && !e.curso && S.idade >= 18 && e.diploma < 2)
      itens.push({ i: "🛠️", t: "Curso técnico", s: "2 anos, mais barato e rápido", r: money(11000), on: () => UI.go("tec") });
    if (e.diploma >= 3 && !e.curso)
      itens.push({ i: "🔬", t: "Pós-graduação / especialização", s: "Destrava carreiras de topo", on: () => UI.go("pos") });
    if (e.curso) itens.push({ i: "⏸️", t: "Trancar a matrícula", s: "Você perde o ano, mas para de pagar", r: "Custo alto", on: () => UI.confirm("Trancar " + nomeCurso(e.curso) + "?", "Anos feitos: " + e.anosFeitos + ". Recomeçar do zero.", () => { e.curso = null; e.anosFeitos = 0; e.etapa = "formado"; log("📕 Você trancou a matrícula.", "warn"); UI.closeSheet(); }) });
  }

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
    const pool = DATA.carreiras.filter(c => !c.ilegal && c.edu <= S.edu.diploma + (S.edu.diploma >= 1 ? 0 : 0) && (!S.blacklist || !S.blacklist.includes(c.k)));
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
