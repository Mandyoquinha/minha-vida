/* ============================================================
   14. Vícios e recuperação: aba própria para álcool, drogas,
   jogo e nicotina — plano, redução de danos, tratamento e
   anos limpo. Recaída é parte do caminho, não o fim dele.
   ============================================================ */
function garantirVicio() {
  if (!S.vicio) S.vicio = { anosLimpo: 0, marcos: [], padrinho: null, gatilhos: [], plano: false, danon: [] };
  return S.vicio;
}
const VICIO_TRACKS = [
  { k: "alcool", nome: "Álcool", icone: "🍺", level: () => S.flags.alcoolatra ? 3 : S.flags.bebeSocial ? 2 : 0,
    levels: ["nem encosta", "bebe socialmente", "dependência ativa"] },
  { k: "drogas", nome: "Drogas", icone: "💊", level: () => S.flags.vicioDrogas ? 3 : (S.flags.experimentouDroga || S.flags.curiosidadeDroga) ? (S.flags.curiosidadeDroga ? 2 : 1) : 0,
    levels: ["nunca experimentou", "já experimentou", "curiosidade que cresce", "dependência ativa"] },
  { k: "jogo", nome: "Jogo", icone: "🎰", level: () => S.flags.vicioJogo ? 3 : 0,
    levels: ["aposta por diversão", "—", "—", "dependência ativa"] },
  { k: "cigarro", nome: "Nicotina", icone: "🚬", level: () => S.flags.tabagista ? 3 : S.flags.exTabagista ? 1 : 0,
    levels: ["nunca fumou", "ex-fumante", "—", "dependência ativa"] }
];
const VICIO_MARCOS = [
  { n: 1, icone: "🎂", txt: "1 ano limpo" },
  { n: 5, icone: "🏅", txt: "5 anos limpo" },
  { n: 10, icone: "🏆", txt: "10 anos limpo" },
  { n: 20, icone: "💎", txt: "20 anos limpo" }
];
const VICIO_GATILHOS = ["festas e bares", "solidão", "estresse no trabalho", "amigos que usam", "tédio", "dinheiro na mão", "briga em casa"];
const VICIO_DANON = [
  { k: "nuncaSozinho", i: "🤝", t: "Nunca usar sozinho(a)", s: "Sempre com alguém que sabe — e combina hora de voltar", nota: "Isso salva vidas de verdade. Amizade de recuperação existe." },
  { k: "agua", i: "💧", t: "Água e pausas", s: "Intervalos longos e hidratação entre uma dose e outra", nota: "O corpo agradece: o dano anual cai um pouco." },
  { k: "naoDirige", i: "🚗", t: "Nunca dirigir depois", s: "Ônibus, táxi ou pé — a conta não é sua só", nota: "Dirigir sob efeito multiplica o risco de acabar na prisão por acidente." },
  { k: "naloxona", i: "🆘", t: "Kit de naloxona por perto", s: "Antídoto de overdose — alguns países vendem na farmácia", nota: "Quem tem o kit por perto transforma uma emergência em susto." },
  { k: "quebra", i: "⏸️", t: "Quebra de tolerância", s: "Semanas de distância de tempo em tempo", nota: "A tolerância sobe devagar; baixar ela é a única rota de retorno." }
];

