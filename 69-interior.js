/* ============================================================
   69. Vida interior: sonhos simbólicos por aflição real do momento,
   a voz interior entre os anos, a arte que amadurece (ou morre na
   gaveta) e as cápsulas do tempo — cartas para o futuro, para os
   descendentes e para pessoas específicas.
   ============================================================ */

/* ---------------- sonhos simbólicos ---------------- */
const SONHOS = {
  culpa: { i: "🌑", txt: () => `Você sonhou que carregava ${pick(["uma caixa sem fundo", "uma pedra que crescia a cada passo", "um nome que você não conseguia dizer em voz alta"])} e ninguém na rua olhava para você — ${pick(["todo mundo olhava para o chão", "todo mundo sabia e ninguém comentava"])}. No sonho você entende: a caixa é o que você não consertou.`, msg: () => pick(["algo pede conserto", "alguém pede uma conversa", "você pede perdão — a si primeiro"]) },
  medo: { i: "🕳️", txt: () => `Você sonhou que o chão da casa virava água escura e a casa continuava flutuando. Você ${pick(["não chorava", "procurava um adulto que não estava em lugar nenhum", "já sabia nadar e achava isso estranho"])}.`, msg: () => pick(["o medo precisa de nome", "a base precisa de reforço", "você aguenta mais do que acha"]) },
  amor: { i: "💌", txt: () => `Você sonhou com ${pick(["uma carta sem selo", "uma mão estendida numa estação de trem", "uma mesa posta para dois numa casa vazia"])} e acordou com o coração acelerado de quem correu a vida inteira sem perceber.`, msg: () => pick(["o corpo sabe o que a boca nega", "falta dizer algo em voz alta", "presença vale mais que presente"]) },
  dinheiro: { i: "💸", txt: () => `Você sonhou que contava dinheiro e as notas viravam ${pick(["folhas secas", "fotos de gente que você amou", "boletos vencidos"])} no meio da contagem. Acordou com a mão fechada.`, msg: () => pick(["dinheiro não é a medida de tudo", "a ansiedade cobra juros em sonhos", "bastar pode ser suficiente"]) },
  trabalho: { i: "⚙️", txt: () => `Você sonhou que trabalhava numa máquina que ${pick(["nunca parava", "era menor a cada dia", "só sua — e vazia"])} e o contracheque saía em branco. No sonho, você já sabia o valor de cor.`, msg: () => pick(["trocar de esteira antes que a esteira troque você", "descanso não é recompensa, é base", "ofício precisa de sentido"]) },
  familia: { i: "🏠", txt: () => `Você sonhou com a casa da infância ${pick(["com as paredes mais finas", "com a porta dos fundos aberta para um quintal que não existia mais", "com a mesa maior que a sala"])} e alguém chamava todo mundo para o jantar — ${pick(["e faltava sempre um lugar", "e todos respondiam ao mesmo nome"])}.`, msg: () => pick(["a infância ainda mora nos reflexos", "ligar para quem ficou custa pouco e paga muito", "casas voltam quando a gente lembra"]) },
  liberdade: { i: "🕊️", txt: () => `Você sonhou que corria por um campo sem cerca e, ao acordar, a sensação do vento ficou no rosto por minutos. A vida diária pesou o dobro na hora do café.`, msg: () => pick(["o corpo pede horizonte", "um plano pequeno já é uma porta", "nem toda jaula tem grade"]) },
  morte: { i: "🕯️", txt: () => `Você sonhou com o seu próprio enterro e, do lugar de quem assiste, notou ${pick(["quem faltava mais do que devia", "o quanto as pessoas ainda se amavam ali", "que a vida era agora — e não depois"])} . Acordar foi estranho: o sonho era pior que a verdade, ou melhor?`, msg: () => pick(["viver hoje é o único antídoto", "as pessoas valem mais que os planos", "o tempo não negocia"]) }
};

function qualSonho() {
  const c = [];
  if ((S.karma || 50) < 40) c.push("culpa");
  if (S.stats.health < 40) c.push("medo");
  if (S.money < 0) c.push("dinheiro");
  if ((S.rels || []).some(r => r.vivo && r.kind === "par" && r.rel < 45)) c.push("amor");
  if (S.job && S.stats.happy < 45) c.push("trabalho");
  if (S.idade >= 55) c.push("morte");
  if (S.idade >= 18 && S.idade <= 30 && S.fame < 10) c.push("liberdade");
  if ((S.rels || []).some(r => ["mae", "pai", "irma", "irmao"].includes(r.kind))) c.push("familia");
  if (!c.length) c.push("familia", "amor", "liberdade");
  return pick(c);
}

