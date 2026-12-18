/* ============================================================
   12. Motor de época, saúde física, sexo, máfia, política
   (Lote 2026-12-18 — doença física existe por pedido do jogador;
   crise suicida segue sem detalhe de método, com ajuda sempre na mesa.)
   ============================================================ */

/* ---------------- normas do lugar e da época ---------------- */
function faixaNorma(lista, ano) { return lista.find(x => ano <= x.ate) || lista[lista.length - 1]; }
function normaAceito() { const n = DATA.normas[S.pais]; return n ? faixaNorma(n.aceito, S.ano).a : 50; }
function normaAborto() { const n = DATA.normas[S.pais]; return n ? faixaNorma(n.abortos, S.ano).t : "restrito"; }
function transLeis() { return DATA.transLeis[S.pais] || { ok: false, nota: "Este país não tem registro de acesso a afirmação de gênero no jogo." }; }
function transDisponivel() { const t = transLeis(); return t.ok === true && S.ano >= 1955; }
function rotuloAceito() { const a = normaAceito(); return a >= 65 ? "alta" : a >= 40 ? "média" : a >= 25 ? "baixa" : "quase nula"; }

function rolarTitulo(fam, p, ano, gender) {
  for (const t of DATA.titulos) {
    if (!t.paises.includes(p.k) || ano < t.de || ano > t.ate || fam.riqueza < t.famMin) continue;
    if (chance(t.chance)) return { k: t.k, nome: gender === "m" ? t.m : t.f, icone: t.icone, desc: t.desc, royal: !!t.royal };
  }
  return null;
}

function lancarEvento(ev) {
  showNextEvent([ev], () => { UI.renderAll(); persist(); });
}

/* ---------------- época, tecnologia e leis do ano ---------------- */
function repressaoAtual() { const l = DATA.repressao[S.pais] || []; return l.find(x => S.ano >= x.de && S.ano <= x.ate) || null; }
function techDisponivel(k) { return S.ano >= (DATA.tecnologia[k] || 9999); }
function socialDisponivel() { return techDisponivel("redeSocial"); }
function anoCasamentoIgual() { return DATA.casamentoIgual[S.pais]; }
function casamentoIgualPossivel(par) {
  if (!par || !mesmoSexoPar(par)) return true;
  const ano = DATA.casamentoIgual[S.pais];
  return ano !== null && S.ano >= ano;
}

/* ---------------- vícios: entrada, progressão anual e reabilitação ---------------- */
function vicioAtivo() { return !!(S.flags.vicioDrogas || S.flags.alcoolatra || S.flags.vicioJogo); }
/* progressão anual: curiosidade, bebeSocial e escapismo viram dependência */
function vicioTick() {
  const f = S.flags;
  const escapista = S.stats.happy < 45 ? 0.06 : 0;
  if (f.experimentouDroga && !f.vicioDrogas) {
    const p = clamp(0.07 + escapista + (f.curiosidadeDroga ? 0.10 : 0), 0.02, 0.4);
    if (chance(p)) { f.vicioDrogas = true; log("💊 A 'umas vezes' virou toda semana. A dependência chegou sem fazer barulho.", "bad"); }
  }
  if (f.bebeSocial && !f.alcoolatra) {
    const p = clamp(0.09 + escapista + (hasTrait("rebelde") ? 0.05 : 0), 0.02, 0.4);
    if (chance(p)) { f.alcoolatra = true; log("🍺 O copo de sexta virou copo de todos os dias. Ninguém notou — menos você.", "bad"); }
  }
  if (f.vicioJogo && chance(0.12 + escapista)) {
    const v = Math.round(ri(500, 6000) * S.custos);
    if (S.money > v) { addMoney(-v); log(`🎰 A banca levou mais uma rodada: ${money(v)} a menos. Você jurou que era a última.`, "bad"); }
    else { addStat("happy", -7); log("🎰 Você foi até o limite do crédito e voltou a pé. O jogo não espera ninguém.", "bad"); }
  }
  if (f.alcoolatra || f.vicioDrogas) {
    const reducao = (S.vicio && S.vicio.danon) ? Math.max(0.5, 1 - S.vicio.danon.length * 0.08) : 1;
    addStat("health", -Math.max(1, Math.round(ri(1, 3) * reducao)), true);
  }
}
/* reabilitação com probabilidade real: apoio da família, determinação, estado emocional */
function chanceTratarVicio(modo) {
  const apoio = (S.rels || []).filter(r => r.vivo && ["mae", "pai", "par", "irma", "irmao", "amigo"].includes(r.kind));
  const suporte = apoio.length ? clamp(apoio.reduce((s, r) => s + r.rel, 0) / apoio.length / 100, 0, 1) : 0.3;
  const base = modo === "aa" ? 0.42 : modo === "clinica" ? 0.62 : 0.48;
  return clamp(base + suporte * 0.25 + (hasTrait("obstinado") ? 0.08 : 0) - (S.stats.happy < 30 ? 0.10 : 0) + (S.flags.jaTratouVicio ? -0.08 : 0.05), 0.1, 0.9);
}
function tratamentoVicio(modo) {
  if (!vicioAtivo()) return UI.toast("Nenhum vício ativo para tratar agora.");
  if (ago("tratVicio" + S.ano)) return UI.toast("Um tratamento por ano: o corpo precisa de tempo.");
  spend("tratVicio" + S.ano);
  const custo = modo === "aa" ? 0 : modo === "clinica" ? Math.round(12000 * S.custos) : Math.round(1500 * S.custos) * 6;
  if (custo > 0 && !pay(custo)) return UI.toast(`Esse tratamento custa ${money(custo)} — sem adiantar começar pela metade.`);
  const p = chanceTratarVicio(modo);
  const nomes = { aa: "🪑 Os grupos do AA te acolheram", clinica: "🏥 A internação foi dura, mas honesta", ambulatorio: "🗓️ O tratamento ambulatorial foi devagar e semanal" };
  if (chance(p)) {
    S.flags.vicioDrogas = false; S.flags.alcoolatra = false; S.flags.vicioJogo = false;
    S.flags.limpo = true; S.flags.jaTratouVicio = true;
    if (modo === "aa") S.flags.emAA = true;
    addStat("happy", ri(12, 20)); addStat("health", ri(4, 10));
    log(`${nomes[modo]}. Você secou — e a recuperação virou rotina. Recaída ainda é risco real: vício tratado se cuida todo dia.`, "good");
  } else {
    S.flags.recaiVicio = true; S.flags.jaTratouVicio = true;
    addStat("happy", -ri(10, 16)); addStat("health", -ri(4, 9));
    log(`${nomes[modo]}, mas a recaída chegou antes do fim. O vício voltou mais forte — e a vergonha, mais pesada. Ainda dá para tentar de novo.`, "bad");
  }
  UI.closeSheet(); UI.renderAll(); persist();
}

/* ---------------- credibilidade política: labia se constrói ---------------- */
const CAMPANHAS = [
  { k: "porta", nome: "Bater de porta em porta", icone: "🚪", custo: () => 0, mod: -0.05, nota: "Grátis, cansativo e antigo: olho no olho com eleitor." },
  { k: "comicio", nome: "Montar um comício", icone: "📣", custo: () => Math.round(ri(20000, 90000) * S.custos), mod: 0.05, nota: "Carro de som, bandeiras e multidão — caro, mas visível." },
  { k: "entrevista", nome: "Dar entrevista na TV", icone: "📺", custo: () => 0, mod: 0, nota: "Exige fama mínima: sem nome, a TV não chama." }
];
function campanhaCredibilidade(tipo) {
  if (ago("cred" + tipo + S.ano)) return UI.toast("Uma ação de credibilidade por tipo, por ano.");
  spend("cred" + tipo + S.ano);
  const camp = CAMPANHAS.find(c => c.k === tipo);
  if (!camp) return;
  if (tipo === "entrevista" && S.fame < 15) return UI.toast("Sem fama mínima, a TV não te chama.");
  const custo = camp.custo();
  if (custo > 0 && !pay(custo)) return UI.toast(`O ${camp.nome.toLowerCase()} custa ${money(custo)}.`);
  let p = 0.42 + (S.stats.smarts - 50) / 250 + (S.stats.looks - 50) / 300 + (hasTrait("carisma") ? 0.12 : 0) + (S.stats.health - 50) / 400 + camp.mod;
  p = clamp(p, 0.08, 0.92);
  if (chance(p)) {
    const g = ri(7, 14);
    S.credibilidade = clamp((S.credibilidade || 0) + g, 0, 100);
    S.fame = clamp(S.fame + ri(1, 4), 0, 100);
    addStat("happy", ri(2, 6));
    log(`📣 ${camp.icone} <b>${camp.nome}</b> funcionou: +${g} de credibilidade. ${pick(["As pessoas guardaram o seu nome.", "Você aprendeu a falar com multidão e com uma pessoa só.", "A oposição chamou de palanque — e foi embora."])}`, "fame");
  } else {
    S.credibilidade = clamp((S.credibilidade || 0) - ri(2, 5), 0, 100);
    addStat("happy", -ri(3, 7));
    log(`📉 ${camp.icone} <b>${camp.nome}</b> flopou: ${pick(["ninguém abriu a porta", "o carro de som quebrou no meio do comício", "a resposta saiu pior que a pergunta"])}. Credibilidade abalada.`, "bad");
  }
  UI.renderAll(); persist();
}

/* ---------------- doenças físicas ---------------- */
function doencaInfo(k) { return DATA.doencas.find(d => d.k === k); }
function dstInfo(k) { return DATA.dsts.find(d => d.k === k); }

