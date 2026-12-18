/* ============================================================
   4. Motor: criação de vida, ciclo anual, morte
   ============================================================ */
function weightedFamilia() { return wpick(DATA.familias); }

function makeName(p, gender) {
  const pool = gender === "m" ? (p.m || p.f) : (p.f || p.m);
  return pick(pool) + " " + pick(p.sob) + " " + pick(p.sob);
}

function newLife(opts) {
  opts = opts || {};
  annualBusy = false;
  const p = DATA.paises.find(x => x.k === opts.pais) || wpick(DATA.paises.map(d => ({ ...d, w: d.k === "br" ? 5 : 1 })));
  const gender = opts.gender || (chance(0.5) ? "m" : "f");
  const fam = (opts.familia && DATA.familias.find(f => f.k === opts.familia)) || weightedFamilia();
  const nome = opts.nome || makeName(p, gender);

  /* aparência e fertilidade escolhidas na criação mudam a vida inteira */
  const looksPorEscolha = {
    "comum": () => ri(35, 65),
    "alta": () => ri(65, 85),
    "deslumbrante": () => ri(82, 97)
  };
  const looksFn = looksPorEscolha[opts.aparencia] || (() => ri(15, 95));
  const fertPorEscolha = { "baixa": 0.55, "alta": 1.3 };
  const fertilidade = fertPorEscolha[opts.fertilidade] || rf(0.75, 1.25);
  const anoEscolhido = opts.ano ? clamp(Math.round(opts.ano), 1930, 2026) : null;
  const baseYear = anoEscolhido || 1990 + ri(0, 26);
  const cidadesDoPais = DATA.cidadesPorPais[p.k] || [];
  const cidade = (opts.cidade && cidadesDoPais.find(c => c.k === opts.cidade)) || (cidadesDoPais.length ? pick(cidadesDoPais) : null);
  const profEscolhida = (opts.profPais && DATA.profPais.find(x => x.k === opts.profPais)) || pick(profsDaEpoca(baseYear));
  const roupaK = (opts.roupa && DATA.roupas.find(r => r.k === opts.roupa)) ? opts.roupa : pick(DATA.roupas).k;
  const cabeloK = (opts.cabelo && DATA.cabelos.find(c => c.k === opts.cabelo)) ? opts.cabelo : pick(DATA.cabelos).k;

  S = {
    phase: "alive",
    nome, genero: gender, apelido: nome.split(" ")[0],
    pais: p.k, paisNome: p.nome, bandeira: p.bandeira, custos: p.custos,
    cidade: cidade ? { k: cidade.k, nome: cidade.nome, i: cidade.i, mul: cidade.mul || 1 } : null,
    roupa: roupaK, cabelo: cabeloK,
    ano: baseYear, anoNascimento: baseYear, idade: 0,
    avatar: "👶",
    stats: {
      happy: ri(45, 95),
      health: ri(55, 98),
      smarts: clamp(ri(20, 80) + (fam.riqueza > 1 ? 5 : 0), 1, 99),
      looks: looksFn()
    },
    familia: fam.k, familiaNome: fam.nome, ger: fam.ger,
    fertilidade: Math.round(fertilidade * 100) / 100,
    sexualidade: "hetero",
    money: Math.round(ri(0, 600) * fam.riqueza * p.riqueza),
    fame: 0, karma: 50,
    tracos: [],
    edu: { etapa: "pre", notas: ri(40, 90), reprovou: 0, curso: null, cursoAnos: 0, anosFeitos: 0, diploma: 0, tecnico: null, pos: [], bolsa: 0, universidade: null },
    job: null, aposentado: false, trabalhaHa: 0,
    bens: [], emprestimo: null, acoes: 0,
    rels: [],
    pessoas: [],
    social: { seguidores: ri(0, 30), posts: [], ultimoPost: -99 },
    repAno: {},
    flags: {},
    log: [],
    eventosVistos: [],
    usedActs: {}, viagens: 0, negocios: 0, crimesFeitos: {},
    paisesVividos: [p.k], carreirasFeitas: [], melhorCargo: null,
    faixasAntes: (LEG.unlocked || []).slice(),
    desafio: null, prisao: null, fugitivo: false, registro: false,
    doencas: [], dsts: [], kills: 0, mafia: null, julgamento: null,
    poder: 0, titulo: null, job2: null, terapiaSessao: 0, generoId: "cis",
    credibilidade: 0,
    influencia: 0,
    semente: seed
  };
  S.flags.profEscolinha = pick(p.f || p.m);

  const tituloNascer = rolarTitulo(fam, p, baseYear, gender);
  if (tituloNascer) {
    S.titulo = tituloNascer;
    S.fame = clamp(S.fame + (tituloNascer.royal ? 25 : 12), 0, 100);
    log(`${tituloNascer.icone} <b>Nobreza:</b> você nasceu <b>${tituloNascer.nome}</b>. ${tituloNascer.desc}`, "fame");
  }

  // família
  const sob = S.nome.split(" ")[1] || "";
  const mae = mk("mae", "Mãe", pick(p.f || p.m) + " " + sob, ri(21, 39), 60 + ri(0, 25), "mulher");
  mae.prof = profEscolhida ? profEscolhida.f : pick(DATA.ocupasMae);
  const pai = mk("pai", "Pai", pick(p.m || p.f) + " " + sob, ri(22, 44), 55 + ri(0, 25), "homem");
  pai.prof = profEscolhida ? profEscolhida.m : pick(DATA.ocupasPai);
  S.rels.push(mae, pai);
  const nIrmaos = wpick([{ v: 0, w: 30 }, { v: 1, w: 45 }, { v: 2, w: 20 }, { v: 3, w: 5 }]).v;
  for (let si = 0; si < nIrmaos; si++) {
    const menina = chance(0.5);
    S.rels.push(mk(menina ? "irma" : "irmao", menina ? "Irmã" : "Irmão",
      pick((menina ? p.f : p.m) || p.m) + " " + sob, ri(1, 11) + si * 2, 45 + ri(0, 40), menina ? "mulher" : "homem"));
  }
  if (fam.riqueza >= 1.2 && chance(0.5)) S.rels.push(mk("avó", "Avó", pick(p.f) + " " + sob, ri(55, 80), 60 + ri(0, 30), "mulher"));
  if (fam.riqueza >= 1.2 && chance(0.4)) S.rels.push(mk("avô", "Avô", pick(p.m) + " " + sob, ri(58, 84), 55 + ri(0, 30), "homem"));
  for (const r of S.rels) if (r.kind !== "mae" && r.kind !== "pai") r.idade = Math.max(0, r.idade);

  if (opts.tracos && opts.tracos.length) S.tracos = opts.tracos;
  else S.tracos = some(DATA.traits.map(t => t.k), ri(1, 2));

  log(`💠 <b>${S.nome}</b> nasceu${S.cidade ? ` em <b>${esc(S.cidade.nome)}</b>` : ""}, ${S.paisNome}, no dia ${ri(1, 28)}/${ri(1, 12)}/${S.anoNascimento}. Família ${fam.nome.toLowerCase()} — mãe ${mae.prof}, pai ${pai.prof}.`, "birth");
  const roupa = DATA.roupas.find(r => r.k === S.roupa);
  if (roupa && roupa.fx) addStats(roupa.fx);
  const mundoAno = DATA.eventosMundo.find(e => e.a === S.anoNascimento);
  if (mundoAno) log(`${mundoAno.i} <b>No mundo, em ${S.anoNascimento}:</b> ${mundoAno.t}`, "school");
  else {
    const era = (DATA.eventosEras[p.k] || []).find(e => S.anoNascimento >= e.de && S.anoNascimento <= e.ate);
    if (era) log(`${era.i} <b>${p.nome}, por ${era.de}–${era.ate}:</b> ${era.t}`, "school");
  }
  log(`Traços de personalidade: ${S.tracos.map(t => "<b>" + DATA.traits.find(x => x.k === t).nome + "</b>").join(", ")}.`, "school");
  const atritosNascer = DATA.tracosEmAtrito(S.tracos);
  if (atritosNascer.length) log(`⚡ ${atritosNascer.map(x => x.txt).join(" ")}`, "warn");

  UI.renderAll();
  persist();
  return S;
}

