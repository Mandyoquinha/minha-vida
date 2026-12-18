/* ============================================================
   73. Rotinas e hábitos: pequenas repetições diárias que constroem
   (ou cobram) o corpo e a mente. Escolha até 3 hábitos,
   pratique 1x por ano, e veja o nível subir — ou a gaveta enferrujar.
   ============================================================ */

const HABITOS = [
  { k: "academia", nome: "Treino / academia", i: "🏋️", min: 14, stat: "health",
    como: () => pick(["três vezes por semana, chuva ou sol", "no parque, com o som no ouvido", "com o pesadelo do despertador virando ritual"]) },
  { k: "leitura", nome: "Leitura constante", i: "📚", min: 8, stat: "smarts",
    como: () => pick(["um livro por mês, sem pressa", "lendo em pé no ônibus lotado", "com marcador de folha e caderno de anotações"]) },
  { k: "meditacao", nome: "Meditação / silêncio", i: "🧘", min: 16, stat: "happy",
    como: () => pick(["dez minutos antes do dia começar", "com os olhos fechados e a respiração como âncora", "no quintal, sem celular nenhum por perto"]) },
  { k: "caminhada", nome: "Caminhada diária", i: "🚶", min: 10, stat: "health",
    como: () => pick(["a mesma rota, as mesmas caras, o mesmo céu", "contando passos como quem conta moedas", "ouvir o bairro passar devagar"]) },
  { k: "horta", nome: "Horta / plantar", i: "🌱", min: 12, stat: "happy",
    como: () => pick(["temperos no quintal e paciência de agricultor", "molhar as plantas como quem rega saudade", "colher o primeiro tomate e sentir-se dono do mundo"]) },
  { k: "voluntariado", nome: "Voluntariado", i: "🤝", min: 16, stat: "karma",
    como: () => pick(["numa sopa popular aos sábados", "dando aula do que sabe para quem quer aprender", "visitando idosos que recebem visita de menos"]) }
];

function habitoInfo(k) { return HABITOS.find(h => h.k === k) || null; }
function habitoDoS(k) { return (S.habitos || []).find(h => h.k === k) || null; }

function iniciarHabito(k) {
  S.habitos = S.habitos || [];
  if (habitoDoS(k)) return;
  if (S.habitos.length >= 3) { UI.toast("Você já tem 3 hábitos. Rotina boa é rotina curta — solte um antes."); return; }
  const info = habitoInfo(k);
  if (!info) return;
  S.habitos.push({ k, nivel: ri(3, 8), anos: 0, parados: 0 });
  log(`${info.i} Você escolheu <b>${info.nome}</b> como hábito: ${info.como()} Hábito não é castigo — é a vida em dose pequena, todo dia.`, "good");
  UI.refresh();
}

function soltarHabito(k) {
  S.habitos = (S.habitos || []).filter(h => h.k !== k);
  const info = habitoInfo(k);
  if (info) log(`${info.i} Você soltou o hábito de ${info.nome.toLowerCase()}. ${pick(["Nem todo ciclo precisa durar a vida toda.", "Rotina também se desmonta — e quem monta sabe refazer."])}`, "warn");
  UI.refresh();
}

function praticarHabito(k) {
  const h = habitoDoS(k);
  const info = habitoInfo(k);
  if (!h || !info) return;
  spend("hab_" + k);
  let ganho = ri(4, 9);
  if (hasTrait("perfeccionista") || hasTrait("obstinado")) ganho += 2;
  h.nivel = clamp(h.nivel + ganho, 0, 100);
  h.anos = (h.anos || 0) + 1; h.parados = 0;
  if (info.stat === "karma") { S.karma = clamp((S.karma || 50) + ri(2, 5), 0, 100); addStat("happy", ri(2, 6)); }
  else { addStat(info.stat, ri(3, 7)); addStat("happy", ri(1, 4)); }
  if (info.stat === "health") addStat("health", ri(1, 3));
  const grau = h.nivel >= 85 ? "parte de quem você é" : h.nivel >= 60 ? "hábito de verdade" : h.nivel >= 30 ? "caminho andado" : "começo de tudo";
  log(`${info.i} Você praticou <b>${info.nome}</b> — ${info.como()} Nível ${h.nivel}/100: ${grau}. ${pick(["Repetição é a forma mais honesta de amor-próprio.", "O que você repete, te repete."])}`, "good");
  UI.refresh();
}

function habitosTick() {
  S.habitos = S.habitos || [];
  for (const h of S.habitos) {
    const info = habitoInfo(h.k);
    if (!info) continue;
    if (!ago("hab_" + h.k)) {
      /* ano sem prática: o hábito enferruja devagar */
      h.nivel = clamp(h.nivel - ri(1, 4), 0, 100);
      h.parados = (h.parados || 0) + 1;
      if (h.parados >= 3 && chance(0.3)) {
        h.parados = 0;
        log(`${info.i} O hábito de ${info.nome.toLowerCase()} ficou ${pick(["um ano", "dois anos", "mais de um ano"])} na gaveta. ${pick(["Hábito parado é músculo dormindo.", "Nada morre mais devagar que um costume sem uso."])}`, "warn");
        addStat("happy", -ri(1, 3));
      }
    }
    /* bônus permanente de quem tem hábito maduro */
    if (h.nivel >= 60 && !flag("habitoForte_" + h.k)) {
      flag("habitoForte_" + h.k, true);
      addStat("happy", ri(4, 8));
      log(`${info.i} <b>${info.nome}</b> virou parte de quem você é — nível ${h.nivel}/100. ${pick(["Corpo e mente já sabem o caminho sozinhos.", "O hábito maduro trabalha por você até quando você descansa."])}`, "fame");
    }
  }
}