function saudeTick() {
  S.doencas = S.doencas || [];
  S.dsts = S.dsts || [];
  for (const d of S.doencas) {
    const info = doencaInfo(d.k);
    if (!info) continue;
    if (d.tratada) { if (info.cronica) addStat("health", 1, true); continue; }
    addStat("health", -ri(0, info.grav), true);
    if (info.letal && chance(info.letal)) return `${info.icone} <b>${info.nome}</b> evoluiu sem tratamento. O corpo não esperou mais — fim aos ${S.idade} anos.`;
  }
  for (const t of S.dsts) {
    const info = dstInfo(t.k);
    if (!info || t.tratada) continue;
    addStat("health", -ri(0, Math.max(0, info.grav - 1)), true);
  }
  const risco = 0.05 + S.idade / 850 + (S.stats.health < 50 ? 0.05 : 0) +
    ((S.flags.vicioDrogas || S.flags.alcoolatra) ? 0.05 : 0) + (S.job2 ? 0.02 : 0);
  if (S.idade >= 1 && chance(risco)) {
    const pool = DATA.doencas.filter(x => S.idade >= (x.min || 0) && !S.doencas.some(d => d.k === x.k));
    if (pool.length) {
      const d = wpick(pool.map(x => ({ ...x, w: x.raro * (S.idade > (x.min || 0) + 25 ? 1.6 : 1) })));
      const oculta = chance(d.oculta || 0);
      S.doencas.push({ k: d.k, desde: S.ano, tratada: false, oculta });
      if (oculta) log(`${d.icone} Algo no seu corpo anda estranho há semanas — você vem adiando marcar um médico.`, "warn");
      else { log(`${d.icone} Você começou a conviver com <b>${d.nome}</b>: ${d.nota}`, "bad"); addStat("health", -ri(2, d.grav + 3), true); }
    }
  }
  return null;
}

function job2Tick() {
  if (!S.job2) return;
  addMoney(S.job2.salario * 12);
  addStat("happy", -2, true);
  addStat("health", -1, true);
  log(`💪 O segundo emprego rendeu <b>${money(S.job2.salario * 12)}</b> no ano — e cobrou parte do seu descanso.`, "money");
}

function consultaMedica() {
  const custo = Math.round(300 * S.custos);
  if (!pay(custo)) return UI.toast("Saldo insuficiente para a consulta.");
  const ocultas = (S.doencas || []).filter(d => d.oculta);
  if (ocultas.length && chance(0.8)) {
    const d = ocultas[0];
    const info = doencaInfo(d.k);
    d.oculta = false;
    log(`🩺 A consulta achou: <b>${info.nome}</b> (${info.icone}). ${info.nota} Agora dá para tratar.`, "bad");
    addStat("smarts", 1);
  } else {
    addStat("health", 2);
    log("🩺 Consulta de rotina: exames em dia e nada de novo. O médico insistiu no sono e na água.", "good");
  }
  UI.refresh(); UI.renderAll(); persist();
}

function examesRotina() {
  const custo = Math.round(1200 * S.custos);
  if (!pay(custo)) return UI.toast("Saldo insuficiente para os exames.");
  const ocultas = (S.doencas || []).filter(d => d.oculta);
  if (ocultas.length) {
    for (const d of ocultas) { d.oculta = false; const i = doencaInfo(d.k); log(`🧪 Exames de rotina acharam <b>${i.nome}</b> (${i.icone}) — escondida há ${S.ano - d.desde} ano(s).`, "bad"); }
    log("🧪 O painel completo saiu: dá para tratar tudo agora, na aba 🩺 Saúde.", "warn");
  } else {
    addStat("health", 3);
    log("🧪 Painel completo: sangue, pressão, coração em ordem. prevenção vale mais que cura.", "good");
  }
  UI.refresh(); UI.renderAll(); persist();
}

function tratarDoenca(k) {
  const d = (S.doencas || []).find(x => x.k === k && !x.tratada);
  const info = doencaInfo(d ? d.k : k);
  if (!d || !info) return;
  const custo = Math.round(info.custo * S.custos * (1 + info.grav * 0.4) * rf(0.85, 1.25));
  if (!pay(custo)) return UI.toast(`O tratamento de ${info.nome} custa ${money(custo)} — e não dá para parcelar a sorte.`);
  const p = clamp(info.cura + (S.stats.smarts - 50) / 300 + (S.stats.health - 50) / 500, 0.05, 0.95);
  if (chance(p)) {
    d.tratada = true;
    addStat("happy", info.cronica ? 6 : 12);
    addStat("health", info.cronica ? 2 : ri(4, 10));
    log(`${info.icone} O tratamento de <b>${info.nome}</b> funcionou. ${info.cronica ? "Continua sob controle — acompanhamento para sempre." : "O corpo agradeceu: livrou-se dessa."}`, "good");
  } else {
    addStat("health", -ri(3, 8));
    addStat("happy", -6);
    log(`${info.icone} O tratamento de <b>${info.nome}</b> não pegou dessa vez. O corpo piorou enquanto tentava melhorar — nova tentativa, ou segunda opinião.`, "bad");
  }
  UI.refresh(); UI.renderAll(); persist();
}

function tratarDst(k) {
  const t = (S.dsts || []).find(x => x.k === k && !x.tratada);
  const info = dstInfo(t ? t.k : k);
  if (!t || !info) return;
  const custo = Math.round((400 + info.grav * 500) * S.custos);
  if (!pay(custo)) return UI.toast(`Tratar ${info.nome} custa ${money(custo)}.`);
  if (info.curavel) {
    t.tratada = true;
    addStat("happy", 10);
    log(`${info.icone} <b>${info.nome}</b>: ciclo de tratamento completo e exame de controle negativo. Curada.`, "good");
  } else {
    t.tratada = true;
    addStat("happy", 6);
    addStat("health", 2);
    log(`${info.icone} <b>${info.nome}</b> não tem cura, mas o tratamento te deixou estável: ${info.nota}`, "good");
  }
  UI.refresh(); UI.renderAll(); persist();
}

function fisioterapia() {
  if (ago("fisio")) return UI.toast("Você já fez a fisioterapia do ano.");
  const custo = Math.round(220 * S.custos);
  if (!pay(custo)) return UI.toast("Saldo insuficiente para a fisioterapia.");
  spend("fisio");
  addStat("health", ri(6, 12));
  addStat("happy", 2);
  log("🤸 Fisioterapia: força devolta aos poucos, junta destravada e a dor saindo pela porta certa.", "good");
  UI.refresh(); UI.renderAll(); persist();
}

function tomarRemedio() {
  if (S.flags.medicamento) return UI.toast("Você já está medicada(o) e acompanhada(o).");
  const custo = Math.round(180 * S.custos);
  if (!pay(custo)) return UI.toast("Saldo insuficiente para a receita.");
  if (chance(0.85)) {
    flag("medicamento", true);
    const curou = (S.flags.depressao || S.flags.ansiedade) && chance(0.6);
    if (curou) {
      if (S.flags.depressao) { S.flags.depressao = false; flag("tratouDepressao", true); }
      if (S.flags.ansiedade) S.flags.ansiedade = false;
      addStat("happy", 16);
      log("💊 O remédio fez o que a terapia começava: o peso diminuiu, o sono voltou e a cabeça colaborou...", "good");
    } else {
      addStat("happy", 8);
      log("💊 Começou o acompanhamento com psiquiatra: dose ajustada, efeitos colaterais vigiados e um plano de longo prazo.", "good");
    }
  } else {
    addStat("happy", -5);
    log("💊 Efeitos colaterais fortes na primeira semana: enjoo e sonolência. O psiquiatra ajustou a dose e você seguiu.", "warn");
  }
  UI.refresh(); UI.renderAll(); persist();
}

/* ---------------- terapia interativa (você escolhe o que falar) ---------------- */
function abrirSessaoTerapia() {
  if (S.idade < 7) return UI.toast("Terapia é a partir dos 7 anos — brincadeira e conversa resolvem primeiro.");
  const ev = {
    id: "terapia-sessao", icone: "🛋️", titulo: "A sessão de hoje",
    texto: "A psicóloga gira a cadeira para você: 'o que manda hoje?'. A palavra é sua — e o que você escolhe falar muda o rumo da sessão.",
    opts: [
      { t: "Falar da infância", i: "🧸", fx: () => terapiaAvanco("infancia") },
      { t: "Falar do presente: casa, trabalho, dinheiro", i: "🏠", fx: () => terapiaAvanco("presente") },
      { t: "Falar dos medos e dos sonhos", i: "🌙", fx: () => terapiaAvanco("medos") },
      { t: "Falar de alguém da família que ainda dói", i: "👨‍👩‍👧", fx: () => terapiaAvanco("familia") },
      { t: "Ficar em silêncio e esperar", i: "🫥", fx: () => terapiaAvanco("silencio") },
      { t: "Sessão gratuita no posto (fila grande, mas cabe)", i: "🆓", s: "Sem custo", fx: () => terapiaAvanco("posto") }
    ]
  };
  lancarEvento(ev);
}

