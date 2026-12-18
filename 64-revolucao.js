/* ============================================================
   13. Movimentos e revolução: influência se constrói,
   e a revolução depende do país, do ano e da repressão.
   ============================================================ */
DATA.revPaises = {
  br: { janela: [1930, 1964], estilo: "insurreição rural e urbana, ligas camponesas e greves", vitoria: "o novo governo terra adentro nas grandes propriedades e as fábricas sob comitê de operários", nota: "a era de Vargas e das ditaduras: o movimento vive enquanto é útil" },
  mx: { janela: [1930, 1946], estilo: "reforma agrária e sindicatos rurais", vitoria: "a terra volta para os ejidos e o sindicato senta à mesa com o Estado", nota: "o pós-revolucionário ainda teme terra organizada" },
  pt: { janela: [1974, 1976], estilo: "soldados e operários contra a ditadura", vitoria: "cravos no lugar de baionetas — e comitês de bairro decidindo tudo", nota: "a ditadura racha: o momento decide tudo" },
  us: { janela: [1929, 1941], estilo: "sindicatos, greves de massa e a via eleitoral", vitoria: "leis do trabalho e sindicatos novos mudam o país sem um tiro", nota: "nos EUA a revolução usa macacão e urna" },
  de: { janela: [1929, 1945], estilo: "confronto de ruas entre extremos e resistência clandestina", vitoria: "a resistência costura as ruas e o regime cai por dentro", nota: "o regime espiona tudo: organizar é sentença de morte" },
  jp: { janela: [1945, 1960], estilo: "sindicatos de reconstrução e movimento estudantil", vitoria: "portos e fábricas param: o governo recua e assina", nota: "o país em ruínas dá voz a quem reconstrói" },
  ng: { janela: [1957, 1975], estilo: "movimentos populares e sindicais do pós-colonial", vitoria: "a base popular elege sua própria agenda e o Estado aceita", nota: "a independência ainda não chegou para todos" },
  kr: { janela: [1960, 1987], estilo: "levantes estudantis contra a ditadura", vitoria: "as ruas tomam a praça e o general aceita a derrota", nota: "cada praça custa sangue — e cada praça vence" }
};
function revJanela() {
  const r = DATA.revPaises[S.pais];
  return r && S.ano >= r.janela[0] && S.ano <= r.janela[1] ? r : null;
}
const MOV_ACOES = [
  { k: "panfletos", nome: "Panfletos e boletins do bairro", icone: "📰", ganho: () => ri(4, 9), nota: "mimeógrafo, papel e cola: a ideia viaja de mão em mão." },
  { k: "greve", nome: "Organizar greve na base", icone: "✊", ganho: () => ri(8, 14), risco: 0.18, nota: "parar a linha é falar alto — e o Estado escuta (ou prende)." },
  { k: "tribuna", nome: "Tribuna pública", icone: "🎙️", fameMin: 10, ganho: () => ri(6, 11), nota: "sem fama ninguém te ouve; com fama, a praça vira assembleia." },
  { k: "base", nome: "Contato com sindicatos e militares", icone: "🤝", infMin: 30, ganho: () => ri(5, 10), nota: "quem guarda os canos também ouve quem fala com o povo." }
];
function fazerMovimento(tipo) {
  if (S.idade < 16) return UI.toast("Movimento pede idade mínima: 16 anos.");
  if (ago("mov" + tipo + S.ano)) return UI.toast("Uma ação de movimento por tipo, por ano.");
  spend("mov" + tipo + S.ano);
  const a = MOV_ACOES.find(x => x.k === tipo);
  if (!a) return;
  if (a.fameMin && S.fame < a.fameMin) return UI.toast("Sem fama mínima, a praça não te chama.");
  if (a.infMin && (S.influencia || 0) < a.infMin) return UI.toast("Base pequena demais para esse contato.");
  const p = clamp(0.5 + (S.stats.smarts - 50) / 250 + (hasTrait("carisma") ? 0.1 : 0) + (S.influencia || 0) / 300, 0.15, 0.92);
  if (chance(p)) {
    S.influencia = clamp((S.influencia || 0) + a.ganho(), 0, 100);
    S.fame = clamp(S.fame + ri(1, 3), 0, 100);
    log(`🚩 ${a.icone} <b>${a.nome}</b> funcionou: sua base cresceu. ${a.nota}`, "fame");
  } else {
    S.influencia = clamp((S.influencia || 0) - ri(2, 5), 0, 100);
    addStat("happy", -ri(2, 6));
    log(`🚩 ${a.icone} <b>${a.nome}</b> flopou: ${pick(["a base ficou em casa", "alguém te entregou", "a ideia não pegou no bairro"])}. ${a.nota}`, "bad");
    if (a.risco && chance(a.risco)) {
      S.registro = true;
      flag("presoPolitico", true);
      log("🚨 A polícia fechou a reunião e te levou para depor. A ficha ganhou uma linha política.", "crime");
    }
  }
  UI.renderAll(); persist();
}

