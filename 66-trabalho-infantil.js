/* ============================================================
   66. Pobreza, escola obrigatória e trabalho infantil
   Sem lei de ensino obrigatório no país/ano, criança pobre
   muitas vezes não chega à escolinha e entra no trabalho aos 7.
   Quando a lei entra em vigor, a escola volta a ser obrigatória.
   ============================================================ */

/* Ano em que cada país tornou o ensino primário obrigatório (fatos históricos):
   de ~1850 (tradição prussiana consolidada), jp 1872 (código de instrução),
   pt 1911 (decreto da I República, 7 a 14 anos), mx 1917 (Constituição),
   us 1918 (último estado), br 1934 (Constituição), kr 1949 (pós-guerra),
   ng 1976 (Programa Universal de Educação Primária). */
DATA.leisEscola = { de: 1850, jp: 1872, pt: 1911, mx: 1917, us: 1918, br: 1934, kr: 1949, ng: 1976 };

function leiEscolaDoAno() { return (DATA.leisEscola || {})[S.pais] || 9999; }
function escolaObrigatoriaAgora() { return S.ano >= leiEscolaDoAno(); }

const TRAB_INFANTIS = [
  { k: "venda", i: "🍬", t: "vender doce na praça", pay: [40, 90], stats: { happy: -1, smarts: 1 }, txt: () => `As tardes são bandeja na mão entre ${pick(["pirulitos", "paçoca", "amendoim torrado", "brigadeiro de vó"])}. Cada venda é uma vitória do dia — e o troco cabe no bolso da escola que você não frequenta.` },
  { k: "fabrica", i: "🏭", t: "tecelão de fábrica", pay: [90, 170], stats: { health: -2, happy: -2 }, txt: () => `O barulho das máquinas não para. Você opera ${pick(["teares", "prensas", "esteiras", "fornos"])} com mãos que ainda caberiam nos seus bolsos — e o cheiro de óleo gruda na roupa por semanas.` },
  { k: "campo", i: "🌾", t: "ajudante do campo", pay: [70, 140], stats: { health: -1, happy: -1 }, txt: () => `Do nascer ao pôr do sol entre as plantações: ${pick(["enxada menor que você", "sol a pino", "chuva que não perdoa", "formiga que trabalha mais que você"])}. O almoço é o que a casa guardou.` },
  { k: "domestica", i: "🧹", t: "servente na casa de família", pay: [100, 190], stats: { happy: -2, health: -1 }, txt: () => `Você dorme no fundo do quintal e come o que sobra. A patroa ${pick(["nunca te chama pelo nome", "conta moeda na sua frente", "esquece o pagamento e lembra com raiva", "te chama de 'menina' até você ter idade de assinar contrato"])}.` },
  { k: "aprendiz", i: "🔧", t: "aprendiz de oficina", pay: [60, 120], stats: { smarts: 2, happy: -1 }, txt: () => `Limalha, óleo e sermão. O mestre ${pick(["te ensina paciência", "te chama de 'menino' por dez anos", "cobra caro pelo saber e paga barato em bondade", "diz que você tem mão e cabeça"])}.` },
  { k: "jornal", i: "📰", t: "entregador de jornal", pay: [30, 70], stats: { happy: -1, smarts: 1 }, txt: () => `Bicicleta emprestada, sacola rasgada e calçada que não acaba. Você lê as manchetes antes de todo mundo — e nenhuma delas fala de você.` },
  { k: "mina", i: "⛏️", t: "ajudante de mina", pay: [100, 200], stats: { health: -3, happy: -2 }, txt: () => `O poço é escuro e o ar é poeira. Você carrega ${pick(["carrinhos de minério", "balde após balde", "paus de apoio", "saco após saco"])} para homens que nem olham para baixo.` }
];

