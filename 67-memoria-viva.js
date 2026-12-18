/* ============================================================
   67. Memória viva: dívidas de consciência, ecos de longo prazo
   (efeito borboleta), arco de redenção, segredos dos NPCs e
   visitantes dos mortos em sonhos. Também hospeda o despacho
   central dos módulos profundos (eventosProfundos / tickAmbienteProfundo).
   ============================================================ */

function nomeCurto(r) { return String(r.nome || "alguém").split(" ")[0]; }

/* ---------- ecos: consequências que voltam anos depois ---------- */
function registrarEco(icone, txt, tipo) {
  S.ecos = S.ecos || [];
  S.ecos.push({ ano: S.ano, idade: S.idade, icone, txt, tipo: tipo || "ruim", resolvido: false });
}
function ecosAntigos() { return (S.ecos || []).filter(e => !e.resolvido && S.ano - e.ano >= 3); }

function evEco() {
  const antigos = ecosAntigos();
  if (!antigos.length || !chance(0.3)) return null;
  /* resolve um eco antigo: o que foi semeados anos atrás colhe agora */
  const e = pick(antigos);
  e.resolvido = true;
  if (e.tipo === "bom") {
    return {
      id: "dyn_eco_bom_" + e.ano, icone: e.icone, titulo: "O bem que voltou",
      texto: () => `Há <b>${S.ano - e.ano} anos</b> você fez algo que nem imaginava onde ia dar: ${esc(e.txt)} Hoje, do nada, isso volta — do jeito que o mundo guarda as coisas.`,
      opts: [
        { t: "Reconhecer a coincidence e seguir", i: "🌱", fx: () => {
            addStat("happy", ri(5, 10)); S.karma = clamp((S.karma || 50) + 2, 0, 100);
            log(`🌱 O eco do ano ${e.ano} voltou como presente. ${pick(["Uma porta que parecia fechada se abriu.", "Alguém lembrou de você pelo bem que fez.", "A semente virou árvore e deu sombra."])} Bondade tem memória longa.`, "good");
            return { stats: {} };
          } },
        { t: "Retribuir na mesma moeda", i: "🤲", fx: () => {
            const v = Math.round(ri(300, 4000) * S.custos);
            addMoney(v); S.karma = clamp((S.karma || 50) + 3, 0, 100);
            log(`🤲 Você recebeu ${money(v)} de volta do mundo — e devolveu parte a quem precisava. O ciclo continua, e agora tem dois donos.`, "good");
            return { stats: {} };
          } }
      ]
    };
  }
  return {
    id: "dyn_eco_ruim_" + e.ano, icone: e.icone, titulo: "A conta que chegou",
    texto: () => `Do nada, uma consequência de ${S.ano - e.ano} anos atrás toca a sua vida: ${esc(e.txt)} O eco sempre volta — só escolhe a hora pior para fazer o estrago.`,
    opts: [
      { t: "Encarar de frente", i: "🪞", chance: () => clamp(0.4 + S.stats.smarts / 300 + (S.karma || 50) / 250, 0.15, 0.85),
        drama: (ok) => ok ? "🪞 Você olhou de frente para o que criou e consertou o que dava para consertar." : "🪞 Encarar não foi suficiente — alguns estragos pedem mais que coragem.",
        fx: () => { S.karma = clamp((S.karma || 50) + 3, 0, 100); addStat("happy", ri(2, 6)); log(`🪞 Você encarou o eco do ano ${e.ano} e pagou a conta com a própria mão. Dói menos do que seria doer se deixasse para sempre.`, "warn"); return { stats: {} }; },
        fail: () => { addStat("happy", -ri(4, 8)); log(`🪞 O eco do ano ${e.ano} bateu forte. Algumas consequências não se resolvem com coragem — só com anos de conserto.`, "bad"); return { stats: {} }; } },
      { t: "Culpar o destino", i: "🎲", fx: () => {
          addStat("happy", -ri(3, 6)); S.karma = clamp((S.karma || 50) - 2, 0, 100);
          registrarEco("🌀", "culpar o destino pelo eco do ano " + e.ano + " em vez de consertar", "ruim");
          log(`🌀 Você chamou de "azar" o que era colheita. O destino aceitou o título — e anotou seu nome no caderno dele.`, "bad");
          return { stats: {} };
        } }
    ]
  };
}

