/* ============================================================
   63. Painéis novos: saúde, identidade, casamento, máfia,
   julgamento. (Lote 2026-12-18: doenças físicas liberadas por
   pedido do jogador; saúde mental segue com moldura responsável.)
   ============================================================ */

/* ---------------- 🩺 SAÚDE ---------------- */
PANELS.saude = function () {
  const itens = [];
  const h = Math.round(S.stats.health);

  itens.push({ sec: "📋 Seu estado" });
  itens.push({ hint: `Saúde em <b>${h}%</b> · ${h >= 70 ? "o corpo colabora" : h >= 40 ? "o corpo cobra pedágio — vale uma consulta" : "o corpo está gritando; procure um médico agora"}` });

  const doencas = S.doencas || [];
  const ativas = doencas.filter(d => !d.tratada && !d.oculta);
  const ocultas = doencas.filter(d => d.oculta);
  const cronicas = doencas.filter(d => d.tratada && doencaInfo(d.k) && doencaInfo(d.k).cronica);

  if (ocultas.length) itens.push({ hint: "🕵️ Você sente que <b>algo anda errado</b> no corpo, mas nenhum médico ainda apontou nada. Uma consulta simples ou um painel completo de exames pode revelar." });

  for (const d of ativas) {
    const info = doencaInfo(d.k);
    if (!info) continue;
    const custo = Math.round(info.custo * S.custos * (1 + info.grav * 0.4));
    itens.push({ i: info.icone, t: info.nome, s: `${info.nota} · gravidade ${info.grav}/5`, r: `~${money(custo)}`, rk: info.grav >= 4 ? "no" : "", on: () => tratarDoenca(d.k) });
  }
  for (const d of cronicas) {
    const info = doencaInfo(d.k);
    if (info) itens.push({ i: info.icone, t: info.nome + " (sob controle)", s: info.nota, r: "acompanhar", disabled: true });
  }

  const dstsAtivas = (S.dsts || []).filter(d => !d.tratada);
  for (const d of dstsAtivas) {
    const info = dstInfo(d.k);
    if (!info) continue;
    itens.push({ i: info.icone, t: info.nome, s: info.nota, r: `~${money(Math.round((400 + info.grav * 500) * S.custos))}`, rk: "no", on: () => tratarDst(d.k) });
  }

  itens.push({ sec: "🩺 Consultas e exames" });
  itens.push({ i: "🩺", t: "Consulta médica", s: "Achado de rotina — pode revelar doença escondida", r: `~${money(Math.round(300 * S.custos))}`, on: consultaMedica });
  itens.push({ i: "🧪", t: "Painel completo de exames", s: "Sangue, pressão, coração — revela tudo que está oculto", r: `~${money(Math.round(1200 * S.custos))}`, on: examesRotina });
  itens.push({ i: "🤸", t: "Fisioterapia", s: "+Saúde, juntas destravadas", r: "1x/ano", disabled: !!ago("fisio"), on: fisioterapia });

  itens.push({ sec: "🧠 Saúde mental" });
  const mentais = [];
  if (S.flags.depressao) mentais.push("depressão");
  if (S.flags.ansiedade) mentais.push("ansiedade");
  if (S.flags.psicose) mentais.push("psicose");
  if (S.flags.psicopatia) mentais.push("psicopatia");
  if (mentais.length) itens.push({ hint: `Diagnósticos atuais: <b>${mentais.join(", ")}</b>. Terapia, remédio e internação existem — e funcionam de verdade.` });
  else itens.push({ hint: "Nenhum diagnóstico de saúde mental até agora. A terapia também serve para se conhecer — não só para tratar." });
  itens.push({ i: "🛋️", t: "Sessão de terapia", s: "Você escolhe o que falar; o plano precisa de várias sessões", r: "~" + money(Math.round(280 * S.custos)) + " ou grátis no posto", on: abrirSessaoTerapia });
  if (!S.flags.medicamento) itens.push({ i: "💊", t: "Acompanhamento com psiquiatra", s: "Remédio ajustado — ajuda depressão, ansiedade e psicose", r: `~${money(Math.round(180 * S.custos))}`, on: tomarRemedio });
  if (mentais.length) itens.push({ i: "🏥", t: "Internação voluntária", s: "30 dias de rotina protegida e acompanhamento", r: `~${money(Math.round(15000 * S.custos))}`, rk: "no", on: internarClinica });

  itens.push({ sec: "🔄 Vícios e reabilitação" });
  const vicios = viciosLista();
  if (vicios.length) {
    itens.push({ hint: `Vícios ativos: <b>${vicios.map(v => v.icone + " " + v.nome).join(" · ")}</b>. Recaída é parte do caminho — o tratamento tem chance real de sucesso conforme seu apoio familiar, determinação e estado emocional.` });
    const pAA = chanceTratarVicio("aa"), pClin = chanceTratarVicio("clinica"), pAmb = chanceTratarVicio("ambulatorio");
    itens.push({ i: "🪑", t: "Grupos do AA (gratuito)", s: "Reuniões semanais, gente comum e o passo de cada dia", r: pct(pAA * 100) + " de sucesso", disabled: !!ago("tratVicio" + S.ano), on: () => UI.confirm("Entrar nos grupos do AA?", `Chance de sucesso agora: ${pct(pAA * 100)}. Grátis — e ninguém é obrigado a falar na primeira reunião.`, () => tratamentoVicio("aa")) });
    itens.push({ i: "🏥", t: "Internação em clínica (90 dias)", s: "Desintoxicação completa com acompanhamento médico", r: `~${money(Math.round(12000 * S.custos))} · ${pct(pClin * 100)}`, rk: "no", disabled: !!ago("tratVicio" + S.ano), on: () => UI.confirm("Internar por 90 dias?", `Custo ~${money(Math.round(12000 * S.custos))}. Chance de sucesso: ${pct(pClin * 100)}.`, () => tratamentoVicio("clinica")) });
    itens.push({ i: "🗓️", t: "Tratamento ambulatorial", s: "Semanas de terapia e grupo, no seu ritmo", r: `~${money(Math.round(1500 * S.custos) * 6)} · ${pct(pAmb * 100)}`, disabled: !!ago("tratVicio" + S.ano), on: () => UI.confirm("Começar tratamento ambulatorial?", `Seis meses de sessões (~${money(Math.round(1500 * S.custos) * 6)}). Chance de sucesso: ${pct(pAmb * 100)}.`, () => tratamentoVicio("ambulatorio")) });
  } else if (S.flags.limpo || S.flags.jaTratouVicio) {
    itens.push({ hint: "Você está em recuperação. Recaída não é fracasso — é sinal de que o tratamento continua: AA, grupo ou ambulatorial sempre estão na mesa." });
  } else {
    itens.push({ hint: "Nenhum vício ativo. Cuidado com as primeiras vezes: uma oferta numa festa, um copo a mais por semanas — é assim que a dependência começa, sem fazer barulho." });
  }

  itens.push({ sec: "🏳️‍🌈 Afirmação de gênero" });
  const tl = transLeis();
  if (S.generoId === "trans" || S.generoId === "fluido") {
    itens.push({ hint: tl.nota });
    if (transDisponivel() || tl.ok === "parcial") {
      itens.push({ i: "🩺", t: "Cirurgia de afirmação de gênero", s: transDisponivel() ? "Disponível com acompanhamento no seu país" : "Caminho privado e caro no seu país", on: cirurgiaGenero });
    } else {
      itens.push({ hint: "Aqui a cirurgia não é oferecida. A chance real é se mudar para um país que ofereça (aba 🧳 Imigrar)." });
    }
  } else {
    itens.push({ hint: "A cirurgia de afirmação de gênero aparece aqui quando sua identidade é trans ou fluída (aba 🏳️‍🌈 Identidade)." });
  }

  itens.push({ sec: "📜 Leis que cercam seu corpo" });
  const ab = normaAborto();
  itens.push({ hint: `Aborto em <b>${S.paisNome}</b> em ${S.ano}: <b>${ab}</b>. ${ab === "legal" ? "Com médico, seguro e sem julgamento." : ab === "restrito" ? "Na lei ou na brecha — o caminho é arriscado e caro." : "Proibido: quem aborta paga o preço — e a conta é quase sempre da mulher."}` });

  return { titulo: "🩺 Saúde", sub: `${S.idade} anos · ${S.paisNome}`, itens };
};

