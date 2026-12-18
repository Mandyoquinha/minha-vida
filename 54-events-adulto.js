/* ============================================================
   14. Eventos — vida adulta (26-60)
   ============================================================ */
EV({ id: "demissao-coletiva", min: 26, max: 58, w: 6, icone: "📉", titulo: "Reestruturação",
  cond: (s) => !!s.job,
  texto: "A empresa cortou 22% do quadro. Seu gestor pede dez minutos.",
  opts: [
    { t: "Negociar saída com pacote maior", i: "🤝", chance: 0.5, attr: "smarts", dc: 60, drama: (ok) => ok ? "🤝 Você saiu com multa dobrada e carta de referência." : "🚪 Você insistiu e saiu com o mínimo legal.", fx: () => ({ money: ri(20000, 90000), ...S_(4) }), fail: () => ({ money: ri(4000, 12000), ...S_(-10) }) },
    { t: "Batalhar para ficar", i: "🥊", chance: 0.45, attr: "health", dc: 50, drama: (ok) => ok ? "🥊 Você ficou — com salário menor e olhar desconfiado." : "📦 Você carregou a caixa de papelão na sexta à tarde.", fx: () => ({ ...S_(-6, 0, 0, 0), jobSalDrop: 0.85 }), fail: () => ({ ...S_(-18), fx: { perf: -20 } }) },
    { t: "Denunciar a empresa publicamente", i: "📣", fx: () => { S.fame = clamp(S.fame + ri(4, 16), 0, 100); log("📣 Seu vídeo sobre o corte deu no jornal local.", "fame"); return { ...S_(6), karma: 6, flags: { sindicalista: true } }; } }
  ] });

EV({ id: "chefe-corrupto", min: 27, max: 55, w: 4, icone: "🤫", titulo: "O chefe te chama para fechar os olhos",
  cond: (s) => !!s.job,
  texto: "\"Assina essa nota que ninguém audita.\" Há dinheiro na mesa e um contrato em jogo.",
  opts: [
    { t: "Assinar", i: "✍️", chance: 0.62, drama: (ok) => ok ? "✍️ Ninguém auditou nada. Sua conta agradece." : "🚨 A auditoria veio seis meses depois e a assinatura era sua.", fx: () => ({ money: ri(15000, 80000), ...S_(2), karma: -18, flags: { desvio: true } }), fail: () => ({ ...S_(-20), money: -ri(5000, 30000), karma: -18, flags: { condenadoCorporativo: true }, job: true }) },
    { t: "Recusar na cara dele", i: "🚫", fx: () => { log("🚫 Você disse não. Sua vida ficou mais difícil e mais leve.", "good"); return { ...S_(4, 0, 2), karma: 16, flags: { integridade: true } }; } },
    { t: "Denunciar ao conselho", i: "📮", chance: 0.5, attr: "smarts", dc: 58, drama: (ok) => ok ? "📮 O conselho protegeu você. Ele caiu." : "🕳️ O vazio foi sendo preenchido por gente que não gosta de você.", fx: () => ({ ...S_(10, 0, 3), karma: 22, fame: 5 }), fail: () => ({ ...S_(-14), job: true }) }
  ] });

EV({ id: "crise-30", min: 29, max: 34, w: 6, icone: "🌀", titulo: "Acordar e não reconhecer a própria vida",
  texto: "Você tem emprego, boleto e uma sensação estranha de que tudo veio por inércia.",
  opts: [
    { t: "Mudar de área completamente", i: "🔀", fx: () => { log("🔀 Você recomeçou do zero numa área que gosta. O bolso doeu, a cabeça aliviou.", "good"); return { ...S_(16, 0, 6), money: -ri(5000, 40000), flags: { virada: true } }; } },
    { t: "Viajar um mês sozinho", i: "🧳", fx: () => { pay(18000); log("🧳 Você voltou moreno, com uma história nova e o mesmo emprego.", "love"); return S_(20, 4, 3); } },
    { t: "Aumentar o ritmo e calar a boca", i: "⏱️", fx: () => { log("⏱️ Você dobrou a carga. Promoção veio; sono não.", "warn"); return { ...S_(-8, -8, 0, -2), perf: 20 }; } }
  ] });