/* Um ano de trabalho infantil: aguente, peça aumento ou peça para largar e estudar. */
function evTrabalhoAno(t) {
  const paga = ri(t.pay[0], t.pay[1]);
  return {
    id: "dyn_trabalho_infantil", icone: t.i, titulo: `O ano de ${t.t}`,
    texto: () => t.txt(),
    opts: [
      { t: "Aguentar o ano inteiro", i: t.i, fx: () => {
          flag("trabalhouInfantil", true);
          addMoney(paga);
          for (const [k, v] of Object.entries(t.stats)) addStat(k, v);
          log(`${t.i} Mais um ano de ${t.t}. Você recebeu ${money(paga)} — dinheiro pequeno, corpo cansado, e a certeza adiantada de que trabalho sem escola cobra juros.`, "warn");
          return { stats: {} };
        } },
      { t: "Pedir aumento ao patrão", i: "🗣️", chance: () => clamp(0.3 + S.stats.smarts / 300 + (hasTrait("rebelde") ? 0.1 : 0) + (hasTrait("obstinado") ? 0.1 : 0), 0.1, 0.8),
        drama: (ok) => ok ? "🗣️ Você falou firme, olhando nos olhos. O patrão aceitou — e a sua voz virou dinheiro." : "🗣️ Você pediu. O patrão riu — e o riso dele foi a resposta.",
        fx: () => { flag("trabalhouInfantil", true); const extra = Math.round(paga * 0.5); addMoney(paga + extra); log(`🗣️ Seu pedido virou ${money(extra)} a mais por ano. Você aprendeu que voz é ferramenta de trabalho.`, "good"); return { stats: {} }; },
        fail: () => { addStat("happy", -3); log("🗣️ O patrão riu do seu pedido e cortou o adiantamento. A dignidade custa caro quando você tem dez anos.", "bad"); return { stats: {} }; } },
      { t: "Pedir para largar e estudar", i: "🎒", chance: () => clamp(0.35 + (escolaObrigatoriaAgora() ? 0.3 : 0) + (S.stats.happy < 40 ? 0.1 : 0), 0.15, 0.85),
        drama: (ok) => ok ? "🎒 A casa deixou — e a escola aceita matrícula mesmo atrasada." : "🎒 A casa precisa do dinheiro. O pedido ficou no ar como poeira.",
        fx: () => {
          S.naoFreq = false;
          if (S.edu.etapa === "pre") { S.edu.etapa = "fund"; S.edu.anoInicio = S.idade; }
          addStat("happy", 3);
          log(`🎒 Você largou o trabalho e voltou para a escola aos ${S.idade} anos. A mochila ficou pequena para o seu corpo — mas coube.`, "school");
          return { stats: {} };
        },
        fail: () => { addStat("happy", -2); log("🎒 'Daqui a pouco', disse o patrão. 'Daqui a pouco' é para sempre quando a casa conta com o seu dinheiro.", "bad"); return { stats: {} }; } }
    ]
  };
}

/* Ramos pesados: o acidente que o corpo guarda e o patrão que não paga. */
function evAcidenteMina() {
  return {
    id: "dyn_acidente_mina", icone: "🩸", titulo: "O acidente na mina",
    texto: () => `O pilar de apoio cedeu sem fazer barulho. Quando a poeira baixou, você já estava fora — mas ${pick(["o braço", "a perna", "as costas"])} ficou com o poço inteiro dentro.`,
    opts: [
      { t: "Sair da mina e recuperar", i: "🏥", fx: () => { addStat("health", -ri(8, 15)); flag("sequela", true); log("🩸 A mina levou um pedaço de você. A sequela fica no corpo como uma dívida que só o descanso paga — e você nunca mais desce.", "bad"); return { stats: {} }; } },
      { t: "Continuar trabalhando com a dor", i: "🦴", fx: () => { addStat("health", -ri(4, 8)); addStat("happy", -4); log("🩸 Você escolheu o dinheiro em vez do corpo. O corpo guarda a conta e cobra em toda mudança de tempo.", "bad"); return { stats: {} }; } }
    ]
  };
}