function evSonho() {
  const stress = S.stats.happy < 45 || S.stats.health < 40;
  if (S.idade < 5 || !chance(stress ? 0.3 : 0.1)) return null;
  const k = qualSonho();
  const s = SONHOS[k];
  return {
    id: "dyn_sonho_" + S.ano, icone: s.i, titulo: "O sonho de " + S.ano,
    texto: () => s.txt(),
    opts: [
      { t: "Anotar o sonho no caderno", i: "📓", fx: () => {
          addStat("smarts", ri(1, 4)); addStat("happy", ri(1, 3));
          log(`📓 Você anotou o sonho: ${esc(s.msg())}. Sonho anotado é sonho entendido — e entendido é peso a menos na mochila do dia.`, "good");
          return { stats: {} };
        } },
      { t: "Contar para alguém de confiança", i: "🗣️", fx: () => {
          addStat("happy", ri(3, 7));
          log(`🗣️ Você contou o sonho e a reação foi ${pick(["um riso mole de quem entendeu", "um 'eu também sonhei assim' que valeu a manhã", "um abraço sem pergunta nenhuma"])} Sonho dividido dura menos na cabeça e mais no coração.`, "love");
          return { stats: {} };
        } },
      { t: "Sacudir e seguir o dia", i: "🚿", fx: () => {
          addStat("happy", ri(0, 2));
          log(`🚿 Você sacudiu o sonho no banho. Alguns sonhos são só o dia empilhando assunto pendente — mas tem sonho que volta só porque foi ignorado.`, "warn");
          return { stats: {} };
        } }
    ]
  };
}

/* ---------------- a voz interior ---------------- */
const VOZES = [
  { q: "O que você quer da vida?", ops: [
      { t: "Uma família — casa cheia e mesa posta", i: "🏡", fx: () => { flag("caminhoFamilia", true); addStat("happy", ri(2, 6)); log(`🏡 A voz interior respondeu: família. ${pick(["Não é certeza — é vontade.", "É o tipo de resposta que a gente dá e depois prova nos anos.", "Você anotou a resposta e assinou embaixo com o dedo."])}`, "love"); return { stats: {} }; } },
      { t: "Trabalho bem feito e independência", i: "💼", fx: () => { flag("caminhoTrabalho", true); addStat("smarts", ri(1, 4)); log(`💼 A voz disse: ofício. ${pick(["Dinheiro próprio é liberdade com endereço.", "Você quer construir algo que aguente chuva.", "Trabalhar bem é a única vingança que sai barata."])}`, "good"); return { stats: {} }; } },
      { t: "Criar algo que fique", i: "🎨", fx: () => { flag("caminhoArte", true); addStat("happy", ri(2, 5)); log(`🎨 A voz disse: criar. ${pick(["Deixar algo no mundo antes de sair dele.", "A arte não paga aluguel — mas paga a vida.", "Você quer ser lembrado(a) pelo que fez, não pelo que teve."])}`, "fame"); return { stats: {} }; } },
      { t: "Liberdade — muitos horizontes, pouca raiz", i: "🧭", fx: () => { flag("caminhoLiberdade", true); addStat("happy", ri(2, 5)); S.fame = clamp(S.fame + 1, 0, 100); log(`🧭 A voz disse: horizonte. ${pick(["A vida como mapa em branco, não como contrato assinado.", "Você quer caber em mais de uma cidade.", "Liberdade tem preço — e a voz já sabe qual é."])}`, "good"); return { stats: {} }; } },
      { t: "Paz — vida sem incêndio", i: "🕊️", fx: () => { flag("caminhoPaz", true); addStat("happy", ri(3, 7)); addStat("health", ri(1, 4)); log(`🕊️ A voz disse: paz. ${pick(["Nenhuma guerra diária, nenhuma pressa morta.", "A ansiedade tem limite — e você escolheu o lado contrário.", "Calmaria não é preguiça; é manutenção de alma."])}`, "good"); return { stats: {} }; } },
      { t: "Poder — para não ser atropelado(a)", i: "👑", fx: () => { flag("caminhoPoder", true); S.karma = clamp((S.karma || 50) - 1, 0, 100); log(`👑 A voz disse: peso. ${pick(["Quem não tem poder vira moeda de troca dos que têm.", "Você não quer dominar ninguém — quer nunca mais ser dominado(a).", "Poder muda quem te olha; nem sempre quem você é."])}`, "warn"); return { stats: {} }; } }
    ] }
];

