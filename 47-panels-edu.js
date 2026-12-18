/* ============================================================
   11. Painéis de matrícula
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