function mk(kind, rotulo, nome, idade, rel, sexo) {
  return {
    key: kind + "_" + Math.floor(rnd() * 100000), kind, rotulo, nome,
    idade: Math.max(0, Math.round(idade)), rel: clamp(rel, 0, 100), vivo: true, sexo,
    prof: null, meta: {}
  };
}

/* ---------- registro da vida ---------- */
function log(txt, kind) {
  S.log.push({ i: S.idade, a: S.ano, t: txt, k: kind || "" });
  if (S.log.length > 900) S.log.splice(0, S.log.length - 900);
  UI.pushEntry(S.log[S.log.length - 1]);
}

/* ---------- aplicar efeitos ---------- */
function applyFx(fx) {
  if (!fx) return;
  if (fx.stats) addStats(fx.stats);
  if (fx.money) { addMoney(fx.money); }
  if (fx.fame) S.fame = clamp(S.fame + fx.fame, 0, 100);
  if (fx.karma) S.karma = clamp(S.karma + fx.karma, 0, 100);
  if (fx.flags) for (const k in fx.flags) S.flags[k] = fx.flags[k];
  if (fx.rels) for (const r of fx.rels) {
    const target = S.rels.find(x => x.key === r.key);
    if (target) target.rel = clamp(target.rel + r.d, 0, 100);
  }
  if (fx.notas) S.edu.notas = clamp(S.edu.notas + fx.notas, 0, 100);
  if (fx.perf && S.job) S.job.perf = clamp(S.job.perf + fx.perf, 0, 100);
  if (fx.jobSalDrop && S.job) S.job.salario = Math.round(S.job.salario * fx.jobSalDrop);
  if (fx.job === true) perderEmprego("o desdobramento deste evento");
  else if (typeof fx.job === "function") fx.job(S);
}