EV({ id: "filho-problema", min: 34, max: 55, w: 5, icone: "🚨", titulo: "Ligação da escola",
  cond: (s) => s.rels.some(r => r.vivo && r.kind === "filho" && r.idade >= 12),
  texto: "Seu filho brigou, quebrou coisa e pode ser expulso.",
  opts: [
    { t: "Defender sem condições", i: "🛡️", fx: () => { const f = S.rels.find(r => r.vivo && r.kind === "filho" && r.idade >= 12); if (f) f.rel = clamp(f.rel + 20, 0, 100); log("🛡️ Você bancou. Ele nunca mais te escondeu nada — mas também não melhorou.", "warn"); return S_(-4); } },
    { t: "Impor consequência dura", i: "⚖️", fx: () => { const f = S.rels.find(r => r.vivo && r.kind === "filho" && r.idade >= 12); if (f) f.rel = clamp(f.rel - 14, 0, 100); flag("firme", true); log("⚖️ Você tirou celular, impôs rotina. Ele odiou. Anos depois, agradeceu.", "school"); return S_(-6, 0, 4); } },
    { t: "Pagar terapia em casal e família", i: "🛋️", fx: () => { pay(14000); S.rels.forEach(r => { if (["filho", "par"].includes(r.kind) && r.vivo) r.rel = clamp(r.rel + 12, 0, 100); }); log("🛋️ A casa ficou mais organizada por dentro.", "love"); return S_(10); } }
  ] });

EV({ id: "traicao-amigo", min: 26, max: 60, w: 4, icone: "🔪", titulo: "Descobriu quem falou",
  texto: "Um amigo de longa data contou seu segredo para a pessoa errada. De propósito.",
  cond: (s) => s.rels.some(r => r.vivo && r.kind === "amigo" && r.rel > 60),
  opts: [
    { t: "Confrontar e encerrar a amizade", i: "🚪", fx: () => { const a = S.rels.filter(r => r.vivo && r.kind === "amigo").sort((x, y) => y.rel - x.rel)[0]; if (a) { a.rel = 4; a.kind = "ex"; } log("🚪 Você cortou. Doeu como um luto sem enterro.", "bad"); return S_(-12); } },
    { t: "Perdoar e observar", i: "🕊️", fx: () => { S.karma = clamp(S.karma + 12, 0, 100); log("🕊️ Você deu uma segunda chance. Ela durou até a próxima traição.", "good"); return { ...S_(-4, 0, 4), flags: { perdoou: true } }; } },
    { t: "Dar o troco na mesma moeda", i: "🎭", fx: () => { log("🎭 Você vazou um segredo dele. Ficou quites e ficou feio.", "bad"); return { ...S_(4), karma: -14 }; } }
  ] });

EV({ id: "affair", min: 32, max: 58, w: 4, icone: "💋", titulo: "Uma mensagem antiga volta",
  cond: (s) => s.rels.some(r => r.vivo && r.kind === "par" && r.meta.casado),
  texto: "Um ex apaixonado reapareceu com 'só para tomar um café'.",
  opts: [
    { t: "Encontrar", i: "☕", chance: 0.5, drama: (ok) => ok ? "☕ Foi só café. Você ficou semanas com um gosto ruim na boca." : "📵 Você foi fotografado. O casamento não sobreviveu à semana.", fx: () => S_(3, 0, 0, 0), fail: () => { const par = S.rels.find(r => r.kind === "par"); if (par && par.meta.casado) divorce(par); return S_(-18); } },
    { t: "Bloquear e contar para seu cônjuge", i: "💬", fx: () => { const par = S.rels.find(r => r.kind === "par"); if (par) par.rel = clamp(par.rel + 16, 0, 100); log("💬 Você entregou a conversa antes que ela te entregasse.", "love"); return { ...S_(6), karma: 8 }; } }
  ] });