/* ---------- dívidas de consciência ---------- */
function coletarCulpas() {
  const alvos = [];
  for (const r of S.rels || []) {
    if (r.vivo && r.kind === "inimigo") alvos.push({ alvo: nomeCurto(r), motivo: "você magoou essa pessoa e a relação nunca foi consertada" });
  }
  for (const n of S.pessoas || []) {
    if (n.vivo && n.mem && n.mem.rancor >= 2) alvos.push({ alvo: nomeCurto(n), motivo: "suas ativas deixaram rancor demais para essa pessoa esquecer" });
  }
  if ((S.karma || 50) < 40 && !alvos.length) {
    alvos.push({ alvo: "quem você deixou para trás", motivo: "sua consciência sabe de coisas que ninguém provou — e mesmo assim cobram" });
  }
  return alvos;
}

function evDivida() {
  const culpas = coletarCulpas();
  if (!culpas.length || !chance(0.28)) return null;
  const c = pick(culpas);
  return {
    id: "dyn_divida_" + S.ano, icone: "🌙", titulo: "A dívida de consciência",
    texto: () => `De madrugada, a mesma cena volta: <b>${esc(c.alvo)}</b> — ${esc(c.motivo)}. Não é pesadelo; é pior: é lucidez. A conta da sua consciência chegou com juros, e o nome do devedor é o seu.`,
    opts: [
      { t: "Procurar a pessoa e tentar consertar", i: "🚪", chance: () => clamp(0.35 + S.stats.smarts / 300 + (S.karma || 50) / 200 + (hasTrait("gentil") ? 0.15 : 0), 0.15, 0.9),
        drama: (ok) => ok ? "🚪 A porta abriu. A conversa foi dura — e depois foi leve. Consertar não apaga, mas cura." : "🚪 A porta não abriu. Ou abriu só o bastante para você ouvir o 'não' do outro lado.",
        fx: () => {
          S.karma = clamp((S.karma || 50) + 6, 0, 100); addStat("happy", ri(7, 14)); flag("consertou", true);
          const inim = (S.rels || []).find(r => r.vivo && r.kind === "inimigo" && nomeCurto(r) === c.alvo);
          if (inim) { inim.rel = clamp(inim.rel + 25, 0, 100); inim.kind = "conhecido"; inim.rotulo = "Conhecido(a)"; }
          const npc = (S.pessoas || []).find(n => n.vivo && nomeCurto(n) === c.alvo);
          if (npc && npc.mem) { npc.mem.rancor = 0; npc.mem.favor = (npc.mem.favor || 0) + 1; }
          log(`🚪 Você procurou <b>${esc(c.alvo)}</b> e fez o que pouca gente tem coragem: reconheceu o erro na cara de quem doeu. A dívida de consciência baixou — e você dormiu melhor que em anos.`, "good");
          return { stats: {} };
        },
        fail: () => { S.karma = clamp((S.karma || 50) + 2, 0, 100); addStat("happy", -ri(3, 7)); log(`🚪 Você tentou consertar com <b>${esc(c.alvo)}</b> e a resposta foi fechada. Tentar já foi mais do que a maioria faria — a dívida baixou um pouco, mas a ferida continua com cheiro de "quase".`, "warn"); return { stats: {} }; } },
      { t: "Escrever uma carta que nunca vai enviar", i: "✉️", fx: () => {
          S.cartas = S.cartas || [];
          S.cartas.push({ ano: S.ano, idade: S.idade, para: "ninguem", de: c.alvo, icone: "✉️", texto: pick([
            `Querida consciência: eu sei o que fiz com ${c.alvo}. Escrevo para ${c.alvo} o que nunca tive coragem de dizer na cara. Se um dia essa carta for encontrada, que encontrem também o arrependimento — ele foi real.`,
            `Para ${c.alvo}: eu guardei rancor, orgulho e medo em ordem de prioridade. Hoje entendi a ordem errada. Esta carta fica numa gaveta porque algumas palavras só servem como prova de que doeu.`,
            `${c.alvo} — eu ensaiei esta conversa umas cem vezes no espelho. Na vida real, só o silêncio saiu. Guardo estas linhas como quem guarda a foto de um incêndio: a prova de que houve fogo.`
          ]), aberta: false });
          addStat("happy", ri(2, 5)); S.karma = clamp((S.karma || 50) + 1, 0, 100);
          log(`✉️ Você escreveu uma carta para <b>${esc(c.alvo)}</b> e a trancou na gaveta. Algumas dívidas só pagam juros — mas escrever já tira um pouco da cobra das costas.`, "warn");
          return { stats: {} };
        } },
      { t: "Carregar como cicatriz", i: "🩹", fx: () => {
          addStat("happy", -ri(4, 8)); S.karma = clamp((S.karma || 50) - 2, 0, 100);
          registrarEco("🌙", "carregar a dívida com " + c.alvo + " sem nunca ter consertado", "ruim");
          log(`🩹 Você escolheu carregar. A dívida de consciência não cobra dinheiro — cobra sono, humor e a forma como você evita certain olhos. Ela vai cobrar. Ecos cobram.`, "bad");
          return { stats: {} };
        } }
    ]
  };
}