/* ---------------- 🏳️‍🌈 IDENTIDADE ---------------- */
function declararIdentidade(campo, valor, rotulo) {
  const jaSabia = S[campo];
  S[campo] = valor;
  if (jaSabia === valor) return;
  const fora = (campo === "sexualidade" && valor !== "hetero") || (campo === "generoId" && valor !== "cis");
  if (!S.flags.identidadeDecl && fora) {
    S.flags.identidadeDecl = true;
    const a = normaAceito();
    const maePai = S.rels.filter(r => r.vivo && ["mae", "pai"].includes(r.kind));
    if (a < 38) {
      addStat("happy", -6);
      maePai.forEach(r => { r.rel = clamp(r.rel - 8, 0, 100); });
      log(`🏳️‍🌈 Você se nomeou: <b>${rotulo}</b>. Em ${S.paisNome} de ${S.ano}, a sociedade mal tolera isso — e parte da casa aprendeu a olhar para o outro lado.`, "warn");
    } else {
      addStat("happy", 8);
      maePai.forEach(r => { r.rel = clamp(r.rel + 4, 0, 100); });
      log(`🏳️‍🌈 Você se nomeou: <b>${rotulo}</b>. A casa respirou — nem todos entenderam, mas todos ficaram. O mundo lá fora segue no ritmo dele.`, "love");
    }
  } else {
    log(`🏳️‍🌈 Você se reconhece como <b>${rotulo}</b>.`, "warn");
  }
  UI.renderAll(); persist();
}