/* ---------------- tick anual: anos limpo, marcos e nicotina ---------------- */
function viciosTick() {
  garantirVicio();
  const f = S.flags;
  const ativo = vicioAtivo() || f.tabagista;
  const temHistorico = !!(f.limpo || f.jaTratouVicio || f.experimentouDroga || f.bebeSocial || f.tabagista || f.exTabagista || f.vicioJogo || f.recaiVicio);
  if (!ativo && temHistorico) {
    S.vicio.anosLimpo = (S.vicio.anosLimpo || 0) + 1;
    for (const m of VICIO_MARCOS) {
      if (S.vicio.anosLimpo === m.n && !S.vicio.marcos.includes(m.n)) {
        S.vicio.marcos.push(m.n);
        addStat("happy", ri(6, 12));
        log(`${m.icone} <b>${m.txt}.</b> A recuperação virou história de superação — sem capa, com reunião às terças e a cabeça no lugar.`, "fame");
      }
    }
    if (S.vicio.anosLimpo > 0 && S.vicio.anosLimpo % 5 === 0 && !VICIO_MARCOS.some(m => m.n === S.vicio.anosLimpo)) {
      log(`🕯️ ${S.vicio.anosLimpo} anos sem o vício ativo. Quem você era antes disso cabe numa foto — quem você é agora, numa biblioteca.`, "good");
    }
  } else if (ativo) {
    if (S.vicio.anosLimpo > 0) log("🔥 O contador zerou: o vício voltou à mesa. Anos limpos não se apagam da história — só pausam.", "bad");
    S.vicio.anosLimpo = 0;
  }
  /* nicotina cobra o aluguel todo ano */
  if (f.tabagista) addStat("health", -ri(1, 3), true);
}

/* ---------------- parar de fumar ---------------- */
function pararDeFumar(modo) {
  if (!S.flags.tabagista) return UI.toast("Você não fumava — não há o que parar.");
  const key = "pararFumar" + S.ano;
  if (ago(key)) return UI.toast("Uma tentativa por ano: o corpo precisa de tempo entre uma e outra.");
  spend(key);
  const apoio = (S.rels || []).filter(r => r.vivo && ["mae", "pai", "par", "irma", "irmao", "amigo"].includes(r.kind));
  const suporte = apoio.length ? clamp(apoio.reduce((s, r) => s + r.rel, 0) / apoio.length / 100, 0, 1) : 0.3;
  let p = 0.35 + suporte * 0.2 + (hasTrait("obstinado") ? 0.08 : 0) + (S.stats.health - 50) / 300;
  let custo = 0, nome = "";
  if (modo === "adesivo") { custo = Math.round(350 * S.custos); p += 0.10; nome = "🩹 O adesivo de nicotina tirou o pior da abstinência — e você aguentou."; }
  else if (modo === "fria") { p += 0.05; nome = "💪 Você cortou de vez, no grito e no suador. A primeira semana foi uma guerra; a segunda, uma vitória."; }
  else if (modo === "app") {
    if (S.ano < 2010) return UI.toast("App de parar de fumar só existe a partir dos anos 2010.");
    p += 0.08; nome = "📱 O app contou dias, economias e gatilhos — e virou seu treinador de bolso.";
  }
  if (custo > 0 && !pay(custo)) return UI.toast("O adesivo custa " + money(custo) + ".");
  if (chance(clamp(p, 0.1, 0.92))) {
    S.flags.tabagista = false; S.flags.exTabagista = true;
    addStat("health", ri(4, 8)); addStat("happy", ri(5, 10)); addStat("looks", ri(0, 2));
    log(`${nome} <b>Você não fuma mais.</b> O cheiro voltou ao seu cabelo, o fôlego às suas costelas.`, "good");
  } else {
    addStat("happy", -ri(4, 9)); addStat("health", -ri(1, 3));
    log(`😤 A tentativa falhou dessa vez: o cigarro voltou "só um". A vergonha é grande — mas quem tenta, um dia consegue. Tente de novo o ano que vem.`, "bad");
  }
  UI.closeSheet(); UI.renderAll(); persist();
}