/* ---------- arco de redenção ---------- */
function evRedencao() {
  if ((S.karma || 50) >= 45 || S.idade < 20 || S.idade > 60 || flag("redencaoIniciada") || !chance(0.3)) return null;
  return {
    id: "dyn_redencao_" + S.ano, icone: "🌅", titulo: "A pergunta que só vem no fundo do poço",
    texto: () => `Você não é exatamente um monstro — mas tampouco é quem queria ser. Em certas noites, a balança pende: ${karmaLabel()}. Existe um caminho de volta? Ninguém te disse. Só existe a tentativa.`,
    opts: [
      { t: "Começar do zero: serviço e conserto", i: "🤝", fx: () => {
          flag("redencaoIniciada", true); S.redencao = { ano: S.ano, atos: 0 };
          S.karma = clamp((S.karma || 50) + 8, 0, 100); addStat("happy", ri(5, 10));
          log(`🤝 Você decidiu consertar o que dá para consertar: ${pick(["ajudou quem precisou sem pedir nada em troca", "voltou a cumprimentar quem cruzou você", "doou parte do que tinha para quem tinha menos"])}. Redenção não é evento — é rotina.`, "good");
          return { stats: {} };
        } },
      { t: "Pedir perdão a quem você magoou", i: "🙏", chance: () => clamp(0.3 + (S.karma || 50) / 150 + S.stats.smarts / 400, 0.15, 0.8),
        drama: (ok) => ok ? "🙏 Alguns 'me perdoe' foram aceitos. Outros ficaram no ar — mas todos foram ditos." : "🙏 Você pediu perdão e nem todo mundo queria ouvir. O pedido, porém, ficou de pé.",
        fx: () => { S.karma = clamp((S.karma || 50) + 5, 0, 100); addStat("happy", ri(4, 9)); flag("pediuPerdao", true); log(`🙏 Você pediu perdão em voz alta. Quem aceitou, curou. Quem não aceitou, você seguiu sem o peso de nunca ter tentado.`, "love"); return { stats: {} }; },
        fail: () => { addStat("happy", -ri(2, 5)); log(`🙏 O perdão não veio de primeira — ou nunca. Pedir foi caro; mas a alternativa era pedir em silêncio para sempre.`, "warn"); return { stats: {} }; } },
      { t: "Engolir o orgulho e seguir a vida", i: "🚶", fx: () => {
          S.karma = clamp((S.karma || 50) - 3, 0, 100); addStat("happy", -ri(2, 5));
          registrarEco("⚖️", "recusar o caminho de volta no ano " + S.ano, "ruim");
          log(`🚶 Você seguiu em frente como se a balança não existisse. Ela existe. E ela anda junto.`, "bad");
          return { stats: {} };
        } }
    ]
  };
}