function evVozInterior() {
  if (S.idade < 13 || flag("ouviuVoz") || !chance(0.18)) return null;
  flag("ouviuVoz", true);
  const v = VOZES[0];
  return {
    id: "dyn_voz_" + S.ano, icone: "🌀", titulo: "A voz entre os anos",
    texto: () => `De madrugada, sem música nem testemunha, a sua própria voz pergunta: <b>${v.q}</b> Não é pergunta de sono — é a única honesta que sobra quando o dia acaba.`,
    opts: v.ops
  };
}

/* ---------------- arte que amadurece ---------------- */
DATA.artes = [
  { k: "pintura", nome: "Pintura", i: "🎨", min: 4 },
  { k: "violao", nome: "Violão", i: "🎸", min: 6 },
  { k: "escrita", nome: "Escrita de poemas e contos", i: "✍️", min: 8 },
  { k: "danca", nome: "Dança", i: "💃", min: 4 },
  { k: "cozinha", nome: "Cozinha de verdade", i: "🍲", min: 8 },
  { k: "fotografia", nome: "Fotografia", i: "📷", min: 12 },
  { k: "teatro", nome: "Teatro", i: "🎭", min: 10 },
  { k: "escultura", nome: "Escultura e trabalho manual", i: "🗿", min: 10 },
  { k: "violino", nome: "Violino", i: "🎻", min: 5 },
  { k: "caligrafia", nome: "Caligrafia", i: "🖋️", min: 9 }
];

function arteInfo() { return DATA.artes.find(a => a.k === (S.arte || {}).k) || null; }

function arteTick() {
  if (!S.arte) return;
  const a = S.arte;
  if (!S.usedActs.arte && a.nivel > 0) {
    /* ano sem prática: a arte murcha devagar — talento sem rega é gaveta */
    a.nivel = clamp(a.nivel - ri(1, 4), 0, 100);
    a.anosParado = (a.anosParado || 0) + 1;
    if (a.anosParado >= 3 && !a.abandonada && chance(0.4)) {
      a.abandonada = true;
      log(`🎨 A ${arteInfo() ? arteInfo().nome.toLowerCase() : "arte"} ficou ${a.anosParado} anos na gaveta. Não morreu — mas virou POEIRA de gaveta, e poeira não toca ninguém.`, "warn");
    }
  } else {
    a.anosParado = 0;
    if (a.nivel >= 70 && chance(0.25) && !flag("arteReconhecida")) {
      flag("arteReconhecida", true);
      addStat("happy", ri(4, 9)); S.fame = clamp(S.fame + ri(3, 8), 0, 100);
      log(`🏆 ${pick(["Alguém viu sua arte e chorou sem entender", "Sua peça foi exposta num lugar que nunca esperava", "Um desconhecido guardou seu trabalho como relíquia"])} A arte parou de ser sua — e virou dos outros. Isso também é pertencimento.`, "fame");
    }
  }
}

function praticarArte() {
  if (!S.arte) return;
  spend("arte");
  const a = S.arte;
  let ganho = a.abandonada ? ri(3, 6) : ri(4, 9);
  if (hasTrait("criativo")) ganho *= 2;
  a.nivel = clamp(a.nivel + ganho, 0, 100);
  a.abandonada = false; a.anosParado = 0;
  addStat("happy", ri(2, 5));
  if (S.stats.smarts > 60) a.nivel = clamp(a.nivel + 1, 0, 100);
  log(`🎨 Você praticou ${arteInfo() ? arteInfo().nome.toLowerCase() : "sua arte"}: ${pick(["um treino sem plateia", "sujeira de tinta e barulho de erro", "página riscada e página refeita"])} Ofício é amor com horários.`, "good");
  UI.refresh();
}

function iniciarArte(k) {
  S.arte = { k, nivel: ri(2, 8), anos: 0, anosParado: 0, abandonada: false };
  const info = arteInfo();
  log(`🎨 Você escolheu a ${info ? info.nome.toLowerCase() : "arte"} como companhia de longo prazo. ${pick(["Não precisa ser boa — precisa ser sua.", "Toda obra grande começa como rabisco sem vergonha.", "A arte não pergunta sua idade; cobra sua constância."])}`, "good");
  UI.refresh();
}