EV({ id: "compra-imovel-grande", min: 32, max: 55, w: 4, icone: "🏡", titulo: "A casa com quintal",
  cond: (s) => s.money > 200000,
  texto: "Uma casa antiga, com árvore na frente e orçamento estourado.",
  opts: [
    { t: "Comprar", i: "🔑", fx: () => { const v = ri(450000, 1500000); if (S.money < v * 0.3) return { text: "Sem entrada suficiente.", k: "bad" }; pay(Math.round(v * 0.3)); S.bens.push({ nome: "Casa com quintal", value: v, icone: "🏡", appreciation: 0.042, aluguel: 0, manut: 2200, debt: v * 0.7, anosRestantes: 20 }); log(`🏡 Você comprou a casa por <b>${money(v)}</b>. A árvore já estava lá e agora é sua responsabilidade.`, "money"); return S_(22, 0, 2); } },
    { t: "Reformar o que já tem", i: "🔨", fx: () => { pay(60000); log("🔨 Você trocou telhado e cozinha. A casa parece outra.", "good"); return S_(9); } }
  ] });

EV({ id: "abertura-empresa", min: 27, max: 50, w: 5, icone: "🧾", titulo: "Sócio propõe sociedade",
  cond: (s) => s.money > 60000,
  texto: "Ele tem a operação, você tem o capital. Os números no papel são lindos.",
  opts: [
    { t: "Entrar com tudo", i: "🚀", chance: 0.45, attr: "smarts", dc: 58, drama: (ok) => ok ? "🚀 Em três anos vocês abriram a segunda unidade." : "📉 A operação nunca fechou no azul. Você perdeu o aporte e o amigo.", fx: () => { const v = ri(300000, 2000000); S.bens.push({ nome: "Sociedade", value: v, icone: "🏪", appreciation: 0.07, manut: 4000, empresa: true }); return { ...S_(18), money: -120000, flags: { socio: true } }; },
      fail: () => ({ ...S_(-20, -4), money: -Math.min(S.money, 180000), karma: -4, flags: { sociedadeRuim: true } }) },
    { t: "Entrar com pouco", i: "🐜", fx: () => { const g = ri(20000, 120000); S.acoes += g; log("🐜 Você entrou como cotista minoritário. Rende pouco, doi menos.", "money"); return S_(3, 0, 3); } },
    { t: "Recusar", i: "🙅", fx: () => { log("🙅 Você disse não. Dois anos depois ele te convida para ver o quanto cresceu.", "warn"); return S_(-2, 0, 3); } }
  ] });

EV({ id: "burnout", min: 28, max: 58, w: 5, icone: "🔥", cond: (s) => !!s.job && (s.job.hrs || 44) >= 52,
  titulo: "Você travou no estacionamento",
  texto: "Sentou no carro e não conseguiu ligar o motor. Ficou ali 40 minutos.",
  opts: [
    { t: "Pedir licença de três meses", i: "🌾", fx: () => { pay(-8000); if (S.job) S.job.perf = clamp(S.job.perf - 20, 0, 100); log("🌾 Você parou. Voltou inteiro.", "good"); return { ...S_(20, 14) }; } },
    { t: "Reduzir a jornada", i: "⏱️", fx: () => { if (S.job) { S.job.hrs = 40; S.job.salario = Math.round(S.job.salario * 0.85); } log("⏱️ Você cortou horas e salário. Ninguém elogiou, você agradeceu.", "warn"); return { ...S_(10, 8) }; } },
    { t: "Ignorar e continuar", i: "🥊", chance: 0.35, drama: (ok) => ok ? "🥊 Você aguentou o tranco e foi promovido." : "💔 Você apagou de vez e foi embora da empresa sem avisar.", fx: () => ({ ...S_(-6, -10), perf: 20 }), fail: () => ({ ...S_(-24, -20), job: true }) }
  ] });