function evRevolucao() {
  const r = revJanela() || { estilo: "o momento do país", vitoria: "o país muda de eixo", nota: "" };
  const rep = repressaoAtual();
  const inf = S.influencia || 0;
  const pArmada = clamp(0.25 + inf / 200 - (rep ? 0.25 : 0), 0.05, 0.8);
  const pGreve = clamp(0.35 + inf / 250 - (rep ? 0.15 : 0), 0.1, 0.9);
  const pEleicao = clamp(0.4 + S.fame / 200 + (S.stats.smarts - 50) / 300, 0.1, 0.9);
  return {
    id: "revolucao", icone: "🚩", titulo: "O país pede conta",
    texto: `${S.ano}, ${S.paisNome}. ${r.estilo} — e a sua base de ${inf} pontos de influência está nas ruas. ${r.nota}${rep ? ` Cuidado: o país vive <b>${rep.nome}</b> (${rep.nota}).` : ""} Daqui a pouco, a história pergunta o que você faz.`,
    opts: [
      { t: "Insurreição armada", i: "🔫", s: "O caminho mais rápido e o mais caro", chance: pArmada,
        drama: (ok) => ok ? "🔫 As ruas caíram no seu lado e o governo rachou em uma semana." : "🔫 O quartel dos seus aliados virou o quartel contra você.",
        fx: () => {
          S.flags.revolucaoFeita = true;
          flag("revolucaoVitoriosa", true);
          S.poder = clamp((S.poder || 0) + 40, 0, 100);
          S.fame = clamp(S.fame + 25, 0, 100);
          S.karma = clamp(S.karma - 10, 0, 100);
          log(`🚩 <b>A revolução venceu.</b> ${r.vitoria}. Você entrou para a história — com o peso que isso tem.`, "fame");
          return { stats: { happy: 10 } };
        },
        fail: () => {
          S.flags.revolucaoFeita = true;
          if (chance(0.4)) return { death: true, causa: "crime", deathText: "🔫 O tiroteio acabou antes do amanhecer. A revolução virou notícia de primeira página — e o seu nome, na lista de caídos." };
          S.registro = true;
          const anos = ri(3, 8);
          S.prisao = { restante: anos, total: anos };
          S.julgamento = { ano: S.ano, crime: "subversão", defesa: "tribunal de exceção", anos, texto: "Você foi julgado por conspiração contra a ordem. A pena veio pesada — a época pesa." };
          addStat("happy", -20);
          log(`🚩 A insurreição falhou: <b>${anos} anos de prisão</b> por subversão. ${rep ? rep.nota : ""}`, "crime");
          return { stats: {} };
        } },
      { t: "Greve geral e paralisação", i: "✊", s: "Parar o país sem atirar", chance: pGreve,
        drama: (ok) => ok ? "✊ Portos, fábricas e escolas pararam: o governo sentou à mesa." : "✊ A greve rachou no meio e o Estado respondeu com cassetete.",
        fx: () => {
          S.flags.revolucaoFeita = true;
          flag("conquistasTrabalhistas", true);
          S.fame = clamp(S.fame + 15, 0, 100);
          S.poder = clamp((S.poder || 0) + 15, 0, 100);
          S.karma = clamp(S.karma + 8, 0, 100);
          log(`🚩 <b>A greve geral vitoriosa:</b> direitos novos, salários revisados e o seu nome em cada manchete. A revolução veio sem tiro.`, "good");
          return { stats: { happy: 8 } };
        },
        fail: () => {
          S.flags.revolucaoFeita = true;
          S.registro = true;
          S.prisao = { restante: ri(1, 3), total: ri(1, 3) };
          log("🚩 A greve foi esmagada e você liderou a lista de presos políticos.", "crime");
          return { stats: { happy: -14 } };
        } },
      { t: "Via eleitoral e assembleia", i: "🗳️", s: "Levar a revolução para a urna", chance: pEleicao,
        drama: (ok) => ok ? "🗳️ A base virou votos: a assembleia elegeu o seu lado." : "🗳️ A urna foi fraudada e a base ficou na rua sem liderança.",
        fx: () => {
          S.flags.revolucaoFeita = true;
          flag("liderEleito", true);
          S.poder = clamp((S.poder || 0) + 25, 0, 100);
          S.fame = clamp(S.fame + 20, 0, 100);
          log(`🚩 <b>O movimento virou power:</b> cadeiras na assembleia e um programa para o país. A revolução entrou pela urna.`, "fame");
          return { stats: { happy: 8 } };
        },
        fail: () => {
          S.influencia = clamp((S.influencia || 0) - 20, 0, 100);
          addStat("happy", -10);
          log("🗳️ A via eleitoral falhou: a base se decepcionou e parte voltou para a rua — sem você.", "bad");
          return { stats: {} };
        } },
      { t: "Recuar e cuidar da própria vida", i: "🏠", s: "Nem toda revolução é sua",
        fx: () => {
          S.flags.revolucaoFeita = true;
          S.influencia = clamp((S.influencia || 0) - 30, 0, 100);
          addStat("happy", 4);
          log("🏠 Você saiu do movimento antes que o país pegasse fogo. A história seguiu sem você — e a sua vida, sem ela.", "warn");
          return { stats: {} };
        } }
    ]
  };
}