PANELS.identidade = function () {
  if (S.idade < 14) return { titulo: "🏳️‍🌈 Identidade", sub: "A partir dos 14 anos", itens: [{ hint: "Quem você é só começa a ser perguntado aos 14. Brinque de crescer — a resposta chega na hora dela." }] };
  const itens = [];
  const a = normaAceito();

  itens.push({ sec: "🌍 Como a sociedade te olha" });
  itens.push({ hint: `Em <b>${S.paisNome}</b> em <b>${S.ano}</b>, a aceitação a quem ama fora da norma é <b>${rotuloAceito()}</b> (${a}%).${a < 25 ? " Aqui, se nomear custa caro — pense em quem você quer proteger." : a < 50 ? " Aqui, dá para ser você com discrição e aliados." : " Aqui, dá para ser você em voz alta — a maioria apoia."}` });

  itens.push({ sec: "❤️ Por quem seu coração bate" });
  const sexOpts = [
    { k: "hetero", r: "Heterossexual", i: "🙋" },
    { k: "bi", r: "Bissexual", i: "🧡" },
    { k: "homo", r: "Homossexual", i: "🏳️‍🌈" },
    { k: "sem-rotulo", r: "Sem rótulo — deixe acontecer", i: "✨" }
  ];
  for (const o of sexOpts) itens.push({ i: o.i, t: o.r, s: S.sexualidade === o.k ? "sua escolha atual" : "", r: S.sexualidade === o.k ? "✓" : "", rk: S.sexualidade === o.k ? "ok" : "", on: () => declararIdentidade("sexualidade", o.k, o.r) });

  itens.push({ sec: "🪞 Quem você é no espelho" });
  const genOpts = [
    { k: "cis", r: "Cisgênero — nasci no corpo certo", i: "🪞" },
    { k: "trans", r: "Transgênero", i: "🏳️‍⚧️" },
    { k: "fluido", r: "Gênero fluído — muda comigo", i: "🌊" },
    { k: "nao-binario", r: "Não binário — nem um, nem outro", i: "🌈" }
  ];
  for (const o of genOpts) itens.push({ i: o.i, t: o.r, s: S.generoId === o.k ? "sua escolha atual" : "", r: S.generoId === o.k ? "✓" : "", rk: S.generoId === o.k ? "ok" : "", on: () => declararIdentidade("generoId", o.k, o.r) });

  if (S.generoId === "trans" || S.generoId === "fluido") {
    itens.push({ sec: "🩺 Cirurgia de afirmação" });
    const tl = transLeis();
    itens.push({ hint: tl.nota });
    if (transDisponivel() || tl.ok === "parcial") itens.push({ i: "🩺", t: "Ver caminhos para a cirurgia", s: "No seu país, em " + S.ano, on: cirurgiaGenero });
    else itens.push({ hint: "Neste país a cirurgia não é oferecida. Morar em outro lugar pode mudar essa resposta (aba 🧳 Imigrar)." });
  }

  itens.push({ sec: "📜 Ética do jogo" });
  itens.push({ hint: "Identidade e sexualidade são partes da vida — sem piada, sem castigo moral. O jogo mostra a época e o país como eles são: nem sempre justos. Você escolhe quem quer ser de qualquer forma." });

  return { titulo: "🏳️‍🌈 Identidade", sub: `${S.idade} anos · ${S.paisNome} · ${S.ano}`, itens };
};