EV({ id: "hobby-caridoso", min: 30, max: 75, w: 4, icone: "🎗️", titulo: "Um projeto social pede seu nome",
  texto: "Uma escolinha de bairro quer sua foto na faixa de arrecadação.",
  opts: [
    { t: "Financiar um ano inteiro", i: "💰", fx: () => { pay(Math.min(Math.max(S.money * 0.08, 4000), 120000)); S.karma = clamp(S.karma + 22, 0, 100); flag("filantropo", true); log("🎗️ Vinte crianças entraram em campo com o seu nome no uniforme.", "good"); return S_(14, 0, 2); } },
    { t: "Só aparecer e ajudar na organização", i: "🙌", fx: () => { S.karma = clamp(S.karma + 10, 0, 100); log("🙌 Você passou o sábado carregando caixas.", "good"); return S_(8); } },
    { t: "Recusar — é marketing", i: "🤷", fx: () => { log("🤷 Você passou a foto adiante.", "warn"); return { ...S_(-2), karma: -6 }; } }
  ] });

EV({ id: "aposta-alta", min: 25, max: 65, w: 3, icone: "🎲", titulo: "Um convite para jogar alto",
  cond: (s) => s.money > 50000,
  texto: "Amigos de um círculo que você não frequenta. A mesa é grande e os copos cheios.",
  opts: [
    { t: "Sentar e jogar", i: "♠️", chance: 0.4, attr: "smarts", dc: 62, drama: (ok) => ok ? "♠️ Você saiu com uma pasta de dinheiro e nenhuma intenção de voltar." : "♠️ Você perdeu mais do que podia e pediu emprestado na mesa.", fx: () => ({ money: ri(60000, 400000), ...S_(12) }), fail: () => ({ money: -ri(60000, 500000), ...S_(-20), flags: { dividaJogo: true } }) },
    { t: "Assistir e ir embora cedo", i: "🚶", fx: () => S_(1, 0, 3) }
  ] });

EV({ id: "fama-bomba", min: 24, max: 60, w: 3, icone: "📰", cond: (s) => s.fame > 40, titulo: "Um paparazzo te pegou num dia ruim",
  texto: "A foto correu com uma legenda que você não escreveu.",
  opts: [
    { t: "Processar o veículo", i: "⚖️", chance: 0.55, attr: "smarts", dc: 55, drama: (ok) => ok ? "⚖️ A indenização veio e o veículo tirou a foto do ar." : "📉 O processo rendeu mais duas semanas de manchete.", fx: () => ({ money: ri(40000, 300000), ...S_(10), fame: 4 }), fail: () => ({ ...S_(-14), fame: -12 }) },
    { t: "Rir da própria cara em público", i: "😂", fx: () => { log("😂 Você transformou a foto em merchandise. Virou piada sua, não dos outros.", "good"); return { ...S_(10), fame: ri(6, 18) }; } },
    { t: "Sumir por seis meses", i: "🕶️", fx: () => { log("🕶️ Você desapareceu. Ninguém sentiu falta por três meses, depois sentiram.", "warn"); return { ...S_(-6, 6, 0, 2), fame: -10 }; } }
  ] });

EV({ id: "escolha-eticidade", min: 30, max: 62, w: 4, icone: "💼", titulo: "Um cliente poderoso pede um jeitinho",
  cond: (s) => !!s.job,
  texto: "Basta uma assinatura fora do prazo e o contrato sai. Ninguém nunca saberia.",
  opts: [
    { t: "Fazer o jeitinho", i: "🤫", chance: 0.72, drama: (ok) => ok ? "🤫 Deu certo. O cliente virou seu fã e te indicou para outros." : "🚨 Uma auditoria interna cruzou as datas. Seu nome estava lá.", fx: () => ({ money: ri(8000, 60000), ...S_(4), karma: -12, flags: { jeitinho: true } }), fail: () => ({ ...S_(-16), job: true, karma: -12 }) },
    { t: "Negar por escrito", i: "📄", fx: () => { log("📄 Você respondeu por e-mail, com cópia para o jurídico. Corajoso e frio.", "good"); return { ...S_(-3, 0, 4), karma: 16, flags: { integridade: true } }; } }
  ] });

