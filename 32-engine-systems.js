/* ============================================================
   5. Motor: escola, trabalho, relações, bens
   ============================================================ */

/* ---------------- ESCOLA ---------------- */
function nomeCurso(k) { const c = DATA.edu.cursos.concat(DATA.edu.tecnicos, DATA.edu.pos).find(x => x.k === k); return c ? c.nome : k; }

function escolaTick() {
  const e = S.edu, a = S.idade;

  /* Pobreza vs. lei: sem ensino obrigatório no país/ano, criança pobre muitas
     vezes não chega à escolinha; quando a lei entra em vigor, ela volta. */
  const obrigatoria = typeof escolaObrigatoriaAgora === "function" ? escolaObrigatoriaAgora() : true;
  if (S.naoFreq && obrigatoria && a >= 6 && a < 15 && !e.abandonou) {
    S.naoFreq = false;
    if (e.etapa === "pre") { e.etapa = "fund"; e.anoInicio = a; }
    log(`⚖️ A lei do ensino obrigatório chegou ao ${S.paisNome}: o fiscal bateu na porta, tomou sua mão — e você voltou para a escola.`, "school");
  }
  if (!S.naoFreq && !e.abandonou && !obrigatoria && S.familia === "pobre" && a >= 4 && a <= 8 && chance(0.75)) {
    S.naoFreq = true;
    log(`🏚️ Com pouco dinheiro em casa e sem lei de ensino obrigatório, você não chegou à escolinha. Aos 7, o trabalho entra na sua vida.`, "bad");
  }
  if (S.naoFreq) return;

  if (e.etapa === "pre" && a >= 3) {
    /* a escolinha deixa marcas: um resumo por ano, com nome de professora e colega */
    const prof = S.flags.profEscolinha || "Dona Lu";
    const p = DATA.paises.find(x => x.k === S.pais);
    const colega = pick(p.f || p.m);
    const resumos = [
      `🧸 Um ano inteiro de tininha, roda de conversa e ${pick(["massinha", "blocos de encaixar", "desenho sem tinta mesmo", "contos de história"])}. A ${esc(prof)} disse que você ${pick(["é curioso(a)", "é doce com os outros", "observa tudo antes de agir", "já puxa assunto com qualquer um", "guarda as brincadeiras só para você"])}.`,
      `🧸 A ${esc(prof)} ${pick(["te escolheu para ajudar na roda do lanche", "te chamou para cantar na apresentação da escola", "pediu que você organizasse os brinquedos", "deixou você abraçar os bebês novos que chegaram"])}. ${esc(colega)} ${pick(["virou sua sombra", "brigou com você e voltou a brincar no mesmo dia", "te ensinou uma música", "copiou seu desenho inteiro"])}.`,
      `🧸 Ano de ${pick(["fila para escovar os dentes", "história antes da soneca", "caixa de areia molhada", "fantoches de papel"])}. A ${esc(prof)} escreveu na agenda: ${pick(["\"se adapta rápido\"", "\"fala bastante em casa\"", "\"adora mostrar o que desenha\"", "\"precisa de mais paciência na hora do lanche\""])}.`
    ];
    log(pick(resumos), "school");
  }

  if (a === 6 && e.etapa === "pre") {
    e.etapa = "fund"; e.anoInicio = a;
    log(`🎒 Você entrou no <b>Ensino Fundamental</b>. ${S.familia === "pobre" ? "Mochila remendada, caderno de capa dura emprestada." : "Material novo e uniforme passado."}`, "school");
    addStat("smarts", 3);
  }
  /* prova final do ano: estudar muito, notas altas e inteligência aumentam a chance de passar */
  if (["fund", "medio"].includes(e.etapa) && a >= 6 && a < 18 && !e.abandonou) {
    const preparo = clamp(e.notas * 0.5 + S.stats.smarts * 0.35 + (S.estudadoAno ? 18 : 0), 0, 120);
    const p = clamp(0.30 + preparo / 130, 0.08, 0.95);
    if (chance(p)) {
      e.notas = clamp(e.notas + ri(2, 6), 0, 100);
      addStat("happy", ri(2, 5));
      log(`📝 Provas de fim de ano: <b>passou em tudo</b>. ${S.estudadoAno ? "O ano debruçado nos livros pagou." : "No limite — mas o boletim fechou o ano verde."}`, "school");
    } else {
      e.notas = clamp(e.notas - ri(4, 9), 0, 100);
      addStat("happy", -ri(2, 5));
      log(`📝 Provas de fim de ano: <b>reprovou em algumas matérias</b>. ${S.estudadoAno ? "Mesmo tendo estudado, a prova veio dura." : "A desculpa de 'não deu tempo' não cola com a coordenação."}`, "bad");
      if (e.notas < 30 && chance(0.35)) { e.reprovou++; log(`🔁 Você reprovou o ano. Mesma turma de novo — agora com mais humildade.`, "bad"); }
    }
  }
  if (a === 15 && e.etapa === "fund" && !e.abandonou) {
    e.etapa = "medio";
    log(`📘 Você passou para o <b>Ensino Médio</b> (${e.notas >= 70 ? "na turma avançada" : "na turma regular"}).`, "school");
    if (e.notas >= 85) { addStat("smarts", 4); log("🏅 Destaque da turma: professores começam a te notar.", "good"); }
  }
  if (a === 18) {
    if (e.etapa === "medio" && !e.abandonou) {
      if (e.notas >= 30) {
        e.diploma = Math.max(e.diploma, 1); e.etapa = "formado";
        log(`🎓 <b>Formado no Ensino Médio</b> com notas ${Math.round(e.notas)}. Empregos de nível médio liberados.`, "good");
        if (e.notas >= 88) { log("🌟 Você foi o orador da turma. Discurso lembrado por todo mundo.", "fame"); addStat("happy", 8); S.fame = clamp(S.fame + 3, 0, 100); }
      } else {
        e.abandonou = true; log("🚪 Reprovou e saiu da escola sem diploma. Dá para recuperar com o Encceja.", "bad");
      }
    } else if (e.abandonou) log("📄 Você chegou aos 18 sem diploma. O mercado sente isso.", "warn");
  }
  if (e.etapa === "fac" || e.etapa === "tec" || e.etapa === "pos") {
    const lista = e.etapa === "tec" ? DATA.edu.tecnicos : e.etapa === "pos" ? DATA.edu.pos : DATA.edu.cursos;
    const c = lista.find(x => x.k === e.curso) || DATA.edu.cursos.find(x => x.k === e.curso);
    if (c) {
      const custoAno = e.etapa === "fac"
        ? (e.publica ? 0 : Math.round((c.mensalidade || 1200) * 12 * (1 - (e.bolsa || 0)) * S.custos))
        : Math.round(((c.custo || 9000) / Math.max(1, c.anos || 1)) * S.custos);
      const emprestimo = e.emprestimoFac ? custoAno : 0;
      if (custoAno > 0) {
        if (e.emprestimoFac) {
          S.emprestimo = { valor: Math.max(0, (S.emprestimo ? S.emprestimo.valor + emprestimo : custoAno * 1.6)), juros: 0.07, anos: 10 };
          log(`🏦 Anuidade paga com financiamento estudantil (${money(custoAno)}). A dívida cresce.`, "warn");
        } else if (pay(custoAno)) {
          log(`🧾 Você pagou <b>${money(custoAno)}</b> de ${e.etapa === "fac" ? "mensalidades" : "curso"} em ${nomeCurso(e.curso)}.`, "money");
        } else {
          addStat("happy", -7);
          log(`💸 Sem dinheiro para as mensalidades de ${nomeCurso(e.curso)}. Você trancou a matrícula.`, "bad");
          e.etapa = "formado";
        }
      }
      e.anosFeitos++;
      addStat("smarts", ri(1, 3) + (e.notas > 80 ? 1 : 0));
      if (e.anosFeitos >= (c.anos || 4)) {
        if (e.etapa === "fac") { e.diploma = Math.max(e.diploma, 3); e.concluido = e.curso; log(`🎓 <b>Formado em ${nomeCurso(e.curso)}!</b> Colou grau e tudo.`, "good"); addStat("happy", 14); }
        else if (e.etapa === "tec") { e.diploma = Math.max(e.diploma, 2); e.tecnico = e.curso; log(`🛠️ <b>Curso técnico concluído:</b> ${nomeCurso(e.curso)}.`, "good"); addStat("happy", 9); }
        else { e.diploma = Math.max(e.diploma, 4); e.pos.push(e.curso); log(`🔬 <b>${nomeCurso(e.curso)} concluído.</b> Currículo turbinado.`, "good"); addStat("happy", 8); addStat("smarts", 5); }
        e.curso = null; e.anosFeitos = 0; e.bolsa = 0; e.emprestimoFac = false; e.etapa = "formado";
      } else {
        log(`📚 ${e.anosFeitos}º ano de ${nomeCurso(e.curso)} (${(c.anos || 4) - e.anosFeitos} ano(s) restante(s)).`, "school");
      }
    }
  }
}