function terapiaAvanco(tema) {
  const custo = Math.round(280 * S.custos);
  if (tema !== "posto") {
    if (!pay(custo)) return { text: "💸 O dinheiro não fechou o mês desta sessão. A psicóloga remarcou para o posto gratuito.", k: "warn" };
  }
  S.terapiaSessao = (S.terapiaSessao || 0) + 1;
  const n = S.terapiaSessao;
  const textos = {
    infancia: "🧸 Você falou da casa antiga, dos brinquedos e de quem não sobrou na foto. A psicóloga ouviu sem pressa e apontou o padrão: 'a criança que você foi ainda cobra essa conta'.",
    presente: "🏠 O presente pesava: contas, trabalho, gente dependente de você. Na sessão, a frase virou plano — e o plano virou alívio.",
    medos: "🌙 Medo e sonho na mesma frase: 'e se der errado?'. Vocês desmontaram o 'e se' em pedaços pequenos, com nome e data para cada um.",
    familia: "👨‍👩‍👧 Falar da família é sempre complicado: você quis entender sem perdoar à força. A sessão te deu distância para escolher o que carregar.",
    silencio: "🫥 Vinte minutos de silêncio. A psicóloga deixou ser silêncio — e no fim, você falou a coisa mais importante sem planejar nenhuma frase.",
    posto: "🆓 A sala do posto era simples, com fila na porta e cartaz remendado. Atenderam você do jeito que dava — e deu o suficiente."
  };
  let res = { stats: { happy: ri(3, 7), smarts: 1 }, text: textos[tema], k: "good" };
  const temDep = S.flags.depressao || S.flags.ansiedade || S.flags.psicose;
  if (temDep && n >= 4 && chance(S.flags.medicamento ? 0.65 : 0.45)) {
    if (S.flags.depressao) { S.flags.depressao = false; flag("tratouDepressao", true); }
    if (S.flags.ansiedade) S.flags.ansiedade = false;
    if (S.flags.psicose) { S.flags.psicose = false; flag("tratouPsicose", true); }
    res.stats.happy += 12;
    res.text += " Depois de várias sessões, o quadro cedeu: a terapia funcionou.";
  } else if (temDep) {
    res.text += ` Sessão ${n} do plano: ainda longe do fim, mas o caminho está andando.`;
    res.k = "warn";
  }
  return res;
}

function internarClinica() {
  const custo = Math.round(15000 * S.custos);
  const ev = {
    id: "internacao", icone: "🏥", titulo: "Internação voluntária",
    texto: `A avaliação foi clara: você precisa de rotina protegida e acompanhamento próximo. Internar por 30 dias custa ${money(custo)}. Não é castigo — é cuidado.`,
    opts: [
      { t: "Internar por 30 dias", i: "🛏️", custo, fx: () => {
        pay(custo);
        flag("internado", true);
        addStat("happy", -8);
        addStat("health", 8);
        if (S.flags.psicose) { S.flags.psicose = false; flag("tratouPsicose", true); }
        if (S.flags.depressao && chance(0.6)) { S.flags.depressao = false; flag("tratouDepressao", true); }
        log("🏥 Trinta dias de sono regulado, terapia em grupo e medicação ajustada. Você saiu mais inteira do que entrou.", "good");
        return { stats: {} };
      } },
      { t: "Tratar ambulatorialmente (mais barato, mais lento)", i: "🗓️", fx: () => {
        pay(Math.round(2000 * S.custos));
        addStat("happy", -3);
        log("🗓️ Consultas semanais e plano de crise combinado com a família. Menos proteção, mais vida normal.", "warn");
        return { stats: {} };
      } },
      { t: "Aguentar em casa", i: "🏠", fx: () => {
        addStat("happy", -10);
        log("🏠 Você foi para casa. Aguentou — e a conta voltou no mês seguinte, como sempre volta.", "bad");
        return { stats: {} };
      } }
    ]
  };
  lancarEvento(ev);
}

/* ---------------- cirurgia de afirmação de gênero ---------------- */
function cirurgiaGenero() {
  const t = transLeis();
  const ev = {
    id: "cirurgia-genero", icone: "🩺", titulo: "Cirurgia de afirmação de gênero",
    texto: `${t.nota} ${transDisponivel() ? "No seu país, em " + S.ano + ", o procedimento é possível." : transLeis().ok === "parcial" ? "Aqui o caminho é privado e caro." : "Aqui, essa cirurgia não é oferecida."}`,
    opts: []
  };
  if (transDisponivel()) {
    const custo = Math.round(ri(20000, 60000) * S.custos);
    ev.opts.push({ t: "Fazer a cirurgia (com acompanhamento)", i: "✅", s: `${money(custo)} · equipe séria, recuperação de meses`, custo,
      fx: () => {
        pay(custo);
        if (chance(0.9)) {
          flag("cirurgiaGenero", true);
          addStat("happy", 26);
          log("🩺 A cirurgia foi feita. Meses de recuperação, acompanhamentos e o espelho finalmente combinando com quem você é. Valeu cada dia.", "love");
        } else {
          addStat("health", -12);
          addStat("happy", -8);
          flag("cirurgiaGenero", true);
          log("🩺 Houve complicação na recuperação — a equipe corrigiu e seguiu. No fim, o resultado veio; o caminho foi mais árduo.", "warn");
        }
        return { stats: {} };
      } });
  } else if (t.ok === "parcial") {
    const custo = Math.round(ri(60000, 150000) * S.custos);
    ev.opts.push({ t: "Pagamento privado (fora da cobertura)", i: "💳", s: `${money(custo)} · caríssima, mas possível`, custo,
      fx: () => {
        pay(custo);
        flag("cirurgiaGenero", true);
        addStat("happy", 20);
        addStat("health", -4);
        log("🩺 Pagou-se caro por cuidado privado — e o resultado foi seu. Dinheiro não é tudo, mas aqui ele comprou saúde.", "warn");
        return { stats: {} };
      } });
  }
  if (!transDisponivel() || t.ok === "parcial") {
    ev.opts.push({ t: "Desistir por enquanto", i: "🚪", fx: () => ({ text: "🚪 A espera continua. Existe também a possibilidade de se mudar para um país que ofereça — na aba 🧳 Imigrar.", k: "warn" }) });
  }
  lancarEvento(ev);
}

/* ---------------- sexo, gravidez, DSTs e aborto ---------------- */
function mesmoSexoPar(r) { return r.sexo === (S.genero === "m" ? "homem" : "mulher"); }

function abrirEncontroIntimo(r) {
  if (S.idade < 18) return UI.toast("Cenas de intimidade são para maiores de 18 anos.");
  const pn = r.nome.split(" ")[0];
  const ev = {
    id: "intimidade", icone: "🔥", titulo: "A noite é de vocês dois",
    texto: `${esc(pn)} chegou tarde, o clima é o de sempre e a noite ainda nem começou. Vocês decidem o rumo — e as escolhas têm consequências de verdade.`,
    opts: [
      { t: "Camisinha", i: "🛡️", s: "Protege dos dois lados: gravidez e DSTs", fx: () => sexoResolve(r, "camisinha") },
      { t: "Método contraceptivo", i: "💊", s: "Pílula, DIU, implante ou injeção — escolha o método", fx: () => ({ next: evEscolhaMetodo(r) }) },
      { t: "Sem nada", i: "🫀", s: "Gravidez e DSTs entram na conta", fx: () => sexoResolve(r, "sem") },
      { t: "Só carinho e conversa", i: "🫂", fx: () => { r.rel = clamp(r.rel + ri(5, 10), 0, 100); return { stats: { happy: ri(5, 9) }, text: "🫂 Vocês conversaram até tarde e dormiram de mãos dadas. Às vezes o melhor plano é nenhum plano.", k: "love" }; } }
    ]
  };
  lancarEvento(ev);
}

function evEscolhaMetodo(r) {
  return {
    id: "metodo", icone: "💊", titulo: "Qual método vocês vão usar?",
    texto: "Cada método tem uma eficácia — e nenhum deles protege contra DSTs. Só a camisinha faz os dois trabalhos.",
    opts: DATA.metodos.filter(m => m.k !== "camisinha").map(m => ({
      t: m.nome, i: m.icone, s: `eficácia ~${Math.round(m.efic * 100)}% · ${m.nota}`,
      fx: () => { r.meta.metodo = m.k; return sexoResolve(r, "metodo"); }
    }))
  };
}

function sexoResolve(r, modo) {
  const pn = r.nome.split(" ")[0];
  let prot = modo === "camisinha";
  let falhou = false;
  if (prot && chance(0.05)) { falhou = true; prot = false; }
  let eficMetodo = 0;
  if (modo === "metodo") { const m = DATA.metodos.find(x => x.k === (r.meta.metodo || "pilula")); eficMetodo = m ? m.efic : 0.9; }
  r.rel = clamp(r.rel + ri(4, 10), 0, 100);
  let text = `🔥 A noite com ${esc(pn)} foi intensa. `;
  let k = "love";
  if (falhou) { text += "De manhã veio o susto: a camisinha estava furada — velha ou mal guardada, não protegeu. "; k = "bad"; }
  const podeGrav = !mesmoSexoPar(r) && !S.flags.gestante && !S.flags.gravidezDe && r.idade < 55;
  let gravidez = false;
  let dst = null;
  if (!prot) {
    const pGrav = podeGrav ? clamp((1 - (modo === "metodo" ? eficMetodo : 0)) * 0.5 * (S.fertilidade || 1) * (r.idade < 42 ? 1 : 0.45), 0.01, 0.6) : 0;
    if (podeGrav && chance(pGrav)) gravidez = true;
    if (chance(clamp(0.06 + (S.flags.parAntigo || 0) * 0.01, 0.03, 0.14))) dst = wpick(DATA.dsts.map(d => ({ ...d, w: d.raro })));
  } else if (chance(0.012)) {
    dst = wpick(DATA.dsts.map(d => ({ ...d, w: d.raro })));
  }
  if (dst) {
    S.dsts = S.dsts || [];
    if (!S.dsts.some(x => x.k === dst.k)) {
      S.dsts.push({ k: dst.k, desde: S.ano, tratada: false });
      text += `Semanas depois vieram os sintomas: <b>${dst.nome}</b> (${dst.icone}). ${dst.nota}`;
      addStat("health", -ri(3, dst.grav * 3), true);
      k = "bad";
    }
  }
  const res = { stats: { happy: modo === "sem" ? ri(10, 18) : ri(6, 14) }, text, k };
  if (gravidez) {
    S.flags.gravidezDe = S.ano;
    res.next = evGravidez(r);
  }
  return res;
}