EV({ id: "filho-vasectomia", min: 30, max: 48, w: 3, icone: "🧬", titulo: "Chega de fraldas?",
  cond: (s) => s.rels.some(r => r.vivo && r.kind === "par" && r.meta.casado),
  texto: "Conversa franca sobre quantos filhos ainda cabem na vida de vocês.",
  opts: [
    { t: "Decidir por mais um", i: "🍼", fx: () => { const par = S.rels.find(r => r.vivo && r.kind === "par"); const p = DATA.paises.find(x => x.k === S.pais); const f = mk("filho", chance(0.5) ? "Filha" : "Filho", pick(p.f) + " " + S.nome.split(" ")[1], 0, 76, chance(0.5) ? "mulher" : "homem"); S.rels.push(f); if (par) par.rel = clamp(par.rel + 8, 0, 100); log(`🍼 <b>${esc(f.nome.split(" ")[0])}</b> chegou. A casa virou um canteiro de obras barulhento.`, "love"); return { ...S_(14, -6) }; } },
    { t: "Fechar a fábrica", i: "🔒", fx: () => { flag("semMaisFilhos", true); log("🔒 Vocês decidiram que chega. A conversa ficou mais leve.", "love"); return S_(6); } }
  ] });

EV({ id: "cuidar-pais", min: 38, max: 62, w: 5, icone: "🏚️", cond: (s) => s.rels.some(r => r.vivo && ["mae", "pai"].includes(r.kind) && r.idade > 70),
  titulo: "Seu pai não cuida mais da casa sozinho",
  texto: "Ele esqueceu o gás ligado duas vezes. Morar com você é a única alternativa.",
  opts: [
    { t: "Trazer para dentro de casa", i: "🏠", fx: () => { const p = S.rels.find(r => r.vivo && ["mae", "pai"].includes(r.kind)); if (p) { p.rel = clamp(p.rel + 26, 0, 100); p.meta.morandoCom = true; } log("🏠 O quarto de hóspedes virou o dele. A casa ficou mais cheia e mais barulhenta.", "love"); return { ...S_(6, -4), karma: 20 }; } },
    { t: "Pagar uma casa de repouso boa", i: "🌅", fx: () => { pay(90000); const p = S.rels.find(r => r.vivo && ["mae", "pai"].includes(r.kind)); if (p) p.rel = clamp(p.rel - 12, 0, 100); log("🌅 É seguro, caro e ele se sente abandonado.", "warn"); return { ...S_(-8), karma: 4 }; } },
    { t: "Deixar com um irmão", i: "🚪", fx: () => { const ir = S.rels.find(r => r.vivo && ["irma", "irmao"].includes(r.kind)); if (ir) ir.rel = clamp(ir.rel - 24, 0, 100); log("🚪 Você resolveu por telefone. Seu irmão nunca mais falou igual.", "bad"); return { ...S_(-10), karma: -16 }; } }
  ] });

/* ============================================================
   15. Eventos — maturidade e velhice (55+)
   ============================================================ */
EV({ id: "aposentar-convite", min: 58, max: 72, w: 6, icone: "🏖️", cond: (s) => !!s.job, titulo: "RH pergunta sobre seus planos",
  texto: "Há um programa de aposentadoria antecipada. Também há a opção de continuar até o limite.",
  opts: [
    { t: "Aceitar e parar agora", i: "🌇", fx: () => { aposentar(); return S_(18, 4); } },
    { t: "Trabalhar até onde aguentar", i: "⚙️", fx: () => { log("⚙️ Você ficou. O salário sobe, o corpo cobra.", "warn"); return { ...S_(2, -8), perf: 12 }; } },
    { t: "Negociar meia jornada", i: "⚖️", fx: () => { if (S.job) { S.job.hrs = 25; S.job.salario = Math.round(S.job.salario * 0.62); } log("⚖️ Você virou consultor part-time. Melhor decisão da década.", "good"); return S_(14, 6); } }
  ] });

