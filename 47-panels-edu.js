/* ============================================================
   11. Painel de escola e matrículas
   ============================================================ */
function matricular(curso, tipo, lista) {
  const e = S.edu;
  e.curso = curso.k; e.anosFeitos = 0; e.tipo = tipo;
  e.etapa = lista === "tec" ? "tec" : lista === "pos" ? "pos" : "fac";
  e.publica = lista === "fac" && tipo === "publica";
  e.emprestimoFac = tipo === "loan";
  log(`🏫 Você se matriculou em <b>${curso.nome}</b> (${curso.anos} anos, ${tipo === "publica" ? "universidade pública" : tipo === "loan" ? "particular com financiamento" : "particular"}).`, "school");
  addStat("happy", 8);
  UI.closeSheet(); UI.renderAll(); persist();
}

PANELS.edu = function () {
  const e = S.edu;
  const itens = [];
  const rot = e.etapa === "pre" ? "Primeira infância" : e.etapa === "fund" ? "Ensino Fundamental" : e.etapa === "medio" ? "Ensino Médio" : e.curso ? "Cursando " + nomeCurso(e.curso) : e.diploma >= 3 ? "Diploma superior" : e.abandonou ? "Sem diploma" : "Formado no ensino médio";
  const anosCurso = e.curso ? ((DATA.edu.cursos.concat(DATA.edu.tecnicos, DATA.edu.pos).find(c => c.k === e.curso) || {}).anos || 4) : 0;

  itens.push({ sec: "📚 Onde você está" });
  itens.push({ i: "🎓", t: rot, s: `Notas: ${Math.round(e.notas)}/100 · ${e.reprovou ? e.reprovou + " reprovação(ões)" : "sem reprovações"}`, r: e.curso ? `${e.anosFeitos}/${anosCurso} anos` : "", disabled: true });

  /* --------- a escolinha: o que você faz e o que acontece --------- */
  if (e.etapa === "pre" && S.idade >= 2) {
    const p = DATA.paises.find(x => x.k === S.pais) || DATA.paises[0];
    const prof = S.flags.profEscolinha || "sua professora";
    const nomeCrianca = () => pick((chance(0.5) ? p.f : p.m) || p.m);
    itens.push({ sec: "🧸 Na escolinha" });
    itens.push({ hint: `A <b>${esc(prof)}</b> comanda a turma enquanto você aprende a ser do mundo. Cada escolha acontece <b>uma vez por ano</b>.` });
    const escolha = (k, icone, t, s, fx) => itens.push({ i: icone, t, s, r: "1x/ano", disabled: !!ago(k), on: () => { spend(k); fx(); UI.refresh(); UI.renderAll(); persist(); } });

    escolha("esc-amigos", "🧒", "Puxar assunto na roda", "Pode virar amizade para a vida", () => {
      if (chance(0.72 + (hasTrait("carisma") ? 0.1 : 0) - (hasTrait("timido") ? 0.2 : 0))) {
        const s = chance(0.5) ? "mulher" : "homem";
        const c = mk("amigo", "Amigo(a)", nomeCrianca() + " " + pick(p.sob), S.idade + ri(-1, 1), 55 + ri(0, 30), s);
        S.rels.push(c);
        log(`🧸 Você dividiu ${pick(["o bloco de encaixar", "a casinha de plástico", "o suco de uva", "seu cobertor da soneca"])} com <b>${esc(c.nome.split(" ")[0])}</b> na escolinha. Virou amigo(a) para a vida — as mães já se conhecem.`, "love");
        addStat("happy", 6);
      } else {
        log(`🧸 Você tentou puxar assunto na roda, mas ${pick(["chorou na hora errada", "ficou mudo(a) de vergonha", "saiu correndo atrás de um cachorro"])} e ${esc(nomeCrianca())} nem notou. A ${esc(prof)} animou a turma para recomeçar.`, "warn");
        addStat("happy", -2);
      }
    });
    escolha("esc-cantar", "🎵", "Cantar na apresentação", "+Felicidade, +Inteligência", () => {
      addStat("happy", ri(4, 8)); addStat("smarts", ri(1, 3));
      log(`🎵 Você cantou ${pick(["a música da mãozinha", "o parabéns adaptado", "uma moda de roda"])} na apresentação da escolinha e não esqueceu a letra nenhuma. A ${esc(prof)} ${pick(["cantou junto", "gravou e mandou para os pais", "disse que você tem ouvido absoluto"])}.`, "good");
    });
    escolha("esc-desenhar", "🖍️", "Desenhar sem parar", "+Inteligência, a arte aparece", () => {
      S.flags.art = (S.flags.art || 0) + 1;
      addStat("smarts", ri(2, 5)); addStat("happy", ri(2, 5));
      log(`🖍️ Você preencheu ${ri(3, 9)} folhas desenhando ${pick(["casas com pés", "dinossauros de três olhos", "famílias feitas de borracha", "carrinhos que voam"])} . A ${esc(prof)} prendeu tudo na parede da sala e seu desenho virou cartaz da feira.`, "school");
    });
    escolha("esc-dividir", "🧩", "Dividir os brinquedos", "+Karma, a turma te adora", () => {
      S.karma = clamp(S.karma + 6, 0, 100); addStat("happy", ri(3, 6));
      log(`🧩 Você emprestou ${pick(["o caminhãozinho", "a palete de colorir", "seu lanche da semana"])} sem chorar. A ${esc(prof)} te chamou de ${pick(["o mais confiável da sala", "exemplo na roda do lanche", "monitor de brinquedo"])}.`, "good");
    });
    escolha("esc-morder", "😬", "Morder quem pegou seu brinquedo", "Impulso puro — a professora chama os pais", () => {
      if (chance(0.7)) {
        log(`😬 Você mordeu o colega que pegou seu dinossauro sem pedir. A ${esc(prof)} ligou para casa na hora do almoço: seus pais chegaram em pânico, pediram desculpas na porta e a lição do ano foi dura.`, "bad");
        S.rels.forEach(r => { if (["mae", "pai"].includes(r.kind)) r.rel = clamp(r.rel - 8, 0, 100); });
        S.karma = clamp(S.karma - 5, 0, 100); addStat("happy", -5);
      } else {
        log(`😬 Você mordeu — mas a vítima riu, a ${esc(prof)} deu risada e a história virou a piada da ceia de Natal da família inteira.`, "warn");
        addStat("happy", 3);
      }
    });
    escolha("esc-soneca", "😴", "Dormir a soneca inteira", "+Saúde, cresce parado", () => {
      addStat("health", ri(2, 5));
      log(`😴 Você virou o sonâmbola da turma: dormia a soneca inteira e acordava de bom humor. A ${esc(prof)} dizia que aquilo era "disciplina mesmo" e te punha para arrumar os brinquedos depois.`, "good");
    });
    escolha("esc-historia", "📖", "Inventar histórias para a roda", "+Inteligência, +presença", () => {
      const g = hasTrait("carisma") ? 2 : 1;
      addStat("smarts", ri(2, 5) * g); addStat("happy", ri(2, 6));
      log(`📖 Você inventou a história de ${pick(["um crocodilo que cobrava pedágio em fruta", "uma lua feita de queijinho", "um trem que só parava em estação de sorvete", "uma menina que costurava nuvens"])} e a roda inteira pediu "outra vez". ${esc(nomeCrianca())} pediu para você contar de novo em casa.`, "school");
    });
  }

  if (S.idade >= 4 && ["pre", "fund", "medio", "fac", "tec", "pos"].includes(e.etapa)) {
    itens.push({ sec: "📖 Rotina de estudo" });
    itens.push({ i: "📖", t: "Estudar mais", s: "+Inteligência, +notas, -Felicidade", r: "1x/ano", disabled: !!ago("study"), on: studyHarder });
    if (e.etapa === "medio" && S.idade >= 16)
      itens.push({ i: "🚪", t: "Abandonar a escola", s: "Dá liberdade agora, fecha portas depois", r: "Irreversível", on: () => UI.confirm("Sair da escola aos " + S.idade + " anos?", "Você perde o diploma do ensino médio e várias carreiras.", () => { e.abandonou = true; e.etapa = "nenhuma"; log("🚪 Você largou a escola. Seus pais ficaram devastados.", "bad"); addStat("happy", 6); S.rels.forEach(r => { if (["mae", "pai"].includes(r.kind)) r.rel = clamp(r.rel - 18, 0, 100); }); UI.closeSheet(); }) });
    if (e.curso)
      itens.push({ i: "⏸️", t: "Trancar a matrícula", s: "Você perde o ano, mas para de pagar", r: "Custo alto", on: () => UI.confirm("Trancar " + nomeCurso(e.curso) + "?", "Anos feitos: " + e.anosFeitos + ". Recomeçar do zero.", () => { e.curso = null; e.anosFeitos = 0; e.etapa = "formado"; log("📕 Você trancou a matrícula.", "warn"); UI.closeSheet(); }) });
  } else if (S.idade < 4) {
    itens.push({ hint: "🍼 Você ainda não estuda nada formalmente. O mundo inteiro é sua escolinha — e a professora é a sua mãe." });
  } else {
    itens.push({ sec: "🎯 Próximo passo" });
    if (e.diploma < 1) itens.push({ i: "📝", t: "Fazer o Encceja (conclusão do ensino médio)", s: "Prova dura, custa taxa e tempo", r: money(450), disabled: !!ago("encceja") || !pay(450), on: () => { spend("encceja"); if (chance(0.35 + S.stats.smarts / 200)) { e.diploma = 1; e.etapa = "formado"; log("📝 <b>Aprovado no Encceja!</b> Diploma de ensino médio na mão.", "good"); addStat("happy", 12); } else log("📝 Você reprovou na prova. Tente de novo ano que vem.", "bad"); UI.closeSheet(); } });
    if (e.diploma >= 1 && !e.curso && S.idade >= 18 && e.diploma < 3)
      itens.push({ i: "🏛️", t: "Prestar faculdade", s: "Escolha um curso e o forma", r: "Vestibular", on: () => UI.go("fac") });
    if (e.diploma >= 1 && !e.curso && S.idade >= 18 && e.diploma < 2)
      itens.push({ i: "🛠️", t: "Curso técnico", s: "2 anos, mais barato e rápido", r: money(11000), on: () => UI.go("tec") });
    if (e.diploma >= 3 && !e.curso)
      itens.push({ i: "🔬", t: "Pós-graduação / especialização", s: "Destrava carreiras de topo", on: () => UI.go("pos") });
    itens.push({ hint: "Cada diploma abre vagas melhores em <b>💼 Ocupações</b>. Sem diploma sobra só serviço informal — e a ficha suja fecha o resto." });
  }
  if (S.prisao) itens.push({ hint: "🔒 Detento: estude pela biblioteca da cadeia na aba <b>💼 Ocupações</b>." });
  return { titulo: "🎓 Escola", sub: `${S.idade} anos · ${rot}`, itens };
};