function evGravidez(r) {
  const pn = r.nome.split(" ")[0];
  const legal = normaAborto();
  const custoLegal = Math.round(1500 * S.custos);
  const opts = [
    { t: "Manter a gravidez", i: "🤰", s: "O bebê nasce no ano que vem", fx: () => {
      flag("gestante", true);
      return { stats: { happy: 8, health: -3 }, text: `🤰 Vocês decidiram manter. ${esc(pn)} começou a separar as primeira coisinhas — o ano que vem muda tudo.`, k: "love" };
    } },
    { t: "Manter e dar para adoção", i: "🤍", fx: () => {
      flag("gestante", true);
      flag("adocaoDecidida", true);
      return { stats: { happy: -6 }, karma: 6, text: "🤍 A decisão foi difícil e madura: o bebê nasce, uma outra família espera — e vocês guardaram o amor e entregaram o resto.", k: "warn" };
    } }
  ];
  if (legal === "legal") {
    opts.push({ t: "Aborto com médico", i: "🏥", s: `Legal no seu país — ${money(custoLegal)}, procedimento seguro`, custo: custoLegal, fx: () => {
      pay(custoLegal);
      flag("abortou", true);
      if (chance(0.06)) { addStat("health", -ri(10, 20)); return { stats: {}, text: "🏥 O procedimento foi legal, mas seu corpo teve complicação — dias difíceis com acompanhamento. Ninguém te julhou; a saúde ficou em primeiro lugar.", k: "bad" }; }
      return { stats: { happy: -8 }, text: "🏥 Você decidiu e o médico cuidou do resto. Alívio e silêncio na volta pra casa — e o direito seu, garantido em " + S.paisNome + ".", k: "warn" };
    } });
  } else if (legal === "restrito") {
    opts.push({ t: "Viajar para abortar em lugar onde é legal", i: "✈️", s: `${money(Math.round(20000 * S.custos))} · fora do seu país`, custo: Math.round(20000 * S.custos), fx: () => {
      pay(Math.round(20000 * S.custos));
      flag("abortou", true);
      return { stats: { happy: -6, money: 0 }, text: "✈️ A viagem deu certo: procedimento seguro em outro país, volta para casa em silêncio. Caríssimo — mas a decisão era sua.", k: "warn" };
    } });
  }
  opts.push({ t: "Tentar sozinha, no desespero", i: "🕯️", s: "Perigoso para a vida — e, em lugar proibido, além do risco há a lei", fx: () => {
    flag("abortou", true);
    const comp = chance(0.22);
    let text = "🕯️ Ninguém te ajudou e o corpo cobrou caro: dias de dor, febre e arrependimento. Aborto clandestino não é escolha — é urgência sem saída.";
    let k = "bad";
    if (chance(0.1) && legal === "proibido") {
      S.registro = true;
      text += " E, em " + S.paisNome + ", a tentativa vazou: a ficha suja chegou na delegacia.";
    }
    if (comp) { addStat("health", -ri(20, 34)); text += " A complicação foi séria — você quase perdeu essa vida."; if (chance(0.15)) flag("infertil", true); }
    else addStat("health", -ri(10, 20));
    addStat("happy", -16);
    return { stats: {}, text, k };
  } });
  return { id: "gravidez-surpresa", icone: "🤰", titulo: "Duas listras", texto: `O teste veio com duas listras. ${esc(pn)} olha para você, e a pergunta que ninguém fez em voz alta está na sala: o que vocês fazem agora? Em ${S.paisNome}, em ${S.ano}, aborto é ${legal === "legal" ? "legal" : legal === "restrito" ? "restrito" : "proibido"} — e as opções mudam com a lei.`, opts };
}

function evBebeNasceu() {
  const p = DATA.paises.find(x => x.k === S.pais);
  const opts = [
    { t: "Receber o bebê", i: "🍼", fx: () => {
      S.flags.gestante = false;
      S.flags.gravidezDe = 0;
      const adocao = S.flags.adocaoDecidida;
      S.flags.adocaoDecidida = false;
      if (adocao) {
        return { stats: { happy: 4 }, karma: 4, text: "🤍 O bebê nasceu e foi para a família que esperava. Vocês foram apresentados uma vez, com café e silêncio combinado. Foi o certo — e doeu menos que esperado.", k: "warn" };
      }
      const sexo = chance(0.5) ? "mulher" : "homem";
      const f = mk("filho", sexo === "mulher" ? "Filha" : "Filho", pick((sexo === "mulher" ? p.f : p.m) || p.m) + " " + S.nome.split(" ")[1], 0, 80 + ri(0, 18), sexo);
      S.rels.push(f);
      addStat("happy", 20);
      addStat("health", -5);
      return { stats: {}, text: `🍼 <b>Nasceu ${esc(f.nome.split(" ")[0])}!</b> ${sexo === "mulher" ? "Uma menina" : "Um menino"} com ${ri(2700, 4200)} gramas e a mania de dormir quando ninguém olha.`, k: "love" };
    } }
  ];
  return { id: "bebe-nasceu", icone: "👶", titulo: "O grande dia", texto: "Chegou a hora: o bebê vai nascer. O hospital, as malas e o coração na garganta — a vida de vocês dois vira outra coisa da noite para o dia.", opts };
}

/* ---------------- presente com gosto conhecido ---------------- */
function abrirPresente(r) {
  if (S.idade < 5) { UI.toast("Você tem " + S.idade + " anos — presente de verdade vem mais tarde."); return; }
  if (ago("presente" + r.key)) return UI.toast("Você já presentou " + r.nome.split(" ")[0] + " este ano.");
  spend("presente" + r.key);
  if (!r.meta.pref) r.meta.pref = pick(DATA.presentes.map(p => p.vibe));
  const pn = r.nome.split(" ")[0];
  const opcoes = shuffle(DATA.presentes).slice(0, 4);
  const ev = {
    id: "presente", icone: "🎁", titulo: "Presente para " + pn,
    texto: `Você quer presentear ${esc(pn)}. Cada pessoa tem um gosto — e você conhece o dela. Escolha com cuidado (ou não): a reação conta.`,
    opts: opcoes.map(p => {
      const custo = Math.round(p.custo * S.custos * rf(0.85, 1.2));
      return { t: p.nome, i: p.icone, s: "~" + money(custo), custo, fx: () => {
        pay(custo);
        const acertou = p.vibe === r.meta.pref;
        r.rel = clamp(r.rel + (acertou ? ri(9, 14) : ri(2, 5)), 0, 100);
        return { stats: { happy: acertou ? ri(4, 8) : ri(1, 3) },
          text: acertou ? `🎁 ${esc(pn)} abriu o pacote e os olhos brilharam: era exatamente o gosto dela. Guardou a embalagem como troféu.` : `🎁 ${esc(pn)} agradeceu com o abraço de sempre — mas o olhar disse que não era o favorito.`,
          k: acertou ? "love" : "warn" };
      } };
    }).concat([{ t: "Fazer à mão (custo quase zero)", i: "🧶", fx: () => {
      r.rel = clamp(r.rel + ri(4, 8), 0, 100);
      return { stats: { happy: ri(2, 5) }, text: "🧶 Feito à mão, com capricho e tempo — a pessoa guardou como se fosse ouro.", k: "love" };
    } }])
  };
  lancarEvento(ev);
}

/* ---------------- assassinato, inimigos e psicopatia ---------------- */
function resolverContas(alvo) {
  const pn = alvo.nome.split(" ")[0];
  const custo = Math.round(ri(40000, 120000) * S.custos);
  const ev = {
    id: "contas", icone: "🔪", titulo: "Resolver com " + pn,
    texto: `${esc(pn)} te feriu fundo — e a rua toda sabe. Dá para seguir a vida, ou dá para 'resolver'. As três portas existem; só uma não volta.`,
    opts: [
      { t: "Contratar alguém", i: "🕵️", s: `${money(custo)} · ninguém precisa saber seu nome`, custo, fx: () => {
        pay(custo);
        if (chance(0.62)) {
          alvo.vivo = false;
          S.kills = (S.kills || 0) + 1;
          S.karma = clamp(S.karma - 18, 0, 100);
          flag("mandouMatar", true);
          if (chance(0.25)) { setTimeout(() => crimePego("contratar assassinato"), 60); return { stats: { happy: -4 }, text: "🕵️ O serviço foi feito — e vazou. A polícia chegou antes do silêncio. Alguém falou.", k: "bad" }; }
          return { stats: { happy: -2 }, text: "🕵️ O nome dele sumiu das ruas como quem sai de cena sem aplauso. Você não dormiu direito nas semanas seguintes.", k: "warn" };
        }
        addStat("happy", -10);
        flag("tentativaFalhou", true);
        return { stats: {}, text: "🕵️ O contratado sumiu com parte do pagamento. Agora ele sabe seu rosto — e " + esc(pn) + " sabe que você tentou.", k: "bad" };
      } },
      { t: "Fazer pessoalmente", i: "🩸", s: "Suas mãos, seu nome, seu peso", fx: () => {
        if (chance(clamp(0.45 + (S.stats.smarts - 50) / 300 + (hasTrait("atrevido") ? 0.08 : 0), 0.1, 0.9))) {
          alvo.vivo = false;
          S.kills = (S.kills || 0) + 1;
          S.karma = clamp(S.karma - 30, 0, 100);
          flag("assassino", true);
          addStat("happy", 4);
          if (chance(0.3)) { setTimeout(() => crimePego("assassinato"), 60); return { stats: {}, text: "🩸 Deu certo — e houve testemunha. A celula te espera; a ficha também.", k: "bad" }; }
          return { stats: {}, text: "🩸 Deu certo. O corpo esquece; a mente guarda. A partir de hoje, algo em você ficou diferente.", k: "warn" };
        }
        addStat("health", -ri(12, 25));
        addStat("happy", -12);
        setTimeout(() => crimePego("tentativa de homicídio"), 60);
        return { stats: {}, text: "🩸 Deu errado: você saiu ferido(a) e ele saiu vivo — e com testemunhas. A polícia chegou rápido demais.", k: "bad" };
      } },
      { t: "Deixar para lá", i: "🕊️", fx: () => {
        S.karma = clamp(S.karma + 6, 0, 100);
        return { stats: { happy: 3 }, text: "🕊️ Você respirou e escolheu viver sem sangue na porta de casa. A rua respeita mais quem não responde na mesma moeda.", k: "good" };
      } }
    ]
  };
  lancarEvento(ev);
}