EV({ id: "neto-visita", min: 56, max: 92, w: 5, icone: "🧒", cond: (s) => s.rels.some(r => r.vivo && (r.kind === "neto" || r.kind === "filho")),
  titulo: "Uma criança quer saber de você",
  texto: "Ele senta no chão da sua sala e pergunta como era o mundo quando você tinha a idade dele.",
  opts: [
    { t: "Contar tudo, sem enfeitar", i: "🗣️", fx: () => { S.rels.forEach(r => { if (["neto", "filho"].includes(r.kind) && r.vivo) r.rel = clamp(r.rel + 18, 0, 100); }); flag("contadorHistorias", true); log("🗣️ Ele gravou no celular. Você não sabia que isso viraria algo.", "love"); return S_(16, 0, 3); } },
    { t: "Ensinar um ofício", i: "🔧", fx: () => { log("🔧 Você ensinou a lixar, a plantar, a pescar. Ele errou igualzinho a você.", "good"); return S_(12, 3, 2); } },
    { t: "Dar dinheiro e ir dormir", i: "💸", fx: () => { addMoney(-2000); log("💸 Era mais fácil comprar o silêncio.", "warn"); return S_(-3); } }
  ] });

EV({ id: "solidao-velhice", min: 62, max: 96, w: 6, icone: "📵", cond: (s) => !s.rels.some(r => r.vivo && ["par", "filho"].includes(r.kind)) || s.rels.filter(r => r.vivo && r.rel > 40).length < 2,
  titulo: "Uma semana sem telefone tocar",
  texto: "Você percebe que não falou com ninguém desde domingo.",
  opts: [
    { t: "Procurar alguém de propósito", i: "📞", fx: () => { const a = novoAmigo(); a.rel = 55; S.rels.push(a); log(`📞 Você fez um amigo novo aos ${S.idade}. Ninguém acredita quando conta.`, "love"); return S_(16, 0, 2); } },
    { t: "Entrar para um grupo do bairro", i: "🫂", fx: () => { log("🫂 Você agora tem terça-feira com hora marcada.", "good"); return { ...S_(12, 4), flags: { comunidade: true } }; } },
    { t: "Acostumar-se ao silêncio", i: "🕯️", fx: () => { log("🕯️ Você aprendeu a conversar sozinho. Não foi uma vitória.", "bad"); return { ...S_(-10, 0, 4), flags: { isolamento: true } }; } }
  ] });

EV({ id: "testamento", min: 65, max: 100, w: 6, once: true, icone: "📜", cond: (s) => netWorth() > 60000, titulo: "Hora de escrever o testamento",
  texto: "Advogado, papel, e a lista de nomes que vão receber alguma coisa.",
  opts: [
    { t: "Deixar tudo para os filhos", i: "👨‍👩‍👧", fx: () => { S.rels.filter(r => r.kind === "filho" && r.vivo).forEach(r => r.meta.heranca = Math.round(netWorth() / Math.max(1, S.rels.filter(x => x.kind === "filho" && x.vivo).length))); flag("testamentoSimples", true); log("📜 Você deixou tudo para quem carregou seu sobrenome.", "love"); return S_(10); } },
    { t: "Metade, e a outra para uma causa", i: "⚖️", fx: () => { flag("testamentoDoacao", true); S.karma = clamp(S.karma + 24, 0, 100); log(`📜 Você criou uma fundação com ${money(Math.round(netWorth() * 0.5))} do seu bolso.`, "good"); return S_(14); } },
    { t: "Não fazer nada ainda", i: "🙅", fx: () => { log("🙅 Você guardou o papel em branco na gaveta.", "warn"); return { ...S_(-2), flags: { semTestamento: true } }; } }
  ] });