function redencaoTick() {
  if (!flag("redencaoIniciada")) return;
  S.redencao = S.redencao || { ano: S.ano, atos: 0 };
  S.redencao.atos = (S.redencao.atos || 0) + 1;
  S.karma = clamp((S.karma || 50) + ri(1, 2), 0, 100);
  if (chance(0.4)) {
    addStat("happy", ri(2, 5));
    log(`🤝 Mais um ano de conserto: ${pick(["você voluntariou num projeto que ninguém paga para fazer", "consertou uma relação antiga por um telefonema demorado", "ajudou um desconhecido e nunca soube o nome", "perdoou alguém que não pediu desculpas"])} ${S.redencao.atos >= 3 ? "A rotina de conserto virou character — e character virou paz." : ""}`.trim(), "good");
  }
  /* perdões que se desamarram com o tempo */
  const inimigos = (S.rels || []).filter(r => r.vivo && r.kind === "inimigo");
  if (inimigos.length && chance(0.15)) {
    const r = pick(inimigos);
    r.rel = clamp(r.rel - 20, 0, 100);
    log(`🕊️ O tempo — e sua rotina de conserto — amoleceu <b>${esc(nomeCurto(r))}</b>. A inimizade continua, mas já não é do mesmo tamanho.`, "love");
  }
}

/* ---------- segredos dos NPCs ---------- */
const SEGREDOS = [
  { t: "deve dinheiro a agiotas e mente para todo mundo", txt: () => `Ele confessou numa noite de bar: a dívida cresceu e os juros também. "Se isso vazar, eu perco tudo."`, efeito: "dinheiro" },
  { t: "esconde uma família paralela", txt: () => `Há outra pessoa — e outra casa — do outro lado da cidade. Ninguém da família saberia. Ele treme só de falar.`, efeito: "família" },
  { t: "espera um resultado de exame que assusta", txt: () => `"Eu marquei de contar para todo mundo só depois de saber", disse, com a mão tremendo. "Se der tudo certo, eu conto. Se der..."`, efeito: "saúde" },
  { t: "escreve um livro que ninguém leu", txt: () => `Setenta e três manuscritos numa gaveta. "É a única coisa que eu terminei na vida", disse com orgulho frágil.`, efeito: "arte" },
  { t: "trouxe um segredo de família que mudou tudo", txt: () => `"Meu pai não era quem todo mundo pensava. Eu descobri tarde. E carreguei isso sozinho por anos."`, efeito: "família" },
  { t: "perdeu o amor da vida e nunca superou", txt: () => `O nome ainda pesa na voz. "Eu escolhi o seguro. Ele escolheu a vida. Às vezes eu penso nos dois."`, efeito: "amor" },
  { t: "roubou do próprio patrão por anos", txt: () => `"É pouco para eles. É muito para mim. Eu justifico todo dia — e hoje eu me canssei de justificar."`, efeito: "culpa" }
];