/* ---------------- ações de recuperação (com vício ativo ou histórico) ---------------- */
const RECUP_ACOES = [
  { k: "aa", i: "🪑", t: "Reunião do AA / grupo", s: "Cadeiras em círculo, café ruim e honestidade sem plateia", nota: "emAA",
    fn: () => { S.flags.emAA = true; addStat("happy", ri(3, 6)); log("🪑 Você foi e voltou. Ninguém te obrigou a falar — e foi exatamente por isso que funcionou.", "good"); } },
  { k: "padrinho", i: "📞", t: "Ligar para o padrinho/madrinha", s: "Alguém que já passou por isso e atende às 3 da manhã", nota: "padrinho",
    fn: () => {
      const v = garantirVicio();
      if (!v.padrinho) {
        const p = DATA.paises.find(x => x.k === S.pais) || DATA.paises[0];
        v.padrinho = pick((p.m || p.f)) + " " + pick(p.sob);
        log(`📞 Você conheceu <b>${esc(v.padrinho)}</b> no grupo: 14 anos limpo, risada fácil e a frase "eu também bebia por motivo diferente". Agora tem com quem ligar.`, "love");
      } else {
        log(`📞 ${esc(v.padrinho.split(" ")[0])} atendeu no primeiro toque. A conversa foi de 40 minutos e custou R$ 0 — e salvou a semana.`, "good");
      }
      addStat("happy", ri(3, 7));
    } },
  { k: "esporte", i: "🏃", t: "Trocar a dose por endorfina", s: "Correr, nadar, boxear — o corpo aprende outro pico", fn: () => { addStat("health", ri(3, 7)); addStat("happy", ri(3, 6)); log("🏃 Você suou a ansiedade fora. A fissura veio, olhou o cansaço e desistiu.", "good"); } },
  { k: "diario", i: "✍️", t: "Escrever no diário de recuperação", s: "O que sentiu, o que quase fez, o que te segurou", fn: () => { addStat("smarts", ri(2, 5)); addStat("happy", ri(2, 4)); log(`✍️ Você escreveu a página de hoje: "${pick(["quase liguei para o bar", "a fissura passou em 20 minutos", "hoje eu escolhi viver"])}". O papel aguenta tudo.`, "school"); } },
  { k: "plano", i: "📋", t: "Montar o plano de segurança", s: "Gatilhos mapeados, contatos na lista, rota de fuga", fn: () => {
      const v = garantirVicio();
      v.plano = true;
      if (!v.gatilhos.length) v.gatilhos = [pick(VICIO_GATILHOS), pick(VICIO_GATILHOS)];
      addStat("smarts", ri(2, 4));
      log(`📋 Plano pronto: gatilhos (${v.gatilhos.join(", ")}), dois contatos de emergência e a regra dos 15 minutos — a fissura promete, espera e menta.`, "good");
    } }
];
function fazerRecuperação(k) {
  const key = "recup" + k + S.ano;
  if (ago(key)) return UI.toast("Uma desse por ano — recuperação é rotina, não disparada.");
  spend(key);
  const a = RECUP_ACOES.find(x => x.k === k);
  if (!a) return;
  if (a.k === "plano" && garantirVicio().plano) return UI.toast("O plano de segurança já está montado — revise os gatilhos na seção abaixo.");
  if (a.k === "plano") { a.fn(); UI.closeSheet(); UI.renderAll(); persist(); return; }
  const p = clamp(0.6 + (S.stats.smarts - 50) / 250 + (garantirVicio().plano ? 0.12 : 0) + (hasTrait("obstinado") ? 0.08 : 0) - (S.stats.happy < 30 ? 0.12 : 0), 0.15, 0.95);
  if (chance(p)) {
    a.fn();
  } else {
    addStat("happy", -ri(3, 7));
    log(`🌧️ ${a.t.toLowerCase()} não rendeu hoje: a cabeça estava em outro lugar. Amanhã de novo — recuperação não é line, é escalada.`, "warn");
  }
  UI.closeSheet(); UI.renderAll(); persist();
}

/* ---------------- redução de danos ---------------- */
function fazerDanon(k) {
  const v = garantirVicio();
  if (v.danon.includes(k)) return UI.toast("Isso já faz parte da sua rotina de redução de danos.");
  const a = VICIO_DANON.find(x => x.k === k);
  if (!a) return;
  const key = "danon" + k + S.ano;
  if (ago(key)) return UI.toast("Uma desse por ano.");
  spend(key);
  let custo = 0;
  if (k === "naloxona") custo = Math.round(900 * S.custos);
  if (custo > 0 && !pay(custo)) return UI.toast("O kit custa " + money(custo) + ".");
  v.danon.push(k);
  addStat("smarts", ri(1, 3));
  log(`🚨 <b>Redução de danos:</b> ${a.t.toLowerCase()} — ${a.nota}`, "warn");
  UI.renderAll(); persist();
}