PANELS.fac = function () {
  const e = S.edu;
  const itens = [{ hint: `Suas notas: <b>${Math.round(e.notas)}/100</b> · Inteligência: <b>${stat("smarts")}</b>. Pública é de graça mas a concorrência é brutal; particular cobra mensalidade.` }];
  for (const c of DATA.edu.cursos) {
    const exige = (c.smarts || 40) + (c.publicaBonus || 0);
    const pubOk = e.notas >= exige + 12 && S.stats.smarts >= exige + 5;
    const privOk = S.stats.smarts >= (c.smarts || 40) - 8;
    const mens = Math.round((c.mensalidade || 1200) * S.custos);
    itens.push({
      i: c.icone, t: c.nome, s: `${c.anos} anos · ${pubOk ? "passei pela pública 🎉" : privOk ? "particular: " + money(mens) + "/mês" : "abaixo da nota de corte"}`,
      r: pubOk ? "grátis" : privOk ? "pagar" : "bloqueado", rk: pubOk ? "ok" : privOk ? "" : "no",
      disabled: !privOk,
      on: () => {
        if (pubOk) return UI.confirm("Entrar na " + c.nome + " (pública)?", "Sem mensalidade. Exige manter as notas para não ser reprovado por faltas.", () => matricular(c, "publica", "fac"));
        return UI.confirm("Pagar " + money(mens * 12) + " por ano?", `Total do curso: cerca de ${money(mens * 12 * c.anos)}.`, () => {
          const rico = S.money > mens * 12 * c.anos * 0.6;
          if (rico) matricular(c, "particular", "fac");
          else UI.confirm("Financiar com crédito estudantil?", "A dívida cresce com juros e é cobrada depois de formado.", () => matricular(c, "loan", "fac"));
        });
      }
    });
  }
  return { titulo: "🏛️ Faculdade", sub: "Vestibular e matrícula", itens };
};