EV({ id: "reconciliacao", min: 45, max: 90, w: 4, icone: "💌", cond: (s) => s.rels.some(r => r.vivo && (r.kind === "ex" || (r.kind === "irmao" || r.kind === "irma") && r.rel < 25)),
  titulo: "Uma pessoa do passado te procurou",
  texto: "A mensagem começa com \"sei que faz tempo\".",
  opts: [
    { t: "Encontrar para conversar", i: "☕", fx: () => { const r = S.rels.find(x => x.vivo && (x.kind === "ex" || x.rel < 25) && x.kind !== "par"); if (r) { r.rel = clamp(r.rel + 34, 0, 100); if (r.kind === "ex" && chance(0.22)) { r.kind = "par"; r.meta.juntosAos = S.idade; log("☕ Vocês se reencontraram de verdade. Dessa vez deu certo.", "love"); return S_(24); } } log("☕ Choraram, riram e combinaram de se ver mais. Vocês se viram.", "love"); return S_(14); } },
    { t: "Deixar o passado quieto", i: "🚪", fx: () => { log("🚪 Você leu e não respondeu. Ainda assim ficou pensando a noite toda.", "warn"); return S_(-4, 0, 3); } }
  ] });

EV({ id: "queda-idoso", min: 68, max: 105, w: 7, icone: "🩼", cond: (s) => s.idade >= 68, titulo: "O piso molhado do banheiro",
  texto: "Você escorregou e bateu o quadril no azulejo. Ninguém em casa.",
  opts: [
    { t: "Levantar sozinho e fingir que nada houve", i: "🧍", chance: 0.4, attr: "health", dc: 45, drama: (ok) => ok ? "🧍 Você levantou. No dia seguinte, mancava." : "🚑 Vizinhos ouviram o tombo e chamaram socorro.", fx: () => S_(-4, -10), fail: () => S_(-14, -28) },
    { t: "Aceitar ajuda em casa", i: "🤲", fx: () => { pay(24000); log("🤲 Você contratou alguém para as manhãs. Orguldo dói menos que osso.", "good"); return { ...S_(-4, 6) }; } },
    { t: "Se mudar para perto da família", i: "🏘️", fx: () => { S.rels.forEach(r => { if (["filho", "neto", "irma", "irmao"].includes(r.kind) && r.vivo) r.rel = clamp(r.rel + 14, 0, 100); }); log("🏘️ Você se aproximou. A casa ficou menor e mais cheia.", "love"); return S_(10, 4); } }
  ] });

EV({ id: "ultima-viagem", min: 72, max: 100, w: 5, icone: "🧳", cond: (s) => s.money > 40000, titulo: "Adiar a viagem para quando for tarde?",
  texto: "Você tem o dinheiro e tem a idade. Falta combinar com o corpo.",
  opts: [
    { t: "Ir agora, sem plano B", i: "✈️", fx: () => { pay(Math.min(S.money * 0.2, 90000)); S.viagens = (S.viagens || 0) + 1; log("✈️ Você conheceu o lugar da sua infância em foto. Voltou com a alma cheia.", "love"); return S_(26, -6, 4); } },
    { t: "Guardar para os netos", i: "🎁", fx: () => { const v = Math.min(S.money * 0.15, 120000); S.rels.filter(r => (r.kind === "neto" || r.kind === "filho") && r.vivo).forEach(r => { r.meta.heranca = (r.meta.heranca || 0) + Math.round(v / 3); r.rel = clamp(r.rel + 16, 0, 100); }); log(`🎁 Você adiantou ${money(v)} para quem vem depois.`, "good"); return { ...S_(12), karma: 14 }; } }
  ] });

EV({ id: "longevidade", min: 88, max: 120, w: 8, icone: "🕯️", cond: (s) => s.idade >= 88, titulo: "Você é a pessoa mais velha da cidade",
  texto: "A prefeitura mandou uma placa. O jornal fez matéria sobre sua rotina.",
  opts: [
    { t: "Revelar o segredo em entrevista", i: "🎤", fx: () => { S.fame = clamp(S.fame + 25, 0, 100); log("🎤 A entrevista correu o país. Você virou referência de longevidade.", "fame"); return S_(14); } },
    { t: "Recusar e continuar sua caminhada", i: "🚶", fx: () => { log("🚶 Você agradeceu e seguiu a rotina das 6h.", "good"); return S_(8, 6); } }
  ] });