function evSegredo() {
  const vivos = (S.pessoas || []).filter(n => n.vivo);
  if (!vivos.length || S.idade < 10 || !chance(0.24)) return null;
  const n = pick(vivos);
  const s = pick(SEGREDOS);
  const pnome = nomeCurto(n);
  return {
    id: "dyn_segredo_" + S.ano, icone: "🤫", titulo: "O segredo de " + pnome,
    texto: () => `${esc(pnome)} te escolheu para contar uma coisa que nunca contou a ninguém: ${esc(s.t)}. A voz cai tanto que você tem que se aproximar para ouvir. Depois: "isso morre contigo, tá?"`,
    opts: [
      { t: "Guardar o segredo como ouro", i: "🔒", fx: () => {
          n.mem.favor = (n.mem.favor || 0) + 2; S.karma = clamp((S.karma || 50) + 2, 0, 100); addStat("happy", ri(2, 5));
          log(`🔒 O segredo de <b>${esc(pnome)}</b> ficou contigo — trancado, sem juros, sem fuga. Confiança é o único ouro que enriquece quando você divide sem dividir.`, "good");
          return { stats: {} };
        } },
      { t: "Espalhar como fofoca", i: "🗣️", fx: () => {
          n.mem.rancor = (n.mem.rancor || 0) + 3; S.karma = clamp((S.karma || 50) - 5, 0, 100);
          addStat("happy", ri(1, 4)); S.fame = clamp(S.fame - ri(1, 3), 0, 100);
          log(`🗣️ A fofoca circulou rápido — e voltou para a sua porta. <b>${esc(pnome)}</b> nunca soube quem foi, mas o olhar de desconfiança agora passa por você em todo encontro. Fofoca é moeda quente: queima na mão de quem guarda.`, "bad");
          return { stats: {} };
        } },
      { t: "Usar o segredo como alavanca", i: "♟️", chance: () => clamp(0.35 + S.stats.smarts / 300, 0.15, 0.8),
        drama: (ok) => ok ? "♟️ A alavanca funcionou: você conseguiu o que queria sem levantar a voz." : "♟️ A alavanca travou — e o segredo saiu pela fenda que você abriu.",
        fx: () => {
          const v = Math.round(ri(500, 6000) * S.custos);
          addMoney(v); S.karma = clamp((S.karma || 50) - 3, 0, 100); n.mem.rancor = (n.mem.rancor || 0) + 2;
          log(`♟️ Você usou o segredo de <b>${esc(pnome)}</b> como alavanca e conseguiu ${money(v)} em ${pick(["um favor", "um desconto", "uma posição", "uma solução"])}. Chantagem disfarçada de negócio ainda é chantagem — e o preço aparece depois.`, "crime");
          return { stats: {} };
        },
        fail: () => { n.mem.rancor = (n.mem.rancor || 0) + 4; S.karma = clamp((S.karma || 50) - 4, 0, 100); addStat("happy", -ri(3, 7)); log(`♟️ <b>${esc(pnome)}</b> percebeu a manobra. A alavanca virou contrária: agora você deve um segredo E uma inimizade.`, "bad"); return { stats: {} }; } }
    ]
  };
}

/* ---------- visitantes dos mortos em sonhos ---------- */
function mortosProximos() {
  const out = [];
  for (const r of S.rels || []) if (r.vivo === false && ["par", "mae", "pai", "filho", "filha", "irma", "irmao", "amigo", "avó", "avô"].includes(r.kind)) out.push({ nome: nomeCurto(r), quem: r.rotulo || r.kind });
  for (const n of S.pessoas || []) if (n.vivo === false) out.push({ nome: nomeCurto(n), quem: "conhecido(a)" });
  if (S.avoLegado) out.push({ nome: nomeCurto({ nome: S.avoLegado.nome }), quem: "ancestral" });
  return out;
}