/* opções de estudo */
function studyHarder() {
  const e = S.edu;
  if (e.etapa === "formado" || e.etapa === "nenhuma") return UI.toast("Você não está estudando agora.");
  if (S.estudadoAno) return UI.toast("Você já estudou pesado este ano.");
  S.estudadoAno = true;
  const g = hasTrait("timido") ? 1.1 : 1;
  addStat("smarts", Math.round(ri(3, 6) * g));
  addStat("happy", -3);
  e.notas = clamp(e.notas + ri(3, 7), 0, 100);
  log("📖 Você passou o ano debruçado nos livros. As notas subiram.", "school");
  UI.closeSheet(); UI.renderAll(); persist();
}

/* ---------------- TRABALHO ---------------- */
function carreira(k) { return DATA.carreiras.find(c => c.k === k); }

function trabalhoTick() {
  const j = S.job; if (!j) return;
  j.anos++;
  if (!S.melhorCargo || S.melhorCargo.salario < j.salario) S.melhorCargo = { nome: j.nome, salario: j.salario };
  S.trabalhaHa = (S.trabalhaHa || 0) + 1;
  if (j.ilegal) {
    const sort = chance(clamp(0.1 - S.stats.smarts / 900, 0.02, 0.2));
    if (sort) return crimePego();
    j.salario = Math.round(j.salario * (1 + (rnd() - 0.4) * 0.4));
    if (j.salario < 0) j.salario = 0;
    return;
  }
  // desempenho escorre
  const carga = j.hrs || 44;
  j.perf = clamp(j.perf + (carga > 52 ? ri(1, 6) : carga < 40 ? ri(-6, -1) : ri(-2, 4)), 0, 100);
  j.pop = clamp(j.pop + ri(-3, 3), 0, 100);
  if (carga > 58 && chance(0.25)) { addStat("happy", -4); addStat("health", -3); log(`🕯️ ${carga}h por semana cobraram o preço. Exausto.`, "bad"); }
  if (carga < 39 && chance(0.3)) { j.perf = clamp(j.perf - 6, 0, 100); }

  // promoção
  const anosPraSubir = hasTrait("competitivo") ? 2 : 3;
  if (j.nivel < j.niveis.length - 1 && j.anos >= anosPraSubir && j.perf >= 62 && chance(0.3 + j.perf / 400)) {
    subir(j);
  } else if (chance(0.55)) {
    const r = 1 + ri(2, 8) / 100;
    j.salario = Math.round(j.salario * r);
    if (S.idade % 4 === 0) log(`📈 Reajuste de ${pct((r - 1) * 100)} no seu salário como ${j.nome} (${money(j.salario)}/mês).`, "money");
  }
  // demissão
  if (j.perf < 14 && chance(0.4)) {
    log(`🚫 Você foi <b>demitido</b> de ${j.nome}. Desempenho baixo demais.`, "bad");
    S.blacklist = S.blacklist || []; S.blacklist.push(j.k);
    S.job = null; addStat("happy", -14); arquivar(j);
  }
}