/* ---------------- mapear gatilhos ---------------- */
function mapearGatilhos() {
  const v = garantirVicio();
  if (ago("gatilhos" + S.ano)) return UI.toast("Você já mapeou os gatilhos deste ano.");
  spend("gatilhos" + S.ano);
  const novos = VICIO_GATILHOS.filter(g => !v.gatilhos.includes(g));
  if (novos.length) {
    const g = pick(novos);
    v.gatilhos.push(g);
    log(`🧭 Você reconheceu um gatilho novo: <b>${g}</b>. Nomear é metade do controle.`, "school");
  } else {
    log(`🧭 Seus gatilhos já estão mapeados: ${v.gatilhos.join(", ")}. O mapa muda devagar — e é para isso que serve.`, "warn");
  }
  addStat("smarts", ri(1, 3));
  UI.renderAll(); persist();
}

/* ---------------- eventos dinâmicos de vício ---------------- */
function evVicios() {
  garantirVicio();
  const f = S.flags;
  const ativo = vicioAtivo() || f.tabagista;
  /* nicotina começa jovem: o cigarro atrás da escola */
  if (!f.tabagista && !f.exTabagista && S.idade >= 13 && S.idade <= 19 && chance(0.12)) {
    return {
      id: "dyn_cigarro", icone: "🚬", titulo: "O cigarro atrás da escola",
      texto: () => `Um conhecido estende o maço: "<b>experimenta uma? é só curiosear</b>". A${pick([" vida parece mais adulta com isso", " fissura dos outros parece engraçada", " chance de pertencer ali vale o risco"])}.`,
      opts: [
        { t: "Aceitar o primeiro", i: "🚬", chance: () => clamp(0.5 + (hasTrait("rebelde") ? 0.15 : 0) + (S.stats.happy < 45 ? 0.1 : 0), 0.15, 0.9),
          drama: (ok) => ok ? "🚬 O primeiro cigarro foi tossice e riso. O segundo veio antes que você percebesse." : "🚬 Você aceitou, tossiu tanto que o maço voltou — e a fama de 'quem fuma e tosse' ficou.",
          fx: () => { f.tabagista = true; log("🚬 O cigarro entrou na sua vida sem cerimônia: primeiro tossice, depois o hábito. Nicotina cobra barato no começo e caro depois.", "bad"); return { stats: {} }; },
          fail: () => { addStat("smarts", 2); log("🚬 Você experimentou e detestou: tossice, tontura e gosto de fósforo. 'Não, obrigado' foi a melhor palavra do ano.", "good"); return { stats: {} }; } },
        { t: "Recusar com elegância", i: "😎", fx: () => { addStat("smarts", ri(1, 3)); log("😎 'Não, obrigado — eu já tenho o meu.' Você riu, o grupo respeitou e o maço fechou sem você.", "good"); return { stats: {} }; } },
        { t: "Contar para quem cuida de você", i: "🏠", fx: () => { addStat("happy", ri(2, 4)); log("🏠 Você contou em casa. Levou sermão de dez minutos — e o carinho de quem te quer por perto por mais cinquenta.", "love"); return { stats: {} }; } }
      ]
    };
  }
  /* em recuperação: o convite que testa a semana */
  if (!ativo && (f.limpo || f.jaTratouVicio || f.recaiVicio) && S.idade >= 18 && S.idade <= 55 && chance(0.14)) {
    const anos = garantirVicio().anosLimpo;
    return {
      id: "dyn_convite", icone: "🎉", titulo: "A festa que testa a recuperação",
      texto: () => `Convite para uma festa onde ${pick(["vai ter bebida escorrendo", "o cigarro é regra da casa", "todo mundo usa 'para socializar'"])}. ${anos > 0 ? `Você está há ${anos} ano(s) limpo(a) — e a euforia quer provar que isso não conta.` : "A recuperação está fresca, e a euforia quer provar que ela é frágil."}`,
      opts: [
        { t: "Ir — sóbrio e no seu ritmo", i: "🕶️", chance: () => clamp(0.55 + (garantirVicio().plano ? 0.15 : 0) + (garantirVicio().padrinho ? 0.08 : 0) + (S.stats.happy - 50) / 250, 0.2, 0.92),
          drama: (ok) => ok ? "🕶️ Você foi, brindou com refrigerante e voltou para casa inteiro. A festa não te engoliu — dessa vez ela é sua." : "🕶️ A festa foi boa demais: a euforia virou fissura e a fissura virou madrugada.",
          fx: () => { addStat("happy", ri(4, 8)); log("🕶️ Você atravessou a festa sóbrio: dança, risada e a prova de que a alegria não mora só na dose. A recuperação ganhou um capítulo.", "good"); return { stats: {} }; },
          fail: () => {
            if (chance(0.45)) {
              f.vicioDrogas = true; f.alcoolatra = false; f.limpo = false; f.recaiVicio = true; garantirVicio().anosLimpo = 0;
              addStat("happy", -ri(8, 14));
              log("🔥 A festa virou recaída. Não o fim do mundo — o começo de entender qual porta precisava de tranca. O tratamento continua.", "bad");
              return { stats: {} };
            }
            addStat("happy", -ri(3, 6));
            log("🔥 Você quase escorregou na festa — mas ligou para o padrinho no meio da madrugada e a fissura perdeu a audiência.", "warn");
            return { stats: {} };
          } },
        { t: "Ligar para o padrinho e ficar em casa", i: "🏠", fx: () => { addStat("happy", ri(2, 5)); log("🏠 Você ficou em casa e falou com quem entende. A noite foi silenciosa — e silenciosa, às vezes, é luxo.", "good"); return { stats: {} }; } },
        { t: "Ir e se permitir errar", i: "🎲", chance: 0.5,
          fx: () => { f.vicioDrogas = true; f.limpo = false; f.recaiVicio = true; garantirVicio().anosLimpo = 0; addStat("happy", -ri(6, 12)); log("🎲 Você foi e escorregou. A culpa veio pesada — mas recaída é dado, não sentença: o que você aprende hoje vale mais que o juramento de ontem.", "bad"); return { stats: {} }; },
          fail: () => { addStat("happy", ri(3, 6)); log("🎲 Você foi, bebeu um e parou no primeiro 'não'. Autocontrole é muscle — e você foi à academia.", "good"); return { stats: {} }; } }
      ]
    };
  }
  /* com vício ativo: a ligação das 3 da manhã */
  if (ativo && chance(0.16)) {
    const v = garantirVicio();
    return {
      id: "dyn_fissura", icone: "🌙", titulo: "A ligação das 3 da manhã",
      texto: () => `${v.padrinho ? esc(v.padrinho.split(" ")[0]) : "Um contato de recuperação"} ligou no meio da noite: "<b>eu sei que você está nessa. Quer que eu vá?</b>" A fissura é uma onda — e ondas podem ser surfadas ou afogadas.`,
      opts: [
        { t: "Aceitar a carona", i: "🚗", fx: () => { addStat("happy", ri(4, 8)); if (!v.padrinho) { const p = DATA.paises.find(x => x.k === S.pais) || DATA.paises[0]; v.padrinho = pick((p.m || p.f)) + " " + pick(p.sob); } log("🚗 Alguém chegou às 3h e ficou até a onda passar. Ninguém precisa sobreviver sozinho — essa é a regra que salva.", "love"); return { stats: {} }; } },
        { t: "Respirar e surfar a onda sozinho(a)", i: "🌊", chance: () => clamp(0.4 + (v.plano ? 0.2 : 0) + (S.stats.smarts - 50) / 300, 0.15, 0.85),
          drama: (ok) => ok ? "🌊 A onda quebrou e você continuou de pé. A fissura durou 20 minutos — e você provou para si mesmo que ela mente." : "🌊 A onda foi alta demais e você nadou contra a corrente.",
          fx: () => { addStat("happy", ri(3, 6)); addStat("smarts", ri(1, 3)); log("🌊 Você surfou a fissura sozinho: água gelada, respiração 4-7-8 e a noite inteira. Vitória silenciosa das 3h17.", "good"); return { stats: {} }; },
          fail: () => { if (chance(0.5)) f.vicioDrogas = true; else f.alcoolatra = true; f.limpo = false; f.recaiVicio = true; v.anosLimpo = 0; addStat("happy", -ri(6, 12)); log("🌙 A noite venceu: a fissura virou ato. Amanhã o mundo continua — e o tratamento continua junto.", "bad"); return { stats: {} }; } },
        { t: "Desligar e prometer que foi a última", i: "📴", fx: () => { addStat("happy", -ri(2, 5)); log("📴 Você desligou. A promessa soou pequena dentro do quarto escuro — e você sabe disso.", "warn"); return { stats: {} }; } }
      ]
    };
  }
  return null;
}