function evVisitante() {
  const mortos = mortosProximos();
  if (!mortos.length || !chance(0.14)) return null;
  const m = pick(mortos);
  const tom = (S.karma || 50) >= 55 ? "luz" : (S.karma || 50) < 35 ? "sombra" : "neblina";
  const cenarios = {
    luz: () => `Você sonhou com <b>${esc(m.nome)}</b> (${esc(m.quem)}). Estava tudo claro — ${pick(["a casa dele com a luz acesa", "ele rindo de uma piada só sua", "ele te chamando pelo nome como em vida"])} — e a sensação ao acordar foi de paz, não de dor.`,
    neblina: () => `Você sonhou com <b>${esc(m.nome)}</b> (${esc(m.quem)}) numa sala sem paredes. Ele(a) ${pick(["não dizia nada, só olhava", "tentava falar e o vento levava", "apontava para uma porta que não existia"])} Você acordou com um frio estranho e a sensação de ter esquecido algo importante.`,
    sombra: () => `Você sonhou com <b>${esc(m.nome)}</b> (${esc(m.quem)}) de costas, e a pessoa não virava — não porque quisesse, mas porque ${pick(["o sonho não deixava", "a memória dele(a) já estava longe", "algo entre vocês dois ainda não estava consertado"])}.`
  };
  return {
    id: "dyn_visitante_" + S.ano, icone: "🕯️", titulo: "O visitante",
    texto: () => cenarios[tom](),
    opts: [
      { t: "Acordar grato(e) pela visita", i: "🌤️", fx: () => {
          addStat("happy", ri(3, 7)); flag("sonhouComMorto", true);
          log(`🕯️ Você acordou com a visita de <b>${esc(m.nome)}</b> ainda no peito. Quem amamos não vai embora de uma vez — vai embora aos poucos, e visita em sonhos quando podem.`, "love");
          return { stats: {} };
        } },
      { t: "Procurar um sentido no sonho", i: "📖", chance: () => clamp(0.35 + S.stats.smarts / 250, 0.2, 0.85),
        drama: (ok) => ok ? "📖 Você escreveu o sonho e encontrou um recado: o que precisa ser dito em vida, antes do próximo sonho." : "📖 Você procurou símbolo e achou só silêncio. Alguns sonhos são só o coração fazendo a lição de casa.",
        fx: () => { addStat("smarts", ri(2, 5)); addStat("happy", ri(1, 4)); log(`📖 O sonho com <b>${esc(m.nome)}</b> virou matéria de reflexão: ${pick(["ligar para quem ficou", "perdoar alguém antes que seja tarde", "valorizar o que parece pequeno"])}. Mortos ensinam melhor que vivos — porque não têm pressa.`, "good"); return { stats: {} }; },
        fail: () => { addStat("happy", -ri(1, 3)); log(`📖 Você decifrou o sonho e a resposta foi: "cuide de você". Simples, caro e verdadeiro — como a maioria das respostas.`, "warn"); return { stats: {} }; } },
      { t: "Tentar rever o sonho de propósito", i: "🌘", fx: () => {
          addStat("happy", -ri(1, 4)); addStat("health", -ri(0, 2));
          log(`🌘 Você tentou voltar ao sonho de <b>${esc(m.nome)}</b> dormindo de propósito. Algumas portas só abrem quando não são chamadas — e a insomnia cobra o resto.`, "warn");
          return { stats: {} };
        } }
    ]
  };
}

/* ---------- despacho central dos módulos profundos ---------- */
function evMemoriaViva() {
  return evVisitante() || evDivida() || evEco() || evSegredo() || evRedencao();
}

function tickAmbienteProfundo() {
  if (typeof redencaoTick === "function") redencaoTick();
  if (typeof townTick === "function") townTick();
  if (typeof arteTick === "function") arteTick();
  if (typeof dorTick === "function") dorTick();
  if (typeof cartasTick === "function") cartasTick();
  if (typeof fotosTick === "function") fotosTick();
  if (typeof capitulosTick === "function") capitulosTick();
  if (typeof habitosTick === "function") habitosTick();
  if (typeof idadeTerceiraTick === "function") idadeTerceiraTick();
}

function eventosProfundos() {
  const geradores = [
    typeof evMarcosExtras === "function" ? evMarcosExtras : null,
    typeof evTerceiraIdade === "function" ? evTerceiraIdade : null,
    typeof evRelacoesProfundas === "function" ? evRelacoesProfundas : null,
    typeof evMemoriaViva === "function" ? evMemoriaViva : null,
    typeof evMundoVivo === "function" ? evMundoVivo : null,
    typeof evInterior === "function" ? evInterior : null,
    typeof evGeracoes === "function" ? evGeracoes : null,
    typeof evTecnologia === "function" ? evTecnologia : null,
    typeof evCopaOlimpiada === "function" ? evCopaOlimpiada : null,
    typeof evFestaNacional === "function" ? evFestaNacional : null,
    typeof evAnoDoNascimento === "function" ? evAnoDoNascimento : null,
    typeof evRotinaCobre === "function" ? evRotinaCobre : null
  ];
  for (const g of geradores) {
    if (!g) continue;
    try { const ev = g(); if (ev) return [ev]; } catch (e) { /* módulo silencioso se falhar */ }
  }
  return [];
}