function aceitarEncomenda() {
  const ev = {
    id: "encomenda", icone: "🩸", titulo: "Uma encomenda na mesa",
    texto: "O intermediário empurra uma foto e um envelope: 'nome, rotina, foto da casa. Paga adiantado, paga no fim. Ninguém pergunta nada'.",
    opts: [
      { t: "Aceitar e cumprir", i: "💵", s: "Pago bem — e impossível de esquecer", fx: () => {
        if (chance(clamp(0.55 + (S.stats.smarts - 50) / 250 + (S.mafia ? 0.1 : 0), 0.15, 0.92))) {
          S.kills = (S.kills || 0) + 1;
          S.karma = clamp(S.karma - 25, 0, 100);
          flag("assassinoDeAluguel", true);
          const g = Math.round(ri(60000, 200000) * S.custos);
          addMoney(g);
          if (chance(0.22)) { setTimeout(() => crimePego("assassinato por encomenda"), 60); return { stats: {}, text: "💵 O serviço saiu perfeito — e a polícia estava esperando o retorno. A ficha cresceu.", k: "bad" }; }
          return { stats: { happy: -3 }, text: `💵 <b>${money(g)}</b> limpos pelo trabalho sujo. O dinheiro comprou coisas; a noite, nenhuma.`, k: "warn" };
        }
        addStat("happy", -14);
        setTimeout(() => crimePego("encomenda falhou"), 60);
        return { stats: {}, text: "🚨 A entrega saiu errado: vizinho alertou, a polícia chegou em cinco minutos. Você largou o envelope e correu — e a corrida terminou numa cela.", k: "bad" };
      } },
      { t: "Recusar e queimar o contato", i: "🔥", fx: () => {
        S.karma = clamp(S.karma + 8, 0, 100);
        return { stats: { happy: 2 }, text: "🔥 Você devolveu o envelope sem abrir e queimou o contato em público. A rua entendeu: tem gente que não se vende. E tem gente que cobra o preço.", k: "good" };
      } },
      { t: "Entregar o intermediário à polícia", i: "📞", fx: () => {
        S.karma = clamp(S.karma + 12, 0, 100);
        addMoney(Math.round(ri(5000, 20000) * S.custos));
        return { stats: {}, text: "📞 A denúncia anônima virou operação. A recompensa caiu na conta e a rua ficou sem o intermediário — e sem você na lista dele.", k: "good" };
      } }
    ]
  };
  lancarEvento(ev);
}

function evAtentado() {
  const pn = pick((S.rels.filter(r => r.vivo && r.kind === "inimigo").map(r => r.nome.split(" ")[0])) || ["alguém"]);
  const ev = {
    id: "atentado", icone: "🎯", titulo: "Alguém quer a sua vida",
    texto: `Gente demais te deve favor — ou você deve demais. Hoje, ao sair, um homem de jaqueta se afastou do portão e telefonou olhando para você. A sensação de estar sendo mirado não é paranoia.`,
    opts: [
      { t: "Contratar guarda-costas", i: "💂", s: `${money(Math.round(30000 * S.custos))} · te protege por um tempo`, custo: Math.round(30000 * S.custos), fx: () => {
        pay(Math.round(30000 * S.custos));
        if (chance(0.85)) { addStat("happy", 6); return { stats: {}, text: "💂 Os seguranças viraram sua sombra. A intenção continua lá — mas o plano deles não chega até você.", k: "good" }; }
        addStat("health", -ri(10, 20));
        return { stats: {}, text: "💂 O dinheiro atrasou o golpe, não o impediu: você saiu ferido(a) e a casa, revirada. Guarda-costas compra tempo — não paz.", k: "bad" };
      } },
      { t: "Mudar de cidade e de rosto", i: "🎭", s: `${money(Math.round(12000 * S.custos))} · recomeço no anonimato`, custo: Math.round(12000 * S.custos), fx: () => {
        pay(Math.round(12000 * S.custos));
        const cidades = DATA.cidadesPorPais[S.pais] || [];
        if (cidades.length) { const c = pick(cidades.filter(x => !S.cidade || x.k !== S.cidade.k)) || pick(cidades); S.cidade = { k: c.k, nome: c.nome, i: c.i, mul: c.mul || 1 }; }
        addStat("happy", 4);
        return { stats: {}, text: "🎭 Trocou-se endereço, bairro e rotina. A intenção fica no lugar velho; você segue em um novo.", k: "warn" };
      } },
      { t: "Pedir proteção à polícia", i: "🚓", fx: () => {
        if (chance(S.registro ? 0.3 : 0.6)) { addStat("happy", 4); return { stats: {}, text: "🚓 A patrulha passou a acompanhar você nos piores horários. Não resolve o rancor — mas resolve o hoje.", k: "good" }; }
        addStat("happy", -8);
        return { stats: {}, text: "🚓 'Impossível agora, talvez depois.' A resposta foi educada e inútil. A sensação de estar mirado ficou.", k: "bad" };
      } },
      { t: "Encarar de frente", i: "⚔️", chance: 0.3, drama: (ok) => ok ? "⚔️ Você esperou no escuro e falou baixo: 'quem mandou?'. A resposta travou na garganta do outro — e ele fugiu. Você ganhou a noite." : "⚔️ A emboscada veio como estava marcada. Faca saiu do escuro antes do seu grito.",
        fx: () => { addStat("happy", 8); flag("sobreviveuAtentado", true); return { stats: {} }; },
        fail: () => ({ death: true, causa: "assassinado", deathText: "🎯 A conta que você deixou aberto em vida fechou aos " + S.idade + " anos." }) }
    ]
  };
  return ev;
}

function evDiagnosticoPsicopatia() {
  const ev = {
    id: "psicopatia-diag", icone: "🪞", titulo: "O espelho depois dos atos",
    texto: "Depois do que você fez — e de como fez sem peso —, o psiquiatra que te avaliou não desviou o olhar: 'existe um nome para como você funciona. Não é frescura e não é monstro: é psicopatia. Quer entender o que carregamos?'",
    opts: [
      { t: "Ouvir o diagnóstico e seguir o tratamento", i: "📋", fx: () => {
        flag("psiDiag", true);
        flag("psicopatia", true);
        addStat("happy", 4);
        addStat("smarts", 3);
        return { stats: {}, text: "🪞 Entregar um nome ao que você é não te faz monstro — te dá mapa. O tratamento não muda quem você sente; aprende a administrar o que faz.", k: "warn" };
      } },
      { t: "Internação voluntária para 'se entender'", i: "🏥", s: `${money(Math.round(20000 * S.custos))} · 60 dias`, custo: Math.round(20000 * S.custos), fx: () => {
        pay(Math.round(20000 * S.custos));
        flag("psiDiag", true);
        flag("internado", true);
        addStat("happy", -10);
        log("🏥 Sessenta dias de avaliação e rotina protegida. A internação não curou quem você é — mas te deu seis meses de silêncio para decidir quem quer ser.", "warn");
        return { stats: {} };
      } },
      { t: "Recusar: 'não tenho nada'", i: "🙅", fx: () => {
        flag("psiRecusou", true);
        addStat("happy", -6);
        return { stats: {}, text: "🙅 Você bateu o pé e saiu. O rótulo fica para quando o corpo ou a lei cobrarem — e cobram.", k: "bad" };
      } }
    ]
  };
  return ev;
}

/* ---------------- máfia ---------------- */
function entrarMafia() {
  S.mafia = { nivel: 0, feitos: 0, recusas: 0 };
  addMoney(Math.round(ri(3000, 12000) * S.custos));
  S.karma = clamp(S.karma - 12, 0, 100);
  log("🕴️ A apresentação foi num fundo de quintal, sem apelido, sem juramento em voz alta: 'a partir de hoje, você é da família'.", "crime");
  UI.renderAll(); persist();
}

function trabalharMafia() {
  if (ago("mafiaTrab")) return UI.toast("A família já te deu o serviço do ano.");
  spend("mafiaTrab");
  const g = Math.round(ri(3000, 12000) * S.custos * (1 + S.mafia.nivel * 0.6));
  addMoney(g);
  S.mafia.feitos++;
  S.karma = clamp(S.karma - 4, 0, 100);
  log(`🕴️ Serviço cumprido: <b>${money(g)}</b> na mochila e um 'bem-vindo' no grupo. A organização conta feitos — e feitos viram cargo.`, "crime");
  if (chance(0.12)) setTimeout(() => crimePego("trabalho para a máfia"), 60);
  UI.refresh(); UI.renderAll(); persist();
}

function pedirPromocaoMafia() {
  if (ago("mafiaPromo")) return UI.toast("Você já pediu promoção este ano.");
  spend("mafiaPromo");
  const m = S.mafia;
  if (m.nivel >= 4) return UI.toast("Você já é o Chefe. O topo não tem degrau acima.");
  const p = clamp(0.3 + m.feitos * 0.08 + m.nivel * 0.05, 0.05, 0.9);
  if (chance(p)) {
    m.nivel++;
    m.feitos = 0;
    addStat("happy", 10);
    log(`🕴️ <b>Promovido(a): ${DATA.mafia.niveis[m.nivel]}!</b> A família reconheceu seu trabalho — e o peso que vem com ele.`, "crime");
  } else {
    addStat("happy", -4);
    log("🕴️ 'Ainda não, recruta.' O chefe sorriu sem pressa — e você saiu de lá com a humilde certeza de que ainda deve feitos.", "warn");
  }
  UI.refresh(); UI.renderAll(); persist();
}