PANELS.mov = function () {
  const itens = [];
  const inf = S.influencia || 0;
  const r = revJanela();
  itens.push({ hint: `🚩 <b>Influência: ${inf}/100.</b> Movimento se constrói ano a ano: panfletos, greve, tribuna e contatos. Quando a base passa de 55 e o país está na janela certa, a revolução bate à sua porta — armada, grevista, eleitoral ou recuo. A janela muda por país e ano: ${Object.entries(DATA.revPaises).map(([k, v]) => `${k} ${v.janela[0]}–${v.janela[1]}`).join(" · ")}.` });
  itens.push({ sec: "🛠️ Construir base" });
  for (const a of MOV_ACOES) {
    const bloqueio = S.idade < 16 ? "16+" : (a.fameMin && S.fame < a.fameMin) ? `fama ${a.fameMin}+` : (a.infMin && inf < a.infMin) ? `influência ${a.infMin}+` : null;
    itens.push({
      i: a.icone, t: a.nome, s: a.nota, r: bloqueio ? bloqueio : ago("mov" + a.k + S.ano) ? "feito este ano" : "1x/ano",
      disabled: !!bloqueio || !!ago("mov" + a.k + S.ano),
      on: () => fazerMovimento(a.k)
    });
  }
  if (r) {
    itens.push({ sec: "🔥 O momento do país" });
    itens.push({ hint: `${S.paisNome} está na <b>janela de revolução</b> (${r.janela[0]}–${r.janela[1]}): ${r.estilo}. ${r.nota}${inf >= 55 ? " <b>Sua base está pronta — o momento pode chegar a qualquer ano.</b>" : " Falta base: influência 55+ para a revolução chegar até você."}` });
  } else {
    itens.push({ sec: "🔥 O momento do país" });
    itens.push({ hint: `Fora da janela revolucionária de ${S.paisNome} em ${S.ano}. A influência continua valendo: ela abre tribuna, cargos e respeito — mas a revolução, só no ano certo.` });
  }
  itens.push({ sec: "📜 Consequências" });
  itens.push({ hint: S.flags.revolucaoFeita ? "Sua revolução já aconteceu — a história não se repete na mesma vida." : "Sem revolução ainda: a sua pode ser armada, grevista, eleitoral — ou um recuo honrado. Cada caminho tem preço." });
  return { titulo: "🚩 Movimentos", sub: `Influência ${inf}/100 · ${S.paisNome} ${S.ano}`, itens };
};