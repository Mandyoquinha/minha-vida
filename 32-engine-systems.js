/* ============================================================
   5. Motor: escola, trabalho, relações, bens
   ============================================================ */

/* ---------------- ESCOLA ---------------- */
function nomeCurso(k) { const c = DATA.edu.cursos.concat(DATA.edu.tecnicos, DATA.edu.pos).find(x => x.k === k); return c ? c.nome : k; }

function escolaTick() {
  const e = S.edu, a = S.idade;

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