/* ---------------- 💒 CASAMENTO ---------------- */
function custoCasamento(c) {
  const base = clamp(Math.round(S.money * 0.06), 6000, 300000);
  const local = DATA.casamento.locais.find(l => l.k === c.local);
  const convid = DATA.casamento.convidados.find(x => x.k === c.convid);
  return Math.round(base * (local ? local.mult : 1) * (convid ? convid.mult : 1));
}

function executarCasamento() {
  const c = S.casamento;
  const par = S.rels.find(r => r.key === c.parKey && r.vivo);
  if (!par) { S.casamento = null; UI.closeSheet(); UI.renderAll(); return; }
  if (!casamentoIgualPossivel(par)) {
    S.casamento = null; UI.closeSheet(); UI.renderAll();
    UI.toast(`Em ${S.paisNome}, ${S.ano}, a lei não reconhece esse casamento. O planejamento foi cancelado.`);
    return;
  }
  const total = custoCasamento(c);
  if (!pay(total)) { UI.toast("O casamento planejado não cabe no bolso — ajuste os convidados ou o local."); return; }
  const local = DATA.casamento.locais.find(l => l.k === c.local);
  par.meta.casado = true;
  par.meta.casouAos = S.idade;
  par.rotulo = "Cônjuge";
  par.rel = clamp(par.rel + 10, 0, 100);
  addStat("happy", ri(16, 24));
  S.casamento = null;
  flag("casou", true);
  log(`💒 <b>Casamento!</b> ${local ? local.nome.toLowerCase() : "A festa"} para o país inteiro saber: você e ${esc(par.nome.split(" ")[0])} se escolheram — com direito a <b>${money(total)}</b> bem gastos.`, "love");
  UI.closeSheet(); UI.renderAll(); persist();
}