/* ---------- perder o emprego (lista negra permanente) ---------- */
function arquivar(j) {
  S.melhorCargo = (!S.melhorCargo || S.melhorCargo.salario < j.salario) ? { nome: j.nome, salario: j.salario } : S.melhorCargo;
  if (!S.carreirasFeitas.includes(j.k)) S.carreirasFeitas.push(j.k);
}

function perderEmprego(motivo) {
  const j = S.job; if (!j) return;
  S.blacklist = S.blacklist || [];
  if (!S.blacklist.includes(j.k)) S.blacklist.push(j.k);
  arquivar(j);
  S.job = null;
  log(`📄 Fim do seu contrato como <b>${j.nome}</b> — ${motivo}. Essa empresa nunca mais te recontrata.`, "bad");
  addStat("happy", -12);
}

/* ============================================================
   Ciclo anual
   ============================================================ */
let annualBusy = false;

function ageUp() {
  if (!S || S.phase !== "alive" || annualBusy) return;
  annualBusy = true;
  S.idade++;
  S.ano++;
  S.usedActs = {};
  S.repAno = {};
  S.estudadoAno = false;
  S.fezTrabalhoAno = false;
  UI.yearMarker();

  // prisão consome o ano
  if (S.prisao) {
    S.prisao.restante--;
    log(`🔒 Mais um ano cumprindo pena. Faltam <b>${Math.max(0, S.prisao.restante)}</b>.`, "crime");
    if (S.prisao.restante <= 0) {
      S.prisao = null;
      flag("saiuDaPrisao", true);
      flag("acabouPena", true);
      log("🚪 Você saiu pela portaria com uma sacola de plástico e uma ficha suja.", "good");
    }
  }

  const fila = [];

  if (!S.prisao) { dinheiroTick(); trabalhoTick(); }
  else prisaoTick();
  driftTick();
  escolaTick();
  /* gera colegas fixos assim que a vida escolar começa — eles têm memória e agem sozinhos */
  if (S.idade >= 2 && S.edu.etapa === "pre" && !S.naoFreq) garantirPessoas("escolinha", 3);
  if (S.idade >= 6 && ["fund", "medio"].includes(S.edu.etapa)) garantirPessoas("turma", S.idade < 15 ? 5 : 4);
  relsTick();
  bensTick();
  desafioTick();
  atritoTick();
  mundoTick();
  npcTick();
  socialTick();
  /* módulos profundos (67-71): cidade viva, arte, dor, cartas, fotos, capítulos */
  if (typeof tickAmbienteProfundo === "function") tickAmbienteProfundo();
  const morteDoenca = saudeTick();
  if (morteDoenca) { annualBusy = false; return die("doenca", morteDoenca); }
  vicioTick();
  viciosTick();
  job2Tick();
  if (S.idade < 35) S.netWorthBefore35 = Math.max(S.netWorthBefore35 || 0, netWorth());
  verificarFaixas();

  // morte por causas naturais / vigor zerado
  const mc = mortalidade();
  if (chance(mc)) {
    annualBusy = false;
    const corpoFraco = S.stats.health <= 25;
    const causa = S.idade > 70 ? "velhice" : corpoFraco ? "vigor" : "acidente";
    return die(causa, corpoFraco && S.idade <= 70 ? "O corpo não aguentou o ritmo. Fim aos " + S.idade + " anos." : null);
  }

  // eventos do ano
  const candidatos = eventosDoAno();
  const n = candidatos.length > 2 ? ri(1, 2) : candidatos.length;
  for (let i = 0; i < n; i++) fila.push(candidatos[i]);

  const marcos = marcoDoAno();
  if (marcos) fila.unshift(marcos);
  for (const ev of eventosDinamicosDoAno()) { if (fila.length < 3) fila.push(ev); }
  for (const ev of eventosDeEpocaDoAno()) { if (fila.length < 4) fila.push(ev); }
  /* memória viva, mundo vivo, vida interior e gerações — um evento profundo por ano no máximo */
  for (const ev of eventosProfundos()) { if (fila.length < 5) fila.push(ev); }

  S.pending = fila.map(e => e.id);
  if (fila.length) {
    showNextEvent(fila, () => { annualBusy = false; afterAge(); aiMomentoAutomatico(); });
  } else {
    annualBusy = false;
    afterAge();
  }
}