PANELS.tec = function () {
  const itens = [{ hint: "Técnico: 2 anos, mais barato e já te coloca no mercado." }];
  for (const c of DATA.edu.tecnicos) {
    const ok = S.stats.smarts >= (c.smarts || 35) - 6;
    const custo = Math.round(c.custo * S.custos);
    const porAno = Math.round(custo / Math.max(1, c.anos || 2));
    itens.push({ i: c.icone, t: c.nome, s: `${c.anos || 2} anos · ${custo <= S.money ? "você cobre o curso" : "precisa de crédito ou emprego"}`, r: money(porAno) + "/ano", rk: ok ? "" : "no", disabled: !ok,
      on: () => UI.confirm("Se matricular em " + c.nome + "?", "Você paga " + money(porAno) + " por ano, todo ano, enquanto estudar.", () => matricular(c, "pago", "tec")) });
  }
  return { titulo: "🛠️ Curso técnico", sub: "Rápido e direto ao ponto", itens };
};

PANELS.pos = function () {
  const itens = [{ hint: "Cada especialização destrava carreiras de topo. Algumas exigem o curso de origem." }];
  for (const c of DATA.edu.pos) {
    if (c.exige && S.edu.concluido !== c.exige) continue;
    if ((S.edu.pos || []).includes(c.k)) { itens.push({ i: c.icone, t: c.nome, s: "já concluído", r: "✓", rk: "ok", disabled: true }); continue; }
    const custo = Math.round((c.custo || 0) * S.custos);
    const pode = S.money >= custo || custo === 0;
    itens.push({ i: c.icone, t: c.nome, s: `${c.anos} ano(s)${custo ? " · " + money(custo) : " · remunerado"}`, r: custo ? money(custo) : "bolsa", rk: pode ? "ok" : "no", disabled: !pode,
      on: () => UI.confirm("Iniciar " + c.nome + "?", "Você estuda e trabalha ao mesmo tempo, se tiver emprego.", () => matricular(c, "pos", "pos")) });
  }
  return { titulo: "🔬 Pós-graduação", sub: "Especialização, mestrado, doutorado e concursos", itens };
};