PANELS.casamento = function () {
  const c = S.casamento;
  if (!c) return { titulo: "💒 Casamento", sub: "Nada planejado", itens: [{ hint: "Quando você pedir a mão de alguém e a pessoa disser sim, os detalhes aparecem aqui: local, cores, roupa e convidados — tudo do seu jeito." }] };
  const par = S.rels.find(r => r.key === c.parKey && r.vivo);
  if (!par || par.meta.casado) { S.casamento = null; return { titulo: "💒 Casamento", sub: "Planejamento cancelado", itens: [{ hint: "O planejamento foi descartado." }] }; }

  const itens = [];
  const pn = par.nome.split(" ")[0];
  const total = custoCasamento(c);
  itens.push({ sec: `💍 Você e ${esc(pn)}` });
  itens.push({ hint: `Custo estimado do jeito escolhido: <b>${money(total)}</b> (com ${c.convid ? "os convidados selecionados" : "a lista ainda em aberto"}).` });

  itens.push({ sec: "📍 Onde" });
  for (const l of DATA.casamento.locais) itens.push({ i: l.icone, t: l.nome, s: l.nota, r: c.local === l.k ? "✓" : `×${l.mult}`, rk: c.local === l.k ? "ok" : "", on: () => { c.local = l.k; UI.go("casamento"); } });

  itens.push({ sec: "🎨 Cor da festa" });
  for (const cor of DATA.casamento.cores) itens.push({ i: cor.icone, t: cor.nome, r: c.cor === cor.k ? "✓" : "", rk: c.cor === cor.k ? "ok" : "", on: () => { c.cor = cor.k; UI.go("casamento"); } });

  itens.push({ sec: "👗 Roupas" });
  for (const rp of DATA.casamento.roupas) itens.push({ i: rp.icone, t: rp.nome, r: c.roupa === rp.k ? "✓" : "", rk: c.roupa === rp.k ? "ok" : "", on: () => { c.roupa = rp.k; UI.go("casamento"); } });

  itens.push({ sec: "👥 Convidados" });
  for (const cv of DATA.casamento.convidados) itens.push({ i: cv.icone, t: cv.nome, r: c.convid === cv.k ? "✓" : `×${cv.mult}`, rk: c.convid === cv.k ? "ok" : "", on: () => { c.convid = cv.k; UI.go("casamento"); } });

  itens.push({ sec: "✅ Confirmar" });
  const pronto = c.local && c.cor && c.roupa && c.convid;
  itens.push({
    i: "💒", t: "Realizar o casamento assim", s: pronto ? `Tudo escolhido · ${money(total)}` : "Escolha local, cor, roupa e convidados primeiro",
    r: pronto ? "confirmar" : "incompleto", rk: pronto ? "ok" : "no", disabled: !pronto,
    on: () => UI.confirm("Confirmar o casamento?", `Local, cores, roupa e convidados fechados. Custo total: <b>${money(total)}</b>. Não dá para descer o padrão depois — a festa já está contratada.`, executarCasamento)
  });
  itens.push({ i: "🏛️", t: "Mudar de ideia: casamento simples no cartório", s: "Só vocês dois e a lei — barato e rápido", r: `~${money(Math.round(clamp(S.money * 0.06, 6000, 300000) * 0.6 * 0.5))}`, on: () => UI.confirm("Casamento simples?", "Cartório, assinatura e um brigadeiro por pessoa. Sem festa — mas sem dívida também.", () => {
    const simples = { local: "civil", cor: "branco", roupa: "livre", convid: "intimo" };
    c.local = simples.local; c.cor = simples.cor; c.roupa = simples.roupa; c.convid = simples.convid;
    executarCasamento();
  }) });

  return { titulo: "💒 Planejar o casamento", sub: `Com ${esc(pn)} · estimado ${money(total)}`, itens };
};

/* ---------------- 🕴️ MÁFIA ---------------- */
PANELS.mafia = function () {
  if (!S.mafia) return { titulo: "🕴️ Máfia", sub: "Você não pertence à família", itens: [{ hint: "A família não se anuncia: ela te observa primeiro. Quem tem passagem pela lei (ou os dois pés na rua) pode ser chamado — na aba 🕶️ Vida criminosa." }] };
  const m = S.mafia;
  const nivel = DATA.mafia.niveis[m.nivel];
  const itens = [];
  itens.push({ sec: `🕴️ ${nivel}` });
  itens.push({ hint: `Feitos anotados no caderno bom: <b>${m.feitos}</b> · Pedidos recusados: <b>${m.recusas || 0}</b>.${(m.recusas || 0) >= 1 ? " A família anota recusas — duas e a conta chega à sua porta." : ""}` });
  itens.push({ i: "🕴️", t: "Cumprir um serviço da família", s: "Dinheiro garantido + feito no caderno · risco de ser pego", r: "1x/ano", disabled: !!ago("mafiaTrab"), on: trabalharMafia });
  itens.push({ i: "⬆️", t: "Pedir promoção", s: m.nivel >= 4 ? "Você já é o Chefe — o topo não tem degrau acima" : `Chances com seus feitos: ~${Math.round(clamp(0.3 + m.feitos * 0.08 + m.nivel * 0.05, 0.05, 0.9) * 100)}%`, r: "1x/ano", disabled: !!ago("mafiaPromo") || m.nivel >= 4, on: pedirPromocaoMafia });
  itens.push({ sec: "🚪 A porta de saída" });
  itens.push({ hint: "Sair cobra preço: multa cara, fuga correndo ou encaro no escuro. Pedidos grandes chegam sozinhos a cada ano — obedecer, recusar ou denunciar." });
  itens.push({ i: "🚪", t: "Sair da família", s: "Ninguém sai de graça", r: "perigo real", rk: "no", on: () => lancarEvento(evSairMafia()) });
  return { titulo: "🕴️ Sua organização", sub: `${nivel} · ${m.feitos} feito(s)`, itens };
};