function evPedidoMafia() {
  const m = S.mafia;
  const pool = DATA.mafia.pedidos.slice(0, Math.min(5, m.nivel + 2));
  const ped = pick(pool);
  return {
    id: "mafia-pedido", icone: ped.i, titulo: "Um pedido da família",
    texto: `O telefone tocou uma vez e parou. No papel, a mensagem que ninguém manda por escrito: <b>${ped.t}</b>. "${ped.i} Faz ou explica depois. A família cobra."`,
    opts: [
      { t: "Obedecer", i: "✅", chance: clamp(1 - ped.risco + (S.stats.smarts - 50) / 400, 0.15, 0.94), drama: (ok) => ok ? `${ped.i} O serviço saiu limpo. A organização pagou e anotou seu nome no caderno bom.` : `${ped.i} Deu errado: alguém falou, a polícia ouviu — e a ficha cresceu.`,
        fx: () => {
          const g = ri(ped.ganho[0], ped.ganho[1]);
          addMoney(g);
          m.feitos++;
          S.karma = clamp(S.karma - 8, 0, 100);
          return { stats: {}, text: `Você cumpriu o pedido e embolsou <b>${money(Math.round(g * S.custos))}</b>. Feito anotado no caderno da família.`, k: "crime" };
        },
        fail: () => { setTimeout(() => crimePego("pedido da máfia"), 60); return { stats: {}, text: "A polícia chegou antes do café. A organização sumiu — e você ficou.", k: "bad" }; } },
      { t: "Recusar o pedido", i: "🙅", fx: () => {
        m.recusas = (m.recusas || 0) + 1;
        if (m.recusas >= 2) return { next: evTraicaoMafia() };
        addStat("happy", -4);
        return { stats: {}, text: "🙅 'Não dessa vez.' O outro lado do telefone respirou fundo. Recusar uma vez é licença; recusar duas é conta a pagar.", k: "warn" };
      } },
      { t: "Denunciar a organização", i: "📞", fx: () => {
        if (chance(0.4)) {
          S.mafia = null;
          S.karma = clamp(S.karma + 15, 0, 100);
          flag("colaborou", true);
          return { stats: { happy: 6 }, text: "📞 A denúncia virou operação e proteção. Você saiu da família — e entrou num programa de proteção. A rua te chama de traidor; a lei, de colaborador.", k: "good" };
        }
        return { next: evTraicaoMafia() };
      } }
    ]
  };
}

function evTraicaoMafia() {
  const m = S.mafia;
  return {
    id: "mafia-traicao", icone: "🔪", titulo: "A família cobra a falta",
    texto: "Três pessoas de terno aparecieron na sua porta, sem amenidades: 'a família anota. Ou você paga a falta, ou sai da cidade, ou resolve no escuro'.",
    opts: [
      { t: "Pagar a falta com dinheiro", i: "💰", s: money(Math.round(80000 * S.custos)), custo: Math.round(80000 * S.custos), fx: () => {
        pay(Math.round(80000 * S.custos));
        m.recusas = 0;
        addStat("happy", -4);
        return { stats: {}, text: "💰 O dinheiro comprou sua volta para a mesa. A família aceitou — e anotou o favor que você agora deve.", k: "warn" };
      } },
      { t: "Sumir da cidade", i: "🏃", fx: () => {
        if (chance(0.55)) {
          S.mafia = null;
          const cidades = DATA.cidadesPorPais[S.pais] || [];
          if (cidades.length) { const c = pick(cidades); S.cidade = { k: c.k, nome: c.nome, i: c.i, mul: c.mul || 1 }; }
          addStat("happy", 8);
          return { stats: {}, text: "🏃 Você trocou de endereço, de número e de rotina. A máfia perdeu seu rastro — e você perdeu a vida que tinha. Troca cruel, mas viva.", k: "warn" };
        }
        addStat("health", -ri(15, 30));
        return { stats: {}, text: "🏃 Eles te acharam antes da estrada acabar. A surra foi pública e a mensagem, clara: 'não dá para fugir da família'. Você sobreviveu — por enquanto.", k: "bad" };
      } },
      { t: "Encarar", i: "⚔️", chance: 0.3, drama: (ok) => ok ? "⚔️ Você foi primeiro — e a rua respeitou: quem não treme na hora H não se domina fácil." : "⚔️ A emboscada saiu do escuro antes de você sair do portão.",
        fx: () => { S.mafia = null; flag("quebrouAFamilia", true); addStat("happy", 10); return { stats: {}, text: "⚔️ Você quebrou com a família e sobreviveu. Ninguém mais te chama de recruta — agora te chamam de 'o livre'.", k: "good" }; },
        fail: () => ({ death: true, causa: "assassinado", deathText: "🔪 A máfia não divide cargo com quem divide lealdade. Fim aos " + S.idade + " anos." }) }
    ]
  };
}

function evMafiaPromocao() {
  const m = S.mafia;
  const proximo = DATA.mafia.niveis[m.nivel + 1];
  return {
    id: "mafia-promo", icone: "🕴️", titulo: "A família te chamou",
    texto: "A reunião foi num salão fechado, com café bom e silêncio de respeito: 'seu trabalho pesou. Quer subir para <b>" + proximo + "</b>? Com o cargo vem o dinheiro — e as balas de prancheta'.",
    opts: [
      { t: "Aceitar e subir", i: "⬆️", fx: () => {
        m.nivel++;
        m.feitos = 0;
        addStat("happy", 12);
        S.karma = clamp(S.karma - 6, 0, 100);
        return { stats: {}, text: `🕴️ <b>${proximo}</b> agora é seu título na família. O salário multiplicou — e com ele, o alvo nas costas.`, k: "crime" };
      } },
      { t: "Disser que vai pensar", i: "🤔", fx: () => {
        addStat("happy", -2);
        return { stats: {}, text: "🤔 'Pensar é de vivo', riu o chefe. A proposta fica na mesa — e a mesa não espera para sempre.", k: "warn" };
      } }
    ]
  };
}

function evSairMafia() {
  return {
    id: "mafia-sair", icone: "🚪", titulo: "Bater a porta da família",
    texto: "Você decidiu sair. A pergunta é como: pedindo licença (caríssima), sumindo (correndo) ou encarando (no escuro).",
    opts: [
      { t: "Pedir licença pagando a multa de saída", i: "💰", s: money(Math.round(100000 * S.custos)), custo: Math.round(100000 * S.custos), fx: () => {
        pay(Math.round(100000 * S.custos));
        S.mafia = null;
        addStat("happy", 6);
        return { stats: {}, text: "💰 A multa saiu cara e a família aceitou com o desprezo de sempre — mas aceitou. Você é livre, e a liberdade custou o que tinha.", k: "warn" };
      } },
      { t: "Sumir sem avisar", i: "🏃", fx: () => {
        if (chance(0.5)) { S.mafia = null; addStat("happy", 10); return { stats: {}, text: "🏃 Você foi embora antes do café. A família jura que vai te achar; a cidade nova não sabe seu nome.", k: "good" }; }
        addStat("health", -ri(15, 30));
        return { stats: {}, text: "🏃 Te acharam no terceiro dia. A surra foi a mensagem; a fuga, o castigo. Você continua devendo a vida que deve.", k: "bad" };
      } },
      { t: "Encarar no escuro", i: "⚔️", chance: 0.3, fx: () => { S.mafia = null; flag("quebrouAFamilia", true); addStat("happy", 10); return { stats: {}, text: "⚔️ Quem encara de frente e sobrevive vira lenda de bairro. Você virou.", k: "good" }; },
        fail: () => ({ death: true, causa: "assassinado", deathText: "🔪 A saída da máfia cobra em moeda pesada. Fim aos " + S.idade + " anos." }) }
    ]
  };
}

/* ---------------- política: cargos, obras, leis e golpe ---------------- */
function polCargoAtual() { return S.job && S.job.pol ? DATA.cargosPol.find(c => c.k === S.job.pol) : null; }

function assumirCargo(c) {
  S.job = { k: "pol", pol: c.k, nome: c.nome, niveis: [c.nome], nivel: DATA.cargosPol.indexOf(c), icone: c.icone, salario: c.sal, perf: 60, pop: 55, anos: 0, hrs: 50, ilegal: false, chefe: { nome: "Eleitorado", cool: 50 } };
  S.poder = (S.poder || 0) + c.poder;
  S.fame = clamp(S.fame + 18, 0, 100);
  addStat("happy", 20);
  log(`🏛️ <b>Eleito(a): ${c.nome}!</b> A posse teve discurso, foto e a primeira reunião de verdade — onde o país vira planilha e a planilha vira gente.`, "fame");
}

function chanceEleicao() {
  return clamp(0.08 + (S.credibilidade || 0) / 180 + S.fame / 160 + (S.poder || 0) / 250 + S.karma / 500 + (S.stats.smarts - 50) / 400 + (hasTrait("carisma") ? 0.06 : 0) - (S.registro ? 0.25 : 0), 0.03, 0.9);
}

function cuidarCidade() {
  const c = polCargoAtual();
  if (!c || !c.cidade) return UI.toast("Só quem manda em lugar com nome pode transformar.");
  if (ago("obra" + S.ano)) return UI.toast("Uma obra por ano: a prefeitura não é caixa dois.");
  spend("obra" + S.ano);
  const custo = Math.round(ri(40000, 150000) * S.custos * (1 + DATA.cargosPol.indexOf(c) * 0.4));
  if (!pay(custo)) return UI.toast(`A obra custa ${money(custo)} — sem verba, sem foto.`);
  const obras = ["🌳 parque novo", "🏥 posto de saúde", "🏫 escola reformada", "🚍 corredor de ônibus", "💡 praça iluminada", "🌊 orla revitalizada", "🥗 feira do produtor"];
  const o = pick(obras);
  S.cidade = S.cidade || { k: null, nome: "sua cidade", mul: 1 };
  S.cidade.obras = S.cidade.obras || [];
  S.cidade.obras.push({ nome: o, ano: S.ano });
  addStat("happy", 6);
  S.fame = clamp(S.fame + 5, 0, 100);
  log(`🏗️ Com <b>${money(custo)}</b> de verba, ${S.cidade.nome} ganhou ${o}. A foto oficial saiu no jornal — e a oposição chamou de eleitoreiro.`, "fame");
  UI.refresh(); UI.renderAll(); persist();
}