/* ---------- dentro da prisão ---------- */
function prisaoTick() {
  if (S.job) { perderEmprego("você não pode trabalhar preso"); }
  addStat("happy", -ri(2, 6), true);
  addStat("health", chance(0.4) ? -ri(0, 4) : ri(0, 3), true);
}

/* ---------- marcos obrigatórios por idade ---------- */
function marcoDoAno() {
  const a = S.idade;
  if (a === 1) return { id: "marco1", icone: "🎂", titulo: "Primeiro ano de vida", texto: "Você engatinha, derruba controle remoto e aprende que existe um mundo maior que a sala.", note: "Marcos de vida", opts: [
    { t: "Andar antes de falar", i: "🚶", fx: () => { log("🚶 Você andou cedo e caiu muito. Falou tarde e pouco.", "good"); return S_(4, 0, 2); } },
    { t: "Falar antes de andar", i: "🗣️", fx: () => { log("🗣️ Suas primeiras palavras foram um nome e uma reclamação.", "good"); return S_(4, 0, 5, -1); } }
  ] };
  if (a === 5) return { id: "marco5", icone: "🖍️", titulo: "Jardim de infância", texto: "Primeira vez longe da sua mãe por cinco horas. Tinjinha, roda de conversa e cheiro de tinta.", opts: [
    { t: "Fazer um amigo imediato", i: "🧒", fx: () => { const f = novoAmigo(); f.idade = a; f.rel = 70; S.rels.push(f); log(`🧒 Você e <b>${esc(f.nome.split(" ")[0])}</b> dividiram a mesma cadeira o ano todo.`, "love"); return S_(10, 0, 2); } },
    { t: "Passar o ano sozinho desenhando", i: "🎨", fx: () => { log("🎨 Você desenhou sozinho em silêncio. A professora guardou todos os desenhos.", "warn"); return S_(-3, 0, 7); } }
  ] };
  if (a === 13) return { id: "marco13", icone: "🚲", titulo: "A adolescência bateu na porta", texto: "Mudou a voz, mudou o humor, mudou o que os outros acham de você.", opts: [
    { t: "Testar limites", i: "😈", fx: () => { log("😈 Você provou cada regra da casa para ver onde quebrava.", "warn"); return { ...S_(6, 0, -2), karma: -4 }; } },
    { t: "Mergulhar em um interesse", i: "🔭", fx: () => { log("🔭 Você escolheu uma coisa e virou obsessivo nela.", "school"); return S_(-2, 0, 10); } }
  ] };
  if (a === 18) return { id: "marco18", icone: "🪪", titulo: "Maior de idade", texto: "A partir de hoje o jogo é seu: emprego, contas, casamento, crime e tudo o que vier junto.", opts: [
    { t: "Comemorar com os amigos", i: "🥳", fx: () => { log("🥳 Você fez uma festa que os vizinhos lembram até hoje.", "love"); return S_(14, -4); } },
    { t: "Assumir responsabilidade no dia 1", i: "📋", fx: () => { log("📋 Você abriu uma conta, arrumou trabalho e cortou a festa.", "good"); return S_(-4, 0, 6); } }
  ] };
  if (a === 40) return { id: "marco40", icone: "🎈", titulo: "Quarenta anos", texto: "Metade do caminho — ou dois terços, dependendo do quanto você cuidou da Saúde.", opts: [
    { t: "Festa grande", i: "🎉", fx: () => { pay(Math.min(Math.max(S.money * 0.04, 1500), 60000)); log("🎉 Você reuniu todo mundo que importa. Faltou alguém que também importava.", "love"); return S_(16, -3); } },
    { t: "Revisar a vida em silêncio", i: "🌒", fx: () => { log("🌒 Você fez a contabilidade do que deu certo. Doeu e organizou.", "school"); return S_(-4, 0, 8); } }
  ] };
  if (a === 65) return { id: "marco65", icone: "🌇", titulo: "A hora da aposentadoria", texto: "A idade te empurra para fora do mercado. Dá para segurar o cargo por mais alguns anos.", opts: [
    { t: "Parar de trabalhar", i: "🏖️", fx: () => { if (S.job) { aposentar(); } else { S.aposentado = true; S.pensao = S.pensao || 1800; log("🏖️ Você formalizou a aposentadoria.", "good"); } return S_(12, 4); } },
    { t: "Trabalhar até onde der", i: "⚙️", fx: () => { log("⚙️ Você ficou no emprego. Dinheiro e rotina valem mais que descanso.", "warn"); return { ...S_(-4, -6), perf: 8 }; } }
  ] };
  return null;
}