function evNaoPagou(t) {
  const paga = ri(t.pay[0], t.pay[1]);
  return {
    id: "dyn_nao_pagou", icone: "🧾", titulo: "O patrão que não pagou",
    texto: () => `Três meses de trabalho e o envelope volta vazio: "<b>o dinheiro foi para a dívida do seu pai</b>", ele diz sem te olhar na cara.`,
    opts: [
      { t: "Exigir o que é seu", i: "🗿", chance: () => clamp(0.35 + (hasTrait("rebelde") ? 0.15 : 0) + S.stats.smarts / 400, 0.15, 0.8),
        drama: (ok) => ok ? "🗿 Você bateu na porta toda semana até a porta abrir. O dinheiro veio — e o medo dele, também." : "🗿 A porta não abriu. E o medo dele virou medo de você.",
        fx: () => { addMoney(paga); flag("trabalhouInfantil", true); log(`🧾 Você recebeu ${money(paga)} que não era seu para decidir. A primeira vez que a lei morou do seu lado.`, "good"); return { stats: {} }; },
        fail: () => { addStat("happy", -4); log("🧾 Não houve dinheiro e houve demissão. Você aprendeu cedo que o mundo não equilibra a balança — ele só pesa.", "bad"); return { stats: {} }; } },
      { t: "Engolir e ficar", i: "😶", fx: () => { flag("trabalhouInfantil", true); addStat("happy", -5); log("🧾 Você engoliu o envelope vazio. Algumas maturidades chegam antes da hora e pesam o resto da vida.", "bad"); return { stats: {} }; } }
    ]
  };
}

/* Olhar para trás, já adulto: a escola que não veio cobra de outro jeito. */
function evReflexaoTrabalho() {
  return {
    id: "dyn_reflexao_trabalho", icone: "🕯️", titulo: "A conta que a escola não pagou",
    texto: () => `Você nunca frequentou a escola. Em certas noites o peso aparece: na entrevista de emprego, na letra que você finge conhecer, no orgulho de não deixar ninguém ver.`,
    opts: [
      { t: "Matricular-se na educação de jovens e adultos", i: "📚", chance: () => clamp(0.35 + S.stats.smarts / 250 + (hasTrait("obstinado") ? 0.1 : 0), 0.2, 0.9),
        drama: (ok) => ok ? "📚 Você sentou na carteira com idade de adulto — e a sala inteira ficou pequena para o seu respeito." : "📚 Você tentou. Duas semanas, e a vida adulta cobrou a mensalidade da sua ausência.",
        fx: () => { flag("estudouAdulto", true); addStat("smarts", 4); addStat("happy", 3); log("📚 A educação de jovens e adultos te devolveu as letras — e algo maior: a prova de que nunca foi tarde.", "good"); return { stats: {} }; },
        fail: () => { addStat("happy", -2); log("📚 Você desistiu depois de duas semanas. A culpa não é da sala — é da idade em que a vida te chamou primeiro.", "bad"); return { stats: {} }; } },
      { t: "Carregar como cicatriz", i: "🩹", fx: () => { addStat("happy", -3); log("🩹 Você carrega a escola que não veio como um passo a menos em toda corrida da vida. Alguns pesos formam a postura.", "warn"); return { stats: {} }; } },
      { t: "Transformar em história", i: "🎙️", fx: () => { addStat("happy", 2); S.fame = clamp(S.fame + 2, 0, 100); log("🎙️ Você conta sua história tanto que ela deixa de doer: vira exemplo, vira palco, vira sua.", "fame"); return { stats: {} }; } }
    ]
  };
}

/* Chamado no fim do ano (hook em eventosDeEpocaDoAno): trabalho dos 7 aos 13,
   olhar para trás dos 18 aos 24, e o mercado aos 14 para quem não estudou. */
function evTrabalhoInfantil() {
  const f = S.flags, a = S.idade;
  if (f.trabalhouInfantil && !f.jaRefletiuTrabalho && a >= 18 && a <= 24 && chance(0.5)) {
    flag("jaRefletiuTrabalho", true);
    return evReflexaoTrabalho();
  }
  if (S.naoFreq && a === 14) log("🧰 Você fez 14 e o mercado te recebe como adulto sem escolaridade — a mesma porta que a escola deixou fechar.", "warn");
  if (!S.naoFreq || a < 7 || a > 13) return null;
  if (!chance(0.6)) return null;
  const t = pick(TRAB_INFANTIS);
  if (t.k === "mina" && chance(0.15)) return evAcidenteMina();
  if (chance(0.12)) return evNaoPagou(t);
  return evTrabalhoAno(t);
}