/* ---------------- o painel ---------------- */
PANELS.vicios = function () {
  garantirVicio();
  const v = S.vicio;
  const f = S.flags;
  const ativo = vicioAtivo() || f.tabagista;
  const historico = !!(f.limpo || f.jaTratouVicio || f.experimentouDroga || f.bebeSocial || f.tabagista || f.exTabagista || f.vicioJogo || f.recaiVicio);
  const itens = [];

  /* 📋 radiografia */
  itens.push({ sec: "📋 Radiografia" });
  for (const t of VICIO_TRACKS) {
    const lv = t.level();
    if (lv === 0 && !(t.k === "cigarro" && f.exTabagista)) continue;
    const nomes = t.levels[Math.min(lv, t.levels.length - 1)] || "";
    itens.push({ i: t.icone, t: t.nome, s: lv === 0 ? (f.exTabagista && t.k === "cigarro" ? "ex-fumante — a nicotina já não mora aqui" : nomes) : `${nomes} · nível ${lv}/3`, r: lv >= 3 ? "ativo" : "histórico", rk: lv >= 3 ? "no" : lv > 0 ? "" : "ok", disabled: true });
  }
  if (!itens.some(i => i && i.t && VICIO_TRACKS.some(t => t.nome === i.t))) itens.push({ hint: "Nenhum vício mapeado até agora — nem álcool, nem drogas, nem jogo, nem nicotina. O corpo agradece; a carteira também." });
  if (v.anosLimpo > 0 || f.limpo || f.jaTratouVicio) {
    itens.push({ i: "🕯️", t: "Contador de anos limpo", s: v.anosLimpo > 0 ? `Há ${v.anosLimpo} ano(s) sem vício ativo` : "A recuperação está em curso — o contador anda quando o vício fica fora da mesa", r: v.anosLimpo + " ano(s)", rk: v.anosLimpo > 0 ? "ok" : "", disabled: true });
    const ms = VICIO_MARCOS.filter(m => v.marcos.includes(m.n));
    if (ms.length) itens.push({ hint: `🏅 Marcos: ${ms.map(m => m.icone + " " + m.txt).join(" · ")}` });
  }

  /* 🧭 gatilhos e plano (vício ativo ou histórico) */
  if (ativo || historico) {
    itens.push({ sec: "🧭 Gatilhos e plano de segurança" });
    itens.push({ hint: v.gatilhos.length ? `Gatilhos mapeados: <b>${v.gatilhos.join(", ")}</b>. ${v.plano ? "Plano de segurança montado — ele pesa a seu favor em toda fissura." : "Monte o plano: gatilhos, contatos e a regra dos 15 minutos."}` : "Você ainda não mapeou seus gatilhos. Nomear o que dispara a fissura é metade do controle — a outra metade é ter para quem ligar." });
    itens.push({ i: "🧭", t: "Mapear um gatilho", s: "O que costuma abrir a porta: festa, solidão, estresse, tédio…", r: "1x/ano", disabled: !!ago("gatilhos" + S.ano), on: () => mapearGatilhos() });
    itens.push({ i: "📋", t: "Plano de segurança", s: "Contatos de emergência + regra dos 15 minutos", r: v.plano ? "montado" : "montar", rk: v.plano ? "ok" : "", disabled: v.plano || !!ago("recupplano" + S.ano), on: () => fazerRecuperação("plano") });
  }

  /* 🛠️ recuperação diária */
  if (ativo || historico) {
    itens.push({ sec: "🛠️ Manter-se de pé" });
    for (const a of RECUP_ACOES) {
      if (a.k === "plano") continue;
      itens.push({ i: a.i, t: a.t, s: a.s + (a.k === "padrinho" && v.padrinho ? ` · padrinho: ${v.padrinho.split(" ")[0]}` : ""), r: "1x/ano", disabled: !!ago("recup" + a.k + S.ano), on: () => fazerRecuperação(a.k) });
    }
    itens.push({ hint: "Essas ações não curam sozinhas — elas seguram a barra enquanto o tratamento faz o trabalho de fundo. Recaída ainda é risco real: vício tratado se cuida todo dia." });
  }

  /* 🚨 redução de danos (vício ativo em substâncias) */
  if (vicioAtivo() && !f.limpo) {
    itens.push({ sec: "🚨 Redução de danos" });
    itens.push({ hint: "Enquanto o tratamento não chega, o dano pode ser administrado. Cada prática abaixo reduz o prejuízo anual do vício — e algumas salvam vidas de verdade." });
    for (const d of VICIO_DANON) {
      const tem = v.danon.includes(d.k);
      itens.push({ i: d.i, t: d.t, s: d.s + (tem ? " — na rotina" : ""), r: tem ? "✓" : d.k === "naloxona" ? money(Math.round(900 * S.custos)) : "grátis", rk: tem ? "ok" : "", disabled: tem, on: () => fazerDanon(d.k) });
    }
    const fator = Math.max(0.5, 1 - v.danon.length * 0.08);
    itens.push({ hint: `Com ${v.danon.length} prática(s) de redução de danos, o dano anual do vício cai para ~${Math.round(fator * 100)}% do original. Menos dano não é aprovação — é sobrevivência até o tratamento.` });
  }

  /* 🔄 tratamento */
  if (vicioAtivo()) {
    itens.push({ sec: "🔄 Tratamento" });
    itens.push({ hint: "A recuperação tem chance real de sucesso — e ela depende do seu apoio familiar, da sua determinação e do seu estado emocional agora. Recaída faz parte do caminho; o caminho continua." });
    const pAA = chanceTratarVicio("aa"), pClin = chanceTratarVicio("clinica"), pAmb = chanceTratarVicio("ambulatorio");
    const bloqueado = !!ago("tratVicio" + S.ano);
    itens.push({ i: "🪑", t: "Grupos do AA (gratuito)", s: "Reuniões semanais, gente comum e o passo de cada dia", r: pct(pAA * 100) + " de sucesso", disabled: bloqueado, on: () => UI.confirm("Entrar nos grupos do AA?", `Chance de sucesso agora: ${pct(pAA * 100)}. Grátis — e ninguém é obrigado a falar na primeira reunião.`, () => tratamentoVicio("aa")) });
    itens.push({ i: "🏥", t: "Internação em clínica (90 dias)", s: "Desintoxicação completa com acompanhamento médico", r: `~${money(Math.round(12000 * S.custos))} · ${pct(pClin * 100)}`, rk: "no", disabled: bloqueado, on: () => UI.confirm("Internar por 90 dias?", `Custo ~${money(Math.round(12000 * S.custos))}. Chance de sucesso: ${pct(pClin * 100)}.`, () => tratamentoVicio("clinica")) });
    itens.push({ i: "🗓️", t: "Tratamento ambulatorial", s: "Semanas de terapia e grupo, no seu ritmo", r: `~${money(Math.round(1500 * S.custos) * 6)} · ${pct(pAmb * 100)}`, disabled: bloqueado, on: () => UI.confirm("Começar tratamento ambulatorial?", `Seis meses de sessões (~${money(Math.round(1500 * S.custos) * 6)}). Chance de sucesso: ${pct(pAmb * 100)}.`, () => tratamentoVicio("ambulatorio")) });
  }

  /* 🚬 nicotina */
  if (f.tabagista) {
    itens.push({ sec: "🚬 Parar de fumar" });
    itens.push({ hint: "A nicotina cobra barato no começo e caro depois: cada ano fumando tira saúde todo ano. Parar é possível — e há mais de um caminho até lá." });
    const bloqueado = !!ago("pararFumar" + S.ano);
    itens.push({ i: "🩹", t: "Adesivo de nicotina", s: "A abstinência amena enquanto o corpo se ajusta", r: `${money(Math.round(350 * S.custos))} · 1x/ano`, disabled: bloqueado, on: () => UI.confirm("Usar o adesivo?", "Ele tira o pior da abstinência. Chance melhor com apoio em casa.", () => pararDeFumar("adesivo")) });
    itens.push({ i: "💪", t: "Cortar de vez", s: "No grito, no suador e sem substituto", r: "1x/ano", rk: "no", disabled: bloqueado, on: () => UI.confirm("Parar cold turkey?", "A primeira semana é uma guerra. Quem tem teimosia e saúde a ajuda a vencer.", () => pararDeFumar("fria")) });
    if (S.ano >= 2010) itens.push({ i: "📱", t: "App de parar de fumar", s: "Dias, economias e gatilhos no bolso", r: "grátis · 1x/ano", disabled: bloqueado, on: () => UI.confirm("Começar com o app?", "Ele conta dias e mostra o dinheiro salvo — e vira treinador de bolso.", () => pararDeFumar("app")) });
  } else if (f.exTabagista) {
    itens.push({ sec: "🚬 Nicotina" });
    itens.push({ i: "🚭", t: "Ex-fumante", s: "Você parou — e o corpo voltou a cobrar juros a seu favor", r: "✓", rk: "ok", disabled: true });
  }

  /* 🧒 prevenção */
  if (!ativo && !historico && S.idade >= 12) {
    itens.push({ sec: "🧒 Prevenção" });
    itens.push({ hint: "Nenhum vício até agora. As primeiras vezes são as mais silenciosas: uma oferta numa festa, um copo a mais por semanas, um cigarro atrás da escola. É assim que a dependência começa — sem fazer barulho." });
    itens.push({ i: "📚", t: "Estudar o custo real", s: "O que o corpo, o bolso e a cabeça perdem — sem moralismo", r: "1x/ano", disabled: !!ago("prevEstudo" + S.ano), on: () => { spend("prevEstudo" + S.ano); addStat("smarts", ri(2, 5)); log(`📚 Você estudou o custo real: ${pick(["fígado, bolso e relação", "tempo, dinheiro e sono", "fôlego, dentes e orgulho"])}. Informação vaccina — e você está vacinado.`, "school"); UI.renderAll(); persist(); } });
    itens.push({ i: "🏃", t: "Ter uma saída saudável para a ansiedade", s: "Esporte, arte ou grupo — o pico sem dose", r: "1x/ano", disabled: !!ago("prevSport" + S.ano), on: () => { spend("prevSport" + S.ano); addStat("health", ri(2, 5)); addStat("happy", ri(2, 5)); log("🏃 Você encontrou uma saída para a tensão que não envolve garrafa nem maço. O corpo aprende picos sem preço.", "good"); UI.renderAll(); persist(); } });
  }

  /* 📜 honestidade sobre recaída */
  itens.push({ sec: "📜 Sobre recaída" });
  itens.push({ hint: f.recaiVicio ? "Você já recaiu — e continua aqui. Recaída não apaga a recuperação; ela mostra onde a porta precisava de tranca. O tratamento recomeça quando você quiser." : "Recaída é parte do caminho para a maioria das pessoas. Ela não é fracasso: é sinal de que o plano precisa de ajustes — gatilho novo, apoio novo, rota nova." });

  const resumo = ativo ? "vício ativo na mesa" : v.anosLimpo > 0 ? `${v.anosLimpo} ano(s) limpo(s)` : historico ? "em recuperação" : "livre até agora";
  return { titulo: "🚫 Vícios & Recuperação", sub: `${resumo} · ${S.paisNome} ${S.ano}`, itens };
};