/* ---------- desafio ativo ---------- */
const DESAFIOS = [
  { k: "rico", nome: "Do zero ao milhão", desc: "Terminar a vida com patrimônio acima de R$ 1 milhão.", check: () => netWorth() >= 1000000 },
  { k: "fama", nome: "Astro", desc: "Chegar a 80 de fama antes dos 35.", check: () => S.fame >= 80 && S.idade <= 35 },
  { k: "estudioso", nome: "Doutor(a)", desc: "Concluir uma pós-graduação.", check: () => S.edu.diploma >= 4 },
  { k: "bandido", nome: "Foragido", desc: "Viver 30 anos com ficha suja e morrer assim.", check: () => !!S.registro && S.idade >= 60 },
  { k: "familiao", nome: "Patriarca", desc: "Criar 4 filhos até a vida adulta.", check: () => S.rels.filter(r => r.kind === "filho" && r.idade >= 18).length >= 4 }
];
function desafioTick() {
  if (!S.desafio) return;
  if (S.flags.desafioVencido) return;
  const d = DESAFIOS.find(x => x.k === S.desafio.k);
  if (d && d.check()) {
    flag("desafioVencido", true);
    log(`🏆 <b>Desafio vencido:</b> ${d.nome}. Isso fica registrado para sempre.`, "fame");
    addStat("happy", 18);
    LEG.coin = (LEG.coin || 0) + 1;
  }
}

function afterAge() {
  if (S.idade === 18) UI.tip("Aos 18 o jogo abre de verdade: Ocupações, Relacionamentos e Bens ficam liberados.");
  if (S.idade === 50) log("🪞 Meia-idade. Hora de olhar para trás — e para o extrato bancário.", "warn");
  persist();
  UI.renderAll();
}