function proporLei() {
  const c = polCargoAtual();
  if (!c || ["vereador"].includes(c.k)) return UI.toast("Vereador não vota lei nacional — primeiro cargo, primeiro passo.");
  if (ago("lei" + S.ano)) return UI.toast("Uma lei por ano: o Congresso não é fábrica.");
  spend("lei" + S.ano);
  const rep = repressaoAtual();
  if (rep && chance(0.45)) {
    log(`🚫 A lei nem chegou à mesa: em plena <b>${rep.nome}</b> (${rep.nota}), a censura barra o que mexe com costume. O projeto volta para a gaveta — e alguém fica de olho em você.`, "bad");
    addStat("happy", -4);
    UI.refresh(); UI.renderAll(); persist();
    return;
  }
  const lei = pick(DATA.leisPol);
  const efeitos = {
    educacao: () => { addStat("smarts", 2); addStat("happy", 3); },
    saude: () => { addStat("health", 3); },
    seguranca: () => { S.karma = clamp(S.karma - 4, 0, 100); addStat("happy", -2); },
    economia: () => { addMoney(Math.round(ri(20000, 80000) * S.custos)); },
    impostos: () => { addMoney(Math.round(ri(40000, 120000) * S.custos)); S.karma = clamp(S.karma - 6, 0, 100); },
    costumes: () => { addStat("happy", 4); flag("leiCostumes", true); }
  };
  (efeitos[lei.k] || (() => {}))();
  log(`📜 <b>${lei.icone} ${lei.nome}</b> foi aprovada: ${lei.efeito}. O país muda um degrau por vez — e dessa vez foi no seu nome.`, "fame");
  UI.refresh(); UI.renderAll(); persist();
}

function mudarPorCargo() {
  const c = polCargoAtual();
  if (!c || DATA.cargosPol.indexOf(c) < 1) return UI.toast("Só prefeito para cima troca a cidade por causa do cargo.");
  const cidades = (DATA.cidadesPorPais[S.pais] || []).filter(x => !S.cidade || x.k !== S.cidade.k);
  if (!cidades.length) return UI.toast("Não há para onde mudar dentro do país.");
  spend("mudouCargo");
  const c2 = pick(cidades);
  S.cidade = { k: c2.k, nome: c2.nome, i: c2.i, mul: c2.mul || 1 };
  S.rels.forEach(r => { if (["mae", "pai", "irma", "irmao"].includes(r.kind)) r.rel = clamp(r.rel - 6, 0, 100); });
  addStat("happy", -4);
  log(`🏙️ Por causa do cargo, a família deixou ${S.cidade.obras && S.cidade.obras.length ? "a cidade que você transformou" : "tudo o que vocês construíram"} e mudou-se para <b>${c2.nome}</b>. Cargo exige endereço novo.`, "warn");
  UI.refresh(); UI.renderAll(); persist();
}

function virarDitador() {
  const c = polCargoAtual();
  if (!c || c.k !== "presidente") return UI.toast("Só quem está no topo pode dar o golpe.");
  if ((S.poder || 0) < 70) return UI.toast("Poder insuficiente: o golpe exige controle total (poder 70+).");
  if (S.flags.ditadura) return UI.toast("Você já governa como ditador(a).");
  UI.confirm("Declarar o estado de exceção?", "Com o poder em mãos, você pode dissolver o Congresso e governar por decreto. Vai terminar em estátua — ou em exílio. Sem meio-termo.", () => {
    flag("ditadura", true);
    S.poder = 100;
    S.karma = clamp(S.karma - 30, 0, 100);
    S.fame = clamp(S.fame + 15, 0, 100);
    addStat("happy", 10);
    log("🚨 <b>O país virou sua propriedade.</b> Congresso dissolvido, imprensa sob controle, decretos substituindo leis. A história vai decidir se você foi o salvador ou o carrasco — e a história demora.", "crime");
    UI.refresh(); UI.renderAll(); persist();
  });
}

function evDitadura() {
  const roll = rnd();
  if (roll < 0.3) {
    return { id: "dit-protesto", icone: "📢", titulo: "As ruas pedem a sua cabeça",
      texto: "Multidões foram às praças com faixas, apitos e a foto do seu rosto. A repressão está autorizada — e o mundo está olhando.",
      opts: [
        { t: "Reprimir com força", i: "🚓", fx: () => { S.karma = clamp(S.karma - 10, 0, 100); addStat("happy", -6); return { stats: {}, text: "🚓 A praça esvaziou em uma noite — com gás, barricadas e imagens que deram a volta no mundo. O silêncio voltou; a raiva, não.", k: "bad" }; } },
        { t: "Dialogar e ceder um pouco", i: "🕊️", fx: () => { addStat("happy", 4); S.fame = clamp(S.fame + 4, 0, 100); return { stats: {}, text: "🕊️ Você recebeu as faixas na porta do palácio — e as fotos saíram humanas. Ditador também respira; o mundo notou.", k: "warn" }; } }
      ] };
  }
  if (roll < 0.55) {
    return { id: "dit-sancoes", icone: "🌍", titulo: "O mundo fechou a carteira",
      texto: "Sanções comerciais, congelamento de contas no exterior e investidores saindo do país. A economia sente o peso das suas decisões.",
      opts: [
        { t: "Apertar o cinto e aguentar", i: "🛡️", fx: () => { addMoney(-Math.round(ri(30000, 120000) * S.custos)); addStat("happy", -4); return { stats: {}, text: "🛡️ O país aguentou — mas o bolso de todos encolheu. Sanção não mata economia; ela rouba o futuro.", k: "bad" }; } },
        { t: "Vender o que sobrou para estrangeiros", i: "💸", fx: () => { addMoney(Math.round(ri(80000, 300000) * S.custos)); S.karma = clamp(S.karma - 8, 0, 100); return { stats: {}, text: "💸 O caixa entrou e as sanções saíram — com preço: o país foi hipotecado em nome da sua sobrevivência política.", k: "warn" }; } }
      ] };
  }
  return { id: "dit-golpe", icone: "🎖️", titulo: "Tentaram tomar o seu lugar",
    texto: "O general da guarda jurou lealdade ontem e telefonou para o país todo hoje. O golpe pode ser seu — ou contra você. Dezenas de vidas dependem da próxima frase.",
    opts: [
      { t: "Negociar com os generais", i: "🤝", chance: 0.5, drama: (ok) => ok ? "🤝 A negociação durou a noite: cargos, garantias e um silêncio combinado. O golpe morreu antes de nascer." : "🤝 A negociação foi armadilha: de manhã, o general já controlava a cidade — e você, um ex-presidente em avião.",
        fx: () => { addStat("happy", 4); return { stats: {} }; },
        fail: () => { S.flags.ditadura = false; S.job = null; S.poder = 0; addStat("happy", -20); return { stats: {}, text: "🤝 Você perdeu o poder — e a liberdade junto. O exílio foi discreto: mala, avião e uma história para contar aos netos.", k: "bad" }; } },
      { t: "Fugir do país", i: "✈️", fx: () => {
        if (chance(0.6)) {
          const outros = DATA.paises.filter(p => p.k !== S.pais);
          const p2 = pick(outros);
          S.pais = p2.k; S.paisNome = p2.nome; S.bandeira = p2.bandeira; S.custos = p2.custos;
          S.flags.ditadura = false; S.job = null; S.poder = 0;
          S.money = Math.round(S.money * 0.6);
          return { stats: { happy: -10 }, text: `✈️ O avião saiu antes do amanhecer. Você chegou em ${p2.nome} com parte do patrimônio e o resto na memória — incluindo o que não volta.`, k: "warn" };
        }
        return { death: true, causa: "assassinado", deathText: "✈️ O avião não decolou. A revolta terminou onde começou: no palácio. Fim aos " + S.idade + " anos." };
      } },
      { t: "Esmagar a conspiração", i: "⚔️", chance: 0.55, drama: (ok) => ok ? "⚔️ As prisões foram rápidas e o general, exilado. O poder continuou inteiro — e o medo, também." : "⚔️ A conspiração tinha mais gente que o seu cercado. O tanque apareceu na avenida antes do seu discurso.",
        fx: () => { addStat("happy", 8); S.karma = clamp(S.karma - 8, 0, 100); return { stats: {} }; },
        fail: () => ({ death: true, causa: "crime", deathText: "🎖️ O golpe dos generais funcionou — o seu não. Fim aos " + S.idade + " anos." }) }
    ] };
}

function evEcoTitulo() {
  const t = S.titulo;
  return { id: "eco-titulo", icone: t.icone, titulo: "Seu título nas manchetes",
    texto: `Um jornal falou de você como "<b>${t.nome}</b>" — e a frase rendeu coluna, convite e dois pedidos de entrevista. Título não é só papel: é mundo.`,
    opts: [
      { t: "Aproveitar a onda", i: "📸", fx: () => { S.fame = clamp(S.fame + 3, 0, 100); addStat("happy", 4); return { stats: {}, text: "📸 Convites, colunas e um lugar na alta sociedade. O título trabalhou enquanto você dormia.", k: "fame" }; } },
      { t: "Ignorar e seguir a vida", i: "🚶", fx: () => { addStat("smarts", 1); return { stats: {}, text: "🚶 Você leu, dobrou o jornal e seguiu. Alguns títulos são jaula; você preferiu a chave.", k: "warn" }; } }
    ] };
}