function evRotinaCobre() {
  if (S.idade < 25 || S.idade > 75) return null;
  if ((S.habitos || []).length > 0 || flag("sabeRotina")) return null;
  if (S.stats.health > 55 || !chance(0.14)) return null;
  flag("sabeRotina", true);
  return {
    id: "dyn_rotina_" + S.ano, icone: "🩺", titulo: "O corpo começa a cobrar",
    texto: () => `O médico olhou os exames e franziu a linha: ${pick(["sedentarismo com números", "colesterol de quem não sai da cadeira", "coração cansado de ritmo ruim"])} . "Daqui a dez anos, isso vai doer", disse — e você sabia que ele não estava exagerando.`,
    opts: [
      { t: "Mudar hoje: começar a caminhar", i: "🚶", fx: () => {
          addStat("health", ri(4, 9)); addStat("happy", ri(2, 5));
          iniciarHabitoSilencioso("caminhada");
          log(`🚶 Você saiu para caminhar no mesmo dia da consulta. ${pick(["Foi difícil por duas semanas — e depois virou necessidade.", "O primeiro passo é o único que o médico não prescreve: é o seu."])}`, "good");
          return { stats: {} };
        } },
      { t: "Engolir o aviso e seguir a vida", i: "🙈", fx: () => {
          addStat("health", -ri(4, 9)); addStat("happy", -ri(1, 4));
          registrarEco("🩺", "ignorou o aviso do médico sobre sedentarismo em " + S.ano, "ruim");
          log(`🙈 Você guardou o aviso na gaveta com os outros papéis. ${pick(["O corpo guarda tudo o que a gente ignora — e cobra com juros.", "Exame médico lido e arquivado: o começo de muitas histórias."])}`, "bad");
          return { stats: {} };
        } },
      { t: "Prometer que segunda-feira começa", i: "📅", fx: () => {
          addStat("happy", ri(1, 3));
          registrarEco("📅", "prometeu começar a se cuidar na 'segunda-feira' de " + S.ano + " e nunca começou", "ruim");
          log(`📅 A segunda-feira nunca chegou. ${pick(["Promessa sem data é só desejo no papel.", "Toda grande mudança falha na mesma primeira segunda."])}`, "warn");
          return { stats: {} };
        } }
    ]
  };
}

function iniciarHabitoSilencioso(k) {
  S.habitos = S.habitos || [];
  if (habitoDoS(k) || S.habitos.length >= 3) return;
  const info = habitoInfo(k);
  if (!info) return;
  S.habitos.push({ k, nivel: ri(2, 6), anos: 0, parados: 0 });
}

/* ---------------- painel: rotinas ---------------- */
PANELS.rotinas = function () {
  const itens = [{ sec: "🧘 Seus hábitos" }];
  const lista = S.habitos || [];
  itens.push({ hint: "Pequenas repetições diárias que o tempo transforma em quem você é. Escolha até 3 — e pratique pelo menos uma vez por ano, senão a ferrugem come o ferro." });
  for (const h of lista) {
    const info = habitoInfo(h.k) || { nome: "hábito", i: "•" };
    itens.push({
      html: `<div style="background:rgba(255,255,255,.05);border-radius:12px;padding:12px">
        <div style="font-size:13px"><b>${info.i} ${esc(info.nome)}</b> — nível ${h.nivel}/100${h.parados >= 2 ? " · parado há " + h.parados + " ano(s)" : ""}</div>
        <div style="height:8px;background:rgba(255,255,255,.08);border-radius:8px;margin-top:8px;overflow:hidden"><div style="height:100%;width:${h.nivel}%;background:linear-gradient(90deg,#22c55e,#84cc16)"></div></div>
        <div class="hint" style="margin-top:8px">${h.nivel >= 85 ? "Parte de quem você é." : h.nivel >= 60 ? "Hábito de verdade — o corpo já sabe sozinho." : h.nivel >= 30 ? "Caminho andado, ainda sem estrada." : "Começo de tudo: repetição constrói."}</div>
      </div>`
    });
    itens.push({ i: info.i, t: `Praticar ${info.nome.toLowerCase()}`, s: "Uma dose de rotina este ano", r: "1x/ano", disabled: !!ago("hab_" + h.k), on: () => { praticarHabito(h.k); } });
    itens.push({ i: "🗑️", t: `Soltar ${info.nome.toLowerCase()}`, s: "Rotina também se desmonta", r: "soltar", rk: "no", on: () => { soltarHabito(h.k); } });
  }
  const disponiveis = HABITOS.filter(h => !habitoDoS(h.k) && S.idade >= h.min);
  if (lista.length < 3 && disponiveis.length) {
    itens.push({ sec: "🌱 Começar um hábito novo" });
    for (const h of disponiveis) itens.push({ i: h.i, t: h.nome, s: `Indicado a partir dos ${h.min} anos · ${h.stat === "karma" ? "+karma" : "+" + h.stat}`, r: "começar", disabled: lista.length >= 3, on: () => { iniciarHabito(h.k); } });
  }
  if (S.idade < 8) itens.push({ hint: "Hábito vem com a idade: o corpo primeiro, depois a mente. Volte quando crescer um pouco." });
  return { titulo: "🧘 Rotinas e hábitos", sub: `${lista.length}/3 hábitos · o que você repete, te repete`, itens };
};