/* ---------------- cápsulas do tempo ---------------- */
const MODELOS_CARTA = {
  futuro: [
    () => `Para mim de ${S.idade + ri(10, 30)} anos: você ainda lembra de ${pick(["o cheiro da casa da infância", "o nome daquele amor de juventude", "a música que tocava na rádio da rua", "o gosto do doce que a vó fazia"])}? Se lembra, guarde. Se não, invente novo — a memória é planta de jardim, não de museu.`,
    () => `Para o eu do futuro: hoje eu tenho ${S.idade} anos e ${pick(["medo de ficar para trás", "certeza de que dá para mais", "preguiça boa de domingo", "raiva que ainda não virou sabedoria"])}. Se você leu isto, sobreviveu às perguntas. Obrigada(o) por não desistir de quem eu era.`,
    () => `Cápsula de ${S.ano}: o mundo estava ${pick(["em guerra", "em pandemia", "em crise econômica", "em euforia tecnológica"])} e eu estava ${pick(["tentando a vida normal", "tentando a vida nova", "só tentando"])} . Se o futuro estiver melhor, lembre de quem plantou. Se estiver pior, lembre que já deu pior — e a gente deu conta.`
  ],
  generacao: [
    () => `Para quem vier depois de mim: eu passei por ${S.anoNascimento}-${S.ano}. O mundo me deu ${pick(["pouco e eu fiz muito", "muito e eu nem sempre soube", "o normal e eu sonhei fora dele"])} . Se esta carta achar você, ache também a prova de que a família não começa em você — começa antes.`,
    () => `Netos e bisnetos que abrirem isto: eu guardo de mim ${pick(["a mania de contar história na mesa", "a teimosia que vocês herdaram sem saber", "o medo que eu não conto", "a alegria que é a mais fácil de herdar"])} . Cuidem uns dos outros — é o único legado que não paga inventariante.`,
    () => `Escrevo numa noite de ${S.ano} para vocês, que só existem no papel desta carta. Eu era ${S.job ? (S.job.nome || "trabalhador(a)") : "o que a vida deixasse"} e ${pick(["queria ser lembrado(a) como gente boa", "queria ser lembrado(a) como forte", "só queria ser lembrado(a) — de qualquer jeito"])} . Se forem bons, a lembrança se vira casa.`
  ],
  pessoa: [
    (r) => `Para ${esc(nomeCurto(r))}: eu diria na cara o que escrevo aqui — ${pick(["que você mudou meu rumo", "que guardo tudo o que a gente não disse", "que sua bondade me ensinou o que a vida não ensina", "que a distância entre a gente foi geografia, não coração"])} . Se um dia esta carta aparecer, que apareça com verdade.`
  ]
};

function escreverCarta(tipo, alvoRel) {
  S.cartas = S.cartas || [];
  let texto, para = tipo;
  if (tipo === "pessoa" && alvoRel) { texto = MODELOS_CARTA.pessoa[0](alvoRel); para = "pessoa:" + alvoRel.key; }
  else texto = pick(MODELOS_CARTA[tipo] || MODELOS_CARTA.futuro)();
  S.cartas.push({ ano: S.ano, idade: S.idade, para, de: null, icone: tipo === "generacao" ? "🫙" : tipo === "pessoa" ? "💌" : "⏳", texto, aberta: false });
  addStat("happy", ri(1, 4));
  log(`⏳ Cápsula do tempo selada: uma carta para ${tipo === "generacao" ? "quem vier depois" : tipo === "pessoa" ? "a pessoa amada" : "o seu eu do futuro"} . O futuro vai abrir — ou vai guardá-la como você guardou as cartas dos outros.`, "good");
  UI.refresh();
}

function cartasTick() {
  S.cartas = S.cartas || [];
  /* cartas antigas de volta: abrir uma carta de 20 anos é abrir um espelho com data */
  const velhas = S.cartas.filter(c => !c.aberta && c.para === "futuro" && S.ano - c.ano >= 15);
  if (velhas.length && S.idade >= 30 && chance(0.35)) {
    const c = pick(velhas);
    c.aberta = true;
    addStat("happy", ri(3, 8)); addStat("smarts", ri(1, 4));
    log(`⏳ Você abriu a carta que escreveu aos ${c.idade} anos. O eu do passado ${pick(["acertou demais", "errava por motivos certos", "sabia coisas que você esqueceu"])} . Tempo é a única máquina do tempo que todo mundo opera — sem saber.`, "love");
  }
}