/* ---------------- 💪 SEGUNDO EMPREGO ---------------- */
const JOB2_OFICIOS = [
  { k: "entregas", nome: "Entregas de aplicativo", icone: "🛵", sal: 1400, hrs: 16 },
  { k: "bar", nome: "Bartender nos fins de semana", icone: "🍸", sal: 1800, hrs: 16 },
  { k: "particulares", nome: "Aulas particulares", icone: "📚", sal: 2200, hrs: 12 },
  { k: "comida", nome: "Vender comida no ponto", icone: "🥙", sal: 2000, hrs: 20 },
  { k: "freela", nome: "Trabalho digital freelancer", icone: "💻", sal: 2600, hrs: 18 }
];

PANELS.job2 = function () {
  if (!S.job || S.job.hrs > 40) return { titulo: "💪 Segundo emprego", sub: "Sem tempo", itens: [{ hint: "Seu emprego principal já ocupa a semana inteira. Reduza a jornada (aba ⏱️) ou procure um Cargo mais leve antes de tentar somar." }] };
  if (S.job2) return { titulo: "💪 Segundo emprego", sub: S.job2.nome, itens: [
    { i: S.job2.icone, t: S.job2.nome, s: `${money(S.job2.salario)}/mês · ${S.job2.hrs}h/semana · o ano fecha com tudo pago de uma vez`, disabled: true },
    { i: "🚪", t: "Abandonar", s: "Descansa o corpo, perde a renda", on: () => UI.confirm("Abandonar o segundo emprego?", `Você deixa de receber ${money(S.job2.salario)}/mês — e o cansaço alivia.`, () => { log(`🚪 Você largou o ${S.job2.nome}. A semana respirou; o bolso, não.`, "warn"); S.job2 = null; UI.closeSheet(); UI.renderAll(); persist(); }) }
  ] };
  const itens = [{ hint: "Ofícios informais que cabem ao lado do emprego principal. O pagamento cai uma vez por ano — e o cansaço também (-Felicidade, -Saúde no fim de cada ano)." }];
  for (const o of JOB2_OFICIOS) {
    const sal = Math.round(o.sal * S.custos * (0.85 + S.stats.smarts / 250));
    itens.push({ i: o.icone, t: o.nome, s: `${money(sal)}/mês · ${o.hrs}h/semana`, r: "assinar", on: () => {
      S.job2 = { k: o.k, nome: o.nome, icone: o.icone, salario: sal, hrs: o.hrs };
      addStat("happy", -2);
      log(`💪 Você assinou como <b>${o.nome}</b>: ${money(sal)}/mês a mais — e a semana, mais cheia.`, "money");
      UI.closeSheet(); UI.renderAll(); persist();
    } });
  }
  return { titulo: "💪 Segundo emprego", sub: "Cabe na agenda — cansa na conta", itens };
};

/* ---------------- ⚖️ JULGAMENTO ---------------- */
PANELS.julgamento = function () {
  const j = S.julgamento;
  if (!j) return { titulo: "⚖️ Julgamento", sub: "Histórico limpo", itens: [{ hint: "Nenhum julgamento registrado até aqui. Que continue assim — ou não: cada escolha vira ata." }] };
  const itens = [];
  itens.push({ sec: `📜 ${j.crime} · ${j.ano}` });
  itens.push({ hint: `Pena: <b>${j.anos} ano(s)</b>.` });
  itens.push({ hint: `Como foi defendido: <b>${j.defesa}</b>.` });
  itens.push({ hint: j.texto });
  if (S.prisao) itens.push({ hint: `🔒 Pena restante: <b>${S.prisao.restante}</b> ano(s).` });
  else itens.push({ hint: "✅ Pena cumprida — você está livre." });
  return { titulo: "⚖️ Julgamento", sub: `${j.anos} ano(s) · ${j.ano}`, itens };
};