function evSintomasOcultos() {
  const custoExame = Math.round(1200 * S.custos);
  const custoParcial = Math.round(500 * S.custos);
  return {
    id: "sintomas-ocultos", icone: "🫥", titulo: "O corpo avisou baixinho",
    texto: "Cansaço que não passa, dor sem causa, um peso estranho depois de comer. Pode ser nada — ou algo que só exame de sangue conta. E exame custa dinheiro.",
    opts: [
      { t: "Painel completo de exames", i: "🧪", s: money(custoExame) + " · acha tudo", custo: custoExame, fx: () => {
        pay(custoExame);
        const ocultas = (S.doencas || []).filter(d => d.oculta);
        if (ocultas.length) {
          const nomes = ocultas.map(d => { d.oculta = false; return doencaInfo(d.k).nome; });
          return { stats: { happy: -3 }, text: `🧪 Os exames acharam: <b>${nomes.join(", ")}</b>. Descobrir cedo dói menos que descobrir tarde.`, k: "bad" };
        }
        addStat("health", 3);
        return { stats: {}, text: "🧪 Painel limpo: os sintomas eram estresse e falta de sono. O corpo só queria descanso.", k: "good" };
      } },
      { t: "Exame parcial (só o básico)", i: "💉", s: money(custoParcial) + " · pode não achar", custo: custoParcial, fx: () => {
        pay(custoParcial);
        const ocultas = (S.doencas || []).filter(d => d.oculta);
        if (ocultas.length && chance(0.6)) {
          const d = ocultas[0]; d.oculta = false;
          const info = doencaInfo(d.k);
          return { stats: {}, text: `💉 O exame parcial vazou o essencial: <b>${info.nome}</b> (${info.icone}). ${info.nota}`, k: "bad" };
        }
        return { stats: { happy: -2 }, text: "💉 'Está tudo normal' — ou o exame não olhou no lugar certo. O sintoma continua aí.", k: "warn" };
      } },
      { t: "Ignorar e torcer para passar", i: "🙈", fx: () => {
        addStat("health", -ri(5, 12));
        flag("ignorouSintomas", true);
        return { stats: {}, text: "🙈 Você engoliu o sintoma com café. Ignorar corpo não é força — é atrasar a conta, com juros.", k: "bad" };
      } }
    ]
  };
}

function evDoencaGrave() {
  const d = (S.doencas || []).find(x => { const i = doencaInfo(x.k); return i && i.grav >= 4 && !x.tratada; });
  if (!d) return null;
  const info = doencaInfo(d.k);
  const custo = Math.round(info.custo * 2 * S.custos);
  return {
    id: "doenca-grave", icone: info.icone, titulo: info.nome + " pede socorro",
    texto: `O quadro piorou: ${info.nota} Sem tratamento sério, o risco cresce a cada ano — e a conta hospitalar também.`,
    opts: [
      { t: "Tratamento agressivo no hospital", i: "🏥", s: money(custo) + " · a chance real", custo, fx: () => {
        pay(custo);
        if (chance(clamp(info.cura + 0.25, 0.1, 0.9))) {
          d.tratada = true;
          addStat("happy", 14);
          return { stats: { health: 6 }, text: `${info.icone} A medicina agressiva funcionou: <b>${info.nome}</b> sob controle. Você deve a vida a alguém que nunca te viu chorar.`, k: "good" };
        }
        addStat("health", -ri(8, 16));
        return { stats: {}, text: `${info.icone} O tratamento não pegou — e o corpo pagou o preço da tentativa. Segunda opinião, ou aceitação: as duas existem.`, k: "bad" };
      } },
      { t: "Tratamento tradicional / caseiro", i: "🌿", s: "Barato, chance pequena", fx: () => {
        if (chance(0.15)) { d.tratada = true; addStat("happy", 6); return { stats: { health: 3 }, text: "🌿 Contra tudo que você sabia, funcionou: o quadro cedeu. Às vezes a fé e a erva entraram onde a ciência não alcançou a tempo.", k: "warn" }; }
        addStat("health", -ri(6, 14));
        return { stats: {}, text: "🌿 O caseiro atrasou o sério — e o sério cobrou. Tempo é órgão também.", k: "bad" };
      } },
      { t: "Seguir a vida mesmo assim", i: "🚪", fx: () => {
        addStat("health", -ri(8, 16));
        addStat("happy", -6);
        flag("negouDoenca", true);
        return { stats: {}, text: "🚪 'Eu tô bem' virou o lema do ano. O corpo concordou por fora — e desmontou por dentro.", k: "bad" };
      } }
    ]
  };
}

function evDiscriminacao() {
  const aceito = normaAceito();
  const criminoso = aceito < 15;
  const ev = {
    id: "discriminacao", icone: "🏳️‍🌈", titulo: "Em " + S.paisNome + ", em " + S.ano + ", isso ainda pesa",
    texto: `Quem te ama sabe; o resto do mundo nem tanto. Numa ${criminoso ? "época e lugar em que ser quem você ama é crime" : "época e lugar em que ser quem você ama ainda é mal visto"}, a tolerância social é ${rotuloAceito()}. Você escolhe como atravessar isso.`,
    opts: [
      { t: "Viver no armário, em paz", i: "🤐", fx: () => {
        addStat("happy", -8);
        flag("armario", true);
        return { stats: {}, text: "🤐 O armário protege e aperta ao mesmo tempo. Você sobrevive — e guarda a inteira para quem também guarda.", k: "warn" };
      } },
      { t: "Mudar para uma cidade maior e discreta", i: "🏙️", s: money(Math.round(9000 * S.custos)), custo: Math.round(9000 * S.custos), fx: () => {
        pay(Math.round(9000 * S.custos));
        const cidades = DATA.cidadesPorPais[S.pais] || [];
        if (cidades.length) { const c = pick(cidades); S.cidade = { k: c.k, nome: c.nome, i: c.i, mul: c.mul || 1 }; }
        addStat("happy", 4);
        return { stats: {}, text: "🏙️ Cidade grande tem menos cara e mais mundo. Você recomeçou o disfarce — e ganhou ar.", k: "good" };
      } },
      { t: "Viver aos berros", i: "📢", chance: clamp(0.35 + S.fame / 250 + (hasTrait("rebelde") ? 0.1 : 0), 0.1, 0.85),
        drama: (ok) => ok ? "📢 Você foi quem você é em público — e a cidade reagiu melhor do que o medo previa. A história lembra dessas coragem." : "📢 O berro atraiu pedra: emprego, janela e parte da família. A coragem não foi de graça — mas foi sua.",
        fx: () => { addStat("happy", 10); S.fame = clamp(S.fame + 5, 0, 100); flag("vivorAlto", true); return { stats: {}, text: "📢 Você viveu sem pedir licença — e quem te viu fazer isso se permitiu também.", k: "love" }; },
        fail: () => {
          if (criminoso && chance(0.5)) {
            S.registro = true;
            S.prisao = { restante: 1, total: 1 };
            garantirPessoas("celula", 4);
            return { stats: { happy: -15 }, text: "🚨 Em " + S.paisNome + ", ser quem você ama é crime: a denúncia veio, a cela te recebeu. Um ano — e a ficha suja por um direito que não era crime nenhum.", k: "bad" };
          }
          S.rels.forEach(r => { if (["mae", "pai"].includes(r.kind)) r.rel = clamp(r.rel - 10, 0, 100); });
          return { stats: { happy: -12 }, text: "📢 A cidade respondeu com gelo: portas se fecharam, parte da família não falou por meses. Você ficou de pé — sozinho, mas de pé.", k: "bad" };
        } }
    ]
  };
  return ev;
}

/* ---------------- eventos do ano (lote época/saude/crime/política) ---------------- */
function eventosDeEpocaDoAno() {
  const out = [];
  const ocultas = (S.doencas || []).filter(d => d.oculta);
  if (ocultas.length && chance(0.5)) out.push(evSintomasOcultos());
  const temGrave = (S.doencas || []).some(d => { const i = doencaInfo(d.k); return i && i.grav >= 4 && !d.tratada; });
  if (temGrave && chance(0.6)) { const ev = evDoencaGrave(); if (ev) out.push(ev); }
  if (S.sexualidade && S.sexualidade !== "hetero" && normaAceito() < 38 && chance(0.4)) out.push(evDiscriminacao());
  if (S.mafia && !S.prisao && chance(0.7)) out.push(evPedidoMafia());
  if (S.mafia && S.mafia.nivel < 4 && S.mafia.feitos >= 3 && chance(0.45)) out.push(evMafiaPromocao());
  const inimigos = (S.rels || []).filter(r => r.vivo && r.kind === "inimigo").length;
  const perigo = inimigos >= 3 || (S.kills || 0) >= 3 || (S.mafia && S.mafia.nivel === 4);
  if (perigo && chance(0.3)) out.push(evAtentado());
  if (((S.kills || 0) >= 3 || (S.flags.crueldade || 0) >= 3) && !S.flags.psiDiag && chance(0.5)) out.push(evDiagnosticoPsicopatia());
  if (S.flags.gestante) out.push(evBebeNasceu());
  if (S.flags.ditadura && chance(0.55)) out.push(evDitadura());
  if (S.titulo && chance(0.1)) out.push(evEcoTitulo());
  if (typeof revJanela === "function" && (S.influencia || 0) >= 55 && !S.flags.revolucaoFeita && !S.prisao && chance(0.4)) out.push(evRevolucao());
  if (typeof evVicios === "function") { const ev = evVicios(); if (ev) out.push(ev); }
  if (typeof evTrabalhoInfantil === "function") { const ev = evTrabalhoInfantil(); if (ev) out.push(ev); }
  return out;
}