/* ---------- dinheiro ---------- */
function dinheiroTick() {
  const c = S.custos;
  let entrada = 0, saida = 0;
  if (S.job && !S.job.ilegal) entrada += S.job.salario * 12;
  else if (S.job && S.job.ilegal) entrada += S.job.salario;
  if (S.aposentado && S.pensao) entrada += S.pensao * 12;
  for (const b of S.bens) if (b.aluguel) entrada += b.aluguel * 12 * 0.7;

  // custo de vida = quem sustenta a casa
  const dependentes = S.rels.filter(r => r.vivo && r.kind === "filho" && r.idade < 18).length;
  let custoBase = (S.idade >= 18 ? 1750 : 620) * c;
  if (S.job && S.job.moradia) custoBase *= 1.2;
  custoBase += dependentes * 780 * c;
  if (S.rels.some(r => r.vivo && r.kind === "par" && r.meta.casado)) custoBase += 900 * c;
  for (const b of S.bens) { if (b.manut) custoBase += b.manut * 12 * c; if (b.debt) { const p = Math.min(b.debt, b.debt / Math.max(1, (b.anosRestantes || 20))); custoBase += p * 12; b.debt = Math.max(0, b.debt - p * 12); } }
  if (hasTrait("mão-fechada")) custoBase *= 0.85;
  saida += custoBase;

  if (S.emprestimo) {
    const parcela = S.emprestimo.valor / Math.max(1, S.emprestimo.anos);
    const juros = parcela * S.emprestimo.juros;
    saida += parcela + juros;
    S.emprestimo.valor = Math.max(0, S.emprestimo.valor - parcela);
    if (S.emprestimo.valor <= 0) { log("🧾 Empréstimo quitado. Alívio no orçamento.", "money"); S.emprestimo = null; }
  }

  if (S.idade < 14) {
    const fam = DATA.familias.find(f => f.k === S.familia) || { riqueza: 0.4 };
    if (chance(0.6)) { const g = Math.round(ri(50, 420) * c * (0.35 + Math.min(fam.riqueza, 8) * 0.45)); addMoney(g); log(`🎁 <b>${money(g)}</b> entre presentes de aniversário e mesada dos tios.`, "money"); }
  }
  if (entrada || saida) {
    addMoney(entrada - saida);
    if (S.idade < 14 && S.money < 0) S.money = 0;
    if (S.idade >= 18) {
      if (S.money < 0) {
        if (S.money < -40000 * c) {
          log("🏦 O banco cortou seu crédito e a vida ficou apertada de verdade. Felicidade em queda.", "bad");
          addStat("happy", -6); addStat("health", -2);
        } else log(`💸 Contas passaram da renda em <b>${money(saida - entrada)}</b>.`, "bad");
      } else if (entrada > saida && S.job) {
        if (S.idade % 5 === 0) log(`🏦 Você guardou um pouco. Patrimônio total: <b>${money(netWorth())}</b>.`, "money");
      }
    }
  }
}

/* ---------- deriva dos atributos ---------- */
function driftTick() {
  const a = S.idade, h = S.stats.health;
  // infância: corpo cresce
  if (a < 18) { addStat("health", a < 6 ? ri(0, 2) : ri(-1, 2), true); addStat("smarts", ri(0, 2), true); }
  // a partir dos 30 o vigor escorre — sem doença, só o peso dos anos
  if (a >= 30) {
    let d = -Math.max(1, Math.round((a - 28) / 6));
    if (S.flags.gymStreak >= 3) d += 2;
    if (hasTrait("obstinado")) d += 1;
    addStat("health", d, true);
  }
  if (a >= 45) addStat("looks", -Math.max(1, Math.round((a - 42) / 7)), true);
  if (a >= 65) { addStat("health", -ri(1, 3), true); addStat("smarts", chance(0.4) ? -1 : 0, true); }
  // felicidade volta ao centro
  S.stats.happy += (55 - S.stats.happy) * 0.06;
  if (hasTrait("perfeccionista")) addStat("happy", -1, true);
  if (S.job && S.job.perf < 25) addStat("happy", -2, true);
  if (S.fame > 55) addStat("happy", 1, true);
  S.stats.happy = clamp(S.stats.happy, 0, 100);
}

/* ---------- mortalidade (sem doenças) ---------- */
function mortalidade() {
  const a = S.idade, h = S.stats.health;
  if (a < 45) return 0.0022 * (1 + (70 - h) / 90) * a / 45;
  let p = Math.pow((a - 42) / 58, 2.7) * 0.62;
  p *= (1.55 - (h - 55) / 100 * 1.05);
  if (a > 105) p += 0.25;
  return clamp(p, 0, 0.98);
}