/* ---------------- despacho da vida interior ---------------- */
function evInterior() {
  return evSonho() || evVozInterior();
}

/* ---------------- painel: arte ---------------- */
PANELS.arte = function () {
  const itens = [{ sec: "🎨 Sua arte" }];
  if (!S.arte) {
    itens.push({ hint: "Escolha uma companhia de longo prazo. A arte não paga aluguel — mas paga a vida, e aos poucos fica melhor do que você nos seus melhores dias." });
    for (const a of DATA.artes) {
      if (S.idade < a.min) continue;
      itens.push({ i: a.i, t: a.nome, s: a.min <= 6 ? "Pode começar cedo — cedo é quando a mão não tem vergonha" : `Indicada a partir dos ${a.min} anos`, r: "começar", on: () => { iniciarArte(a.k); } });
    }
    if (S.idade < DATA.artes[0].min) itens.push({ hint: "Você ainda é muito pequeno(a) para a arte — mas grande para sonhar com ela." });
  } else {
    const info = arteInfo() || { nome: "arte", i: "🎨" };
    const nivel = S.arte.nivel;
    const grau = nivel >= 85 ? "mestre" : nivel >= 70 ? "obra de respeito" : nivel >= 45 ? "em construção" : nivel >= 20 ? "aprendiz" : "começo de tudo";
    itens.push({
      html: `<div style="background:rgba(255,255,255,.05);border-radius:12px;padding:12px">
        <div style="font-size:13px"><b>${info.i} ${esc(info.nome)}</b> — nível ${nivel}/100 (${grau})${S.arte.abandonada ? " · na gaveta" : ""}</div>
        <div style="height:8px;background:rgba(255,255,255,.08);border-radius:8px;margin-top:8px;overflow:hidden"><div style="height:100%;width:${nivel}%;background:linear-gradient(90deg,#8b5cf6,#ec4899)"></div></div>
        <div class="hint" style="margin-top:8px">Arte que é parada murcha: um ano sem praticar perde nível, e três anos na gaveta podem ser o fim — ou só uma pausa longa.</div>
      </div>`
    });
    itens.push({ i: info.i, t: `Praticar ${info.nome.toLowerCase()}`, s: S.arte.abandonada ? "Uma volta por aqui reacende o que a gaveta apagou" : "Uma hora por semana que vale por dez", r: "1x/ano", disabled: !!ago("arte"), on: () => { praticarArte(); } });
  }
  return { titulo: "🎨 Arte", sub: "O que a mão faz quando a boca fica sem resposta", itens };
};

/* ---------------- painel: cápsulas do tempo ---------------- */
PANELS.cartas = function () {
  const cartas = S.cartas || [];
  const itens = [{ sec: "⏳ Escrever uma cápsula" }];
  itens.push({ hint: "Cartas para o seu eu do futuro, para quem vier depois de você e para pessoas específicas. Algumas só serão abertas décadas depois — ou depois que você partir. É esse o ponto." });
  itens.push({ i: "⌛", t: "Carta para o meu eu do futuro", s: "Pode ser aberta só depois de 15 anos — ou nunca", r: "escrever", on: () => { escreverCarta("futuro"); } });
  itens.push({ i: "🫙", t: "Carta para os descendentes", s: "Atravessa gerações: quem renascer como seu descendente vai encontrar", r: "escrever", on: () => { escreverCarta("generacao"); } });
  const alvos = (S.rels || []).filter(r => r.vivo && (r.rel || 0) >= 60).slice(0, 6);
  for (const r of alvos) itens.push({ i: "💌", t: "Carta para " + esc(nomeCurto(r)), s: r.rotulo || r.kind, r: "escrever", on: () => { escreverCarta("pessoa", r); } });
  if (cartas.length) {
    itens.push({ sec: "📜 Suas cartas lacradas e abertas" });
    for (const c of cartas) {
      const para = c.para === "futuro" ? "para o seu eu do futuro" : c.para === "generacao" ? "para os descendentes" : c.para === "ancestral" ? "herdada de um ancestral" : c.para === "ninguem" ? "nunca enviada — para a consciência" : "para uma pessoa amada";
      itens.push({ i: c.icone, t: `Carta de ${c.ano} (aos ${c.idade} anos)`, s: `${para} · ${c.aberta ? "aberta" : "lacrada"}`, disabled: true });
    }
  }
  return { titulo: "⏳ Cápsulas do tempo", sub: `${cartas.length} carta(s) na sua gaveta do tempo`, itens };
};