function subir(j) {
  j.nivel++;
  const c = carreira(j.k);
  j.perf = clamp(45 + j.perf * 0.3, 30, 85);
  j.anos = 0;
  const novo = Math.round(clamp(j.salario * (1 + rf(0.18, 0.42)), c.sal[0], c.sal[1]));
  j.salario = novo;
  j.nome = j.niveis[j.nivel];
  log(`🎖️ <b>Promovido!</b> Agora você é ${j.nome}, ganhando ${money(novo)}/mês.`, "good");
  addStat("happy", 10); addStat("smarts", 1);
  if (j.nivel >= j.niveis.length - 1) { flag("topCareer_" + j.k, true); log(`🏔️ Você chegou ao topo da carreira de ${c.nome}.`, "fame"); S.fame = clamp(S.fame + 6, 0, 100); }
  arquivar(j);
}

function pedirAumento() {
  const j = S.job; if (!j) return;
  const c = carreira(j.k);
  const chefe = j.chefe;
  const base = (j.perf - 45) / 100 + (chefe.cool - 50) / 200 + (S.stats.smarts - 50) / 300;
  const ok = chance(clamp(0.28 + base, 0.05, 0.92));
  j.perf = clamp(j.perf - ri(4, 12), 0, 100);
  if (ok) {
    const a = Math.round(j.salario * rf(0.08, 0.22));
    j.salario += a;
    log(`💰 O chefe aceitou. Aumento de <b>${money(a)}</b> por mês.`, "good"); addStat("happy", 7);
  } else if (chance(0.18)) {
    log(`📉 O chefe anotou sua insistência na ficha. Sem aumento — e o clima esfriou.`, "bad");
    addStat("happy", -6);
    if (j.perf < 20 && chance(0.4)) { log(`🚫 Você foi demitido logo depois de cobrar aumento.`, "bad"); S.blacklist = S.blacklist || []; S.blacklist.push(j.k); S.job = null; arquivar(j); addStat("happy", -14); }
  } else {
    log(`🙅 ${esc(chefe.nome.split(" ")[0])} disse não. Sem aumento, sem promoção.`, "warn");
    addStat("happy", -4);
  }
  UI.closeSheet(); UI.renderAll(); persist();
}

function trabalhoMais() {
  const j = S.job; if (!j || S.fezTrabalhoAno) return UI.toast("Você já forçou o ritmo este ano.");
  S.fezTrabalhoAno = true;
  j.perf = clamp(j.perf + ri(10, 22), 0, 100);
  addStat("happy", -4); addStat("health", -3);
  log(`🔨 Você fez hora extra e entregou o projeto atrasado. Chefe satisfeito.`, "good");
  UI.closeSheet(); UI.renderAll(); persist();
}

/* ---------------- RELAÇÕES ---------------- */
function relsTick() {
  for (const r of S.rels) {
    if (!r.vivo) continue;
    r.idade++;
    if (r.kind === "pet") {
      r.rel = clamp(r.rel - ri(0, 1) + (hasTrait("gentil") ? 1 : 0), 0, 100);
      continue;
    }
    if (r.kind === "inimigo") {
      r.rel = clamp(r.rel - ri(1, 3), 0, 100);
      if (r.rel < 30 && chance(0.18)) {
        const o_que = ri(1, 2);
        if (o_que === 1) { addStat("happy", -ri(3, 7)); log(`😒 <b>${esc(r.nome.split(" ")[0])}</b> te atrapalhou nas costas: ${pick(["uma mentira contada com convicção", "algo seu jogado fora 'sem querer'", "uma fofoca na hora certa"])}. Inimizade tem esses custos.`, "bad"); }
        else { const v = Math.round(ri(100, 2000) * S.custos); if (S.money > v) { addMoney(-v); log(`😒 <b>${esc(r.nome.split(" ")[0])}</b> se vingou no seu bolso: ${money(v)} a menos — e nenhum recibo.`, "bad"); } }
      }
      continue;
    }
    if (r.kind !== "par" && r.kind !== "amigo") r.rel = clamp(r.rel - (r.rel > 60 ? 1 : 2) + (S.ger > 0.7 ? 1 : 0), 0, 100);
    else r.rel = clamp(r.rel - ri(0, 4) + (r.meta.mesmoTeto ? 2 : 0), 0, 100);
    if (hasTrait("gentil")) r.rel = clamp(r.rel + 1, 0, 100);
    if (hasTrait("rebelde") && ["mae", "pai"].includes(r.kind)) r.rel = clamp(r.rel - 2, 0, 100);
    // morte de parentes (velhice, nunca doença)
    if (["mae", "pai", "avó", "avô", "irma", "irmao", "tio"].includes(r.kind)) {
      let p = r.idade < 60 ? 0.004 : Math.pow((r.idade - 58) / 45, 2.4) * 0.42;
      if (r.idade > 100) p = 0.5;
      if (chance(p)) {
        r.vivo = false;
        log(`🕯️ <b>${r.rotulo}</b> ${esc(r.nome.split(" ")[0])} morreu de velhice aos ${r.idade}.`, "bad");
        addStat("happy", r.kind === "par" ? -30 : -16);
        if (r.meta.heranca) { addMoney(r.meta.heranca); log(`📜 Você recebeu uma herança de <b>${money(r.meta.heranca)}</b>.`, "money"); }
        else if (r.kind === "mae" || r.kind === "pai") { const h = ri(2000, 60000) * S.custos * (DATA.familias.find(f => f.k === S.familia).riqueza); if (h > 0) { addMoney(h); log(`📜 Herança familiar: <b>${money(h)}</b>.`, "money"); } }
      }
    }
  }
  // filhos crescem
  for (const r of S.rels.filter(x => x.kind === "filho" && x.vivo)) {
    if (r.idade === 18) log(`🎉 <b>${esc(r.nome.split(" ")[0])}</b> completou 18 anos. Virou adulto — e sumiu menos da sua lista.`, "good");
    if (r.idade >= 25 && !r.meta.netoFeito && chance(0.25)) {
      r.meta.netoFeito = true;
      const neto = mk("neto", chance(0.5) ? "Neto" : "Neta", pick(DATA.paises.find(p => p.k === S.pais).f), 0, 45 + ri(0, 40), chance(0.5) ? "mulher" : "homem");
      S.rels.push(neto);
      log(`👶 <b>${esc(r.nome.split(" ")[0])}</b> teve um bebê. Você virou ${r.sexo === "mulher" ? "avô" : "avó"} de <b>${esc(neto.nome.split(" ")[0])}</b>.`, "love");
      addStat("happy", 12);
    }
  }
  // parceiro insatisfeito
  const par = S.rels.find(r => r.vivo && r.kind === "par");
  if (par) {
    if (par.rel < 18 && chance(0.35)) {
      if (par.meta.casado) {
        log(`💔 <b>${esc(par.nome.split(" ")[0])}</b> pediu o divórcio. "A gente se perdeu no caminho."`, "bad");
        divorce(par);
      } else {
        log(`💔 <b>${esc(par.nome.split(" ")[0])}</b> terminou com você. "Você nunca está por perto."`, "bad");
        par.rel = clamp(par.rel - 25, 0, 100); par.kind = "ex"; addStat("happy", -18);
      }
    } else if (par.rel > 85 && par.meta.casado && chance(0.12)) {
      addStat("happy", 6); log(`❤️ Aniversário de casamento: ${esc(par.nome.split(" ")[0])} preparou um jantar surpresa.`, "love");
    }
    const anos = S.idade - (par.meta.casouAos || S.idade);
    if (par.meta.casado) {
      S.flags.anosCasado = Math.max(S.flags.anosCasado || 0, anos);
      if (anos > 0 && anos % 10 === 0 && chance(0.5)) log(`🥂 <b>${anos} anos de casado.</b> Ainda na mesma casa, por escolha.`, "love");
    }
  }
  // amigos somem
  for (const f of S.rels.filter(r => r.kind === "amigo" && r.vivo)) {
    if (f.rel < 12 && chance(0.4)) { f.vivo = false; f.sumiu = true; log(`🚁 Você e <b>${esc(f.nome.split(" ")[0])}</b> pararam de se falar. Amizade arquivada.`, "warn"); }
  }
}

function divorce(par) {
  par.meta.casado = false; par.kind = "ex";
  const metade = Math.max(0, Math.round(netWorth() * (par.meta.prenup ? 0.08 : 0.42)));
  addMoney(-metade);
  addStat("happy", -20);
  log(`⚖️ Divórcio fechado: você perdeu <b>${money(metade)}</b> na partilha${par.meta.prenup ? " (o acordo pré-nupcial salvou você)" : ""}.`, "bad");
  if (S.rels.some(r => r.kind === "filho" && r.vivo)) log("🧒 Os filhos dividem a semana entre as duas casas.", "warn");
}

/* ---------------- BENS ---------------- */
function bensTick() {
  for (const b of S.bens) {
    const tax = b.appreciation != null ? b.appreciation : -(b.depreciacao || 0.08);
    b.value = Math.round(b.value * (1 + tax));
    b.manut = b.manut || Math.round((b.preco || b.value) * 0.012 / 12);
  }
  if (S.acoes > 0) {
    const d = rnd() * 0.28 - 0.11;
    S.acoes = Math.round(S.acoes * (1 + d));
    if (Math.abs(d) > 0.18) log(`📊 Bolsa ${d > 0 ? "explodiu" : "desabou"}: sua carteira agora vale <b>${money(S.acoes)}</b>.`, d > 0 ? "good" : "bad");
  }
  if (S.idade >= 18 && S.money < -80000 * S.custos && chance(0.25)) {
    const b = S.bens.slice().sort((x, y) => y.value - x.value)[0];
    if (b) {
      S.bens = S.bens.filter(x => x !== b);
      const cobrado = Math.round(b.value * 0.65);
      S.money += cobrado;
      log(`🏚️ Os credores levaram seu <b>${b.nome}</b>: ${money(cobrado)} abatidos da sua dívida.`, "bad");
      addStat("happy", -14);
    }
  }
}

/* ---------------- ATRITO ENTRE TRAÇOS ---------------- */
function atritoTick() {
  const pares = DATA.tracosEmAtrito(S.tracos || []);
  if (!pares.length) return;
  addStat("happy", -ri(0, 2));
  if (chance(0.3)) log("⚡ " + pick(pares).txt + " Hoje as duas partes brigaram pelo controle do volante.", "warn");
}

/* ---------------- MUNDO: acontecimentos do ano ---------------- */
function mundoTick() {
  const m = DATA.eventosMundo.find(e => e.a === S.ano);
  if (m && S.idade >= 1) log(`${m.i} <b>No mundo, em ${S.ano}:</b> ${m.t}`, "school");
  else if (S.ano % 10 === 0 && S.idade >= 5 && chance(0.5)) {
    const era = (DATA.eventosEras[S.pais] || []).find(e => S.ano >= e.de && S.ano <= e.ate);
    if (era) log(`${era.i} <b>${S.paisNome}, por volta de ${S.ano}:</b> ${era.t}`, "school");
  }
}

/* ---------------- NPCs: gente comum com memória e vida própria ---------------- */
function novaPessoa(tag) {
  const p = DATA.paises.find(x => x.k === S.pais) || DATA.paises[0];
  const sexo = chance(0.5) ? "mulher" : "homem";
  const pool = (sexo === "mulher" ? p.f : p.m) || p.m;
  const emUso = new Set([...(S.pessoas || []).map(x => String(x.nome).split(" ")[0]), ...(S.rels || []).map(r => String(r.nome).split(" ")[0])]);
  let primeiro = pick(pool);
  for (let i = 0; i < 8 && emUso.has(primeiro); i++) primeiro = pick(pool);
  return {
    key: "npc_" + Math.floor(rnd() * 1000000),
    nome: primeiro + " " + pick(p.sob),
    sexo, idade: Math.max(1, S.idade + ri(-3, 3)),
    prof: sexo === "mulher" ? pick(DATA.ocupasMae) : pick(DATA.ocupasPai),
    traco: pick(DATA.traits).k, tag: tag || "encontro",
    mem: { favor: 0, rancor: 0, encontros: 0 },
    vivo: true
  };
}
function garantirPessoas(tag, qtd) {
  S.pessoas = S.pessoas || [];
  const tem = S.pessoas.filter(x => x.tag === tag && x.vivo).length;
  for (let i = tem; i < qtd; i++) S.pessoas.push(novaPessoa(tag));
}
function amigoDoNpc(n) {
  const r = mk("amigo", "Amigo(a)", n.nome, n.idade, 45 + ri(0, 30), n.sexo);
  r.meta.npcKey = n.key;
  S.rels.push(r);
  n.mem.encontros++; n.mem.favor++;
  return r;
}
function inimigoDoNpc(n) {
  const r = mk("inimigo", "Inimigo", n.nome, n.idade, 60 + ri(0, 25), n.sexo);
  r.meta.npcKey = n.key;
  S.rels.push(r);
  n.mem.encontros++; n.mem.rancor++;
  return r;
}
function npcTick() {
  S.pessoas = S.pessoas || [];
  let agiu = 0;
  for (const n of S.pessoas) {
    if (!n.vivo) continue;
    n.idade++;
    if (n.idade > 104 && chance(0.3)) { n.vivo = false; continue; }
    if (S.idade < 4 || agiu >= 2) continue;
    const pnome = esc(n.nome.split(" ")[0]);
    /* a relação do NPC com você (se existir) muda a probabilidade de ele agir */
    const relLigada = (S.rels || []).find(r => r.vivo && r.meta && r.meta.npcKey === n.key) || null;
    const mod = relLigada ? clamp((relLigada.rel - 50) / 250, -0.15, 0.15) : 0;
    if (n.mem.favor >= 2 && chance(0.22 + mod)) {
      agiu++; n.mem.favor = 0; n.mem.encontros++;
      if (chance(0.5)) {
        const v = Math.round(ri(200, 3500) * S.custos);
        addMoney(v);
        log(`🤝 <b>${pnome}</b> lembrou de uma vez em que você foi legal e apareceu com ${pick(["uma marmita a mais", "um desconto honesto", "uma dica de emprego", "um favor antigo"])}: ${money(v)} na sua conta.`, "good");
      } else {
        addStat("happy", ri(4, 9));
        log(`🤝 <b>${pnome}</b> apareceu do nada só para perguntar como você está. Tem gente que lembra — e isso vale ouro.`, "love");
      }
    } else if (n.mem.rancor >= 2 && chance(0.18 - mod)) {
      agiu++; n.mem.rancor = 0; n.mem.encontros++;
      const o_que = ri(1, 3);
      if (o_que === 1) {
        addStat("happy", -ri(4, 9)); S.fame = clamp(S.fame - 1, 0, 100);
        log(`😒 <b>${pnome}</b> não esqueceu de uma briga antiga e espalhou uma versão torta de você para todo mundo. A fofoca circula — e gruda.`, "bad");
      } else if (o_que === 2) {
        const v = Math.round(ri(150, 2500) * S.custos);
        if (S.money > v) { addMoney(-v); log(`😒 <b>${pnome}</b> se vingou de um jeito barato: ${money(v)} a menos na sua conta — e nenhum recibo.`, "bad"); }
        else { addStat("happy", -5); log(`😒 <b>${pnome}</b> te atrapalhou onde podia: uma fofoca no seu trabalho e um clima pesado por semanas.`, "bad"); }
      } else {
        addStat("happy", -ri(3, 7));
        log(`😒 <b>${pnome}</b> te ignorou na rua com alguém por perto. A indiferença de quem já te julgou como inimigo pesa.`, "warn");
      }
    } else if (relLigada && relLigada.rel >= 75 && chance(0.10 + mod)) {
      agiu++;
      if (chance(0.5)) {
        const v = Math.round(ri(800, 6000) * S.custos);
        addMoney(v);
        log(`💼 <b>${pnome}</b> indicou você para um serviço simples e a comissão caiu na hora: ${money(v)}. Quem te quer bem abre porta.`, "money");
      } else {
        addStat("happy", ri(5, 10));
        S.fame = clamp(S.fame + ri(1, 3), 0, 100);
        log(`🤝 <b>${pnome}</b> defendeu seu nome na frente de gente que podia te atrapalhar. Amizade de verdade é essa.`, "love");
      }
    }
  }
}

/* ---------------- REDE SOCIAL ---------------- */
function socialTick() {
  const so = S.social; if (!so || S.idade < 12 || !socialDisponivel()) return;
  const postsRecentes = so.posts.filter(x => S.ano - x.ano <= 2).length;
  let delta = Math.round(S.fame / 30) + postsRecentes * ri(0, 3) - 1;
  if (hasTrait("carisma")) delta += 1;
  so.seguidores = Math.max(0, so.seguidores + delta + ri(-2, 2));
  if (postsRecentes >= 2 && chance(0.25)) {
    const viral = ri(50, 800);
    so.seguidores += viral;
    S.fame = clamp(S.fame + 2, 0, 100);
    addStat("happy", ri(3, 8));
    log(`📱 Um dos seus posts explodiu: <b>+${viral}</b> seguidores do nada. Desconhecidos comentando a sua vida — de novo.`, "good");
  }
  if (so.posts.length && chance(0.5)) {
    const p = pick(so.posts.slice(-3));
    p.comentarios = p.comentarios || [];
    p.comentarios.push(comentarioLocal(p));
    p.comentarios = p.comentarios.slice(-6);
  }
}