/* ============================================================
   Morte e encerramento
   ============================================================ */
function die(causa, detalhe) {
  if (S.phase === "dead") return;
  S.phase = "dead";
  annualBusy = false;
  let texto, icone;
  if (causa === "velhice") { icone = "🕊️"; texto = `Morreu de <b>velhice</b>, dormindo, aos ${S.idade} anos.`; }
  else if (causa === "crise") { icone = "🌑"; texto = detalhe || `Você não resistiu àquela noite. Fim aos ${S.idade} anos.`; }
  else if (causa === "vigor") { icone = "🫥"; texto = detalhe || `O corpo chegou ao limite. Fim aos ${S.idade} anos.`; }
  else if (causa === "acidente") { icone = "💥"; texto = detalhe || `Um acidente acabou com tudo aos ${S.idade} anos.`; }
  else if (causa === "crime") { icone = "⛓️"; texto = detalhe || `A vida que você escolheu cobrou a conta aos ${S.idade} anos.`; }
  else if (causa === "doenca") { icone = "🏥"; texto = detalhe || `Uma doença venceu a luta aos ${S.idade} anos.`; }
  else if (causa === "assassinado") { icone = "🎯"; texto = detalhe || `Você foi assassinado(a) aos ${S.idade} anos.`; }
  else { icone = "⚰️"; texto = detalhe || `Morreu aos ${S.idade} anos.`; }
  S.causaMorte = { causa, texto, icone };
  log(`💀 ${texto}`, "bad");
  verificarFaixas();
  registrarLegado();
  persist();
  UI.deathScreen();
}

/* ---------- faixas vivas: conquistou, ganhou na hora ---------- */
function verificarFaixas() {
  if (!DATA.faixas) return;
  const resumo = { idade: S.idade, patrimonio: netWorth() };
  const novas = [];
  for (const r of DATA.faixas) {
    if ((LEG.unlocked || []).includes(r.k)) continue;
    let ok = false;
    try { ok = !!r.check(S, resumo); } catch (e) { ok = false; }
    if (ok) { LEG.unlocked.push(r.k); novas.push(r); }
  }
  if (novas.length) {
    save(LEGACY_KEY, LEG);
    for (const r of novas) { log(`🎗️ <b>Faixa conquistada:</b> ${r.icone} ${r.nome} — ${r.desc}`, "fame"); UI.toast(`🎗️ ${r.nome}`); }
  }
}

/* ---------- arquivar uma vida abandonada antes da morte ---------- */
function arquivarViva() {
  if (!S || S.phase !== "alive") return;
  LEG.stats.lives++;
  if (S.idade > LEG.stats.best) LEG.stats.best = S.idade;
  LEG.lives.unshift({
    nome: S.nome, idade: S.idade, pais: S.paisNome, causa: "abandono",
    patrimonio: netWorth(), fama: S.fame, stats: { ...S.stats }, ano: S.ano,
    tracos: S.tracos.slice(), job: S.job ? S.job.nome : null
  });
  if (LEG.lives.length > 40) LEG.lives.pop();
  save(LEGACY_KEY, LEG);
}

function registrarLegado() {
  LEG.stats.lives++;
  if (S.idade > LEG.stats.best) LEG.stats.best = S.idade;
  LEG.stats.deaths[S.causaMorte.causa] = (LEG.stats.deaths[S.causaMorte.causa] || 0) + 1;
  const resumo = {
    nome: S.nome, idade: S.idade, pais: S.paisNome, causa: S.causaMorte.causa,
    patrimonio: netWorth(), fama: S.fame, stats: { ...S.stats }, ano: S.ano,
    tracos: S.tracos.slice(), job: S.job ? S.job.nome : null
  };
  LEG.lives.unshift(resumo);
  if (LEG.lives.length > 40) LEG.lives.pop();
  // faixas
  for (const r of DATA.faixas || []) { try { if (r.check(S, resumo)) LEG.unlocked.includes(r.k) || LEG.unlocked.push(r.k); } catch (e) { } }
  save(LEGACY_KEY, LEG);
}
