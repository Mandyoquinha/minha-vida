/* ============================================================
   16. Eventos de consequência — o passado volta
   ============================================================ */
EV({ id: "valentim-volta", min: 24, max: 55, w: 12, once: true, cond: (s) => s.flags.apanhou || s.flags.rancor,
  icone: "🧱", titulo: "Você encontra o valentim da escola num semáforo",
  texto: "Ele está mais gordo, dirigindo um carro popular, com duas crianças atrás.",
  opts: [
    { t: "Buzinar e seguir em frente", i: "📣", fx: () => { log("📣 Você seguiu. Nenhuma palavra foi dita e nada mudou.", "warn"); return S_(4); } },
    { t: "Parar e conversar", i: "☕", fx: () => { log("☕ Ele pediu desculpas antes de você cobrar. Você aceitou antes de estar pronto.", "love"); return { ...S_(16, 0, 4), karma: 12, flags: { perdoou: true } }; } },
    { t: "Dizer tudo o que guardou por 20 anos", i: "🌊", fx: () => { log("🌊 Você falou sem tremer. Ele não olhou nos seus olhos. Você dormiu melhor naquela noite.", "bad"); return { ...S_(-4), karma: -4 }; } }
  ] });

EV({ id: "dedoduro-volta", min: 22, max: 50, w: 10, once: true, cond: (s) => s.flags.dedoduro,
  icone: "🤐", titulo: "Um colega lembra do que você fez na escola",
  texto: "Na reunião de equipe, alguém solta: \"ah, você era o que contava tudo para a professora?\"",
  opts: [
    { t: "Rir e contar a versão inteira", i: "😅", chance: 0.6, attr: "smarts", dc: 55, drama: (ok) => ok ? "😅 Você explicou por que fez. A sala mudou de assunto — e de opinião." : "😅 Ninguém riu com você.", fx: () => ({ ...S_(8), pop: 12 }), fail: () => S_(-8) },
    { t: "Ficar em silêncio", i: "🔇", fx: () => S_(-6) }
  ] });

EV({ id: "olheiro-convite", min: 16, max: 23, w: 14, once: true, cond: (s) => s.flags.atletaBase && s.stats.health > 74,
  icone: "🏟️", titulo: "Peneira em um clube grande",
  texto: "Dois jogos de observação, alojamento e uma resposta no fim da semana.",
  opts: [
    { t: "Topar sem pensar duas vezes", i: "⚽", chance: 0.4, attr: "health", dc: 65, drama: (ok) => ok ? "🏟️ Você passou. Assinatura de base, moradia no alojamento." : "🚪 Ficaram com outro menino. Mais rápido, mais frio.", fx: () => { S.job = { k: "atleta", nome: "Base do clube", niveis: carreira("atleta").niveis, icone: "⚽", cat: "Esporte", nivel: 0, salario: 4500, perf: 62, pop: 60, anos: 0, hrs: 55, chefe: { nome: "Coordenador da base", cool: 45 } }; return { ...S_(26, 8), fame: 8 }; }, fail: () => ({ ...S_(-16, 0, 3) }) },
    { t: "Terminar a escola primeiro", i: "📚", fx: () => { log("📚 Você adiou o sonho para terminar o colégio.", "school"); return { ...S_(-6, 0, 8), flags: { adiouSonho: true } }; } }
  ] });

EV({ id: "salvou-amigo", min: 28, max: 70, w: 14, once: true, cond: (s) => s.flags.salvouAmigo,
  icone: "🥂", titulo: "Ele reapareceu sóbrio",
  texto: "O amigo que você ajudou anos atrás traz uma garrafa e um pedido.",
  opts: [
    { t: "Aceitar o pedido: ser padrinho do filho dele", i: "🧒", fx: () => { S.rels.push({ ...novoAmigo(), rotulo: "Afilhado", idade: 2, rel: 85 }); log("🧒 Você agora tem um afilhado que te chama de tio.", "love"); return { ...S_(22), karma: 12 }; } },
    { t: "Só abraçar", i: "🫂", fx: () => { log("🫂 Foi pouco e foi suficiente.", "love"); return S_(12); } }
  ] });

EV({ id: "heranca-afeto", min: 30, max: 70, w: 12, once: true, cond: (s) => s.flags.herancaAfeto,
  icone: "📓", titulo: "O caderno do seu avô",
  texto: "Dentro das anotações de pesca tem um mapa e uma matrícula de terreno rural.",
  opts: [
    { t: "Regularizar o terreno", i: "🌳", fx: () => { pay(35000); S.bens.push({ nome: "Terreno de família", value: ri(180000, 900000), icone: "🌳", appreciation: 0.05, manut: 600 }); log("🌳 O terreno era mesmo da família. Agora é seu, com escritura.", "money"); return S_(14); } },
    { t: "Vender sem burocracia", i: "💸", fx: () => { addMoney(ri(40000, 150000)); S.karma = clamp(S.karma - 6, 0, 100); log("💸 Você vendeu rápido e barato. Parte da família sumiu do seu Natal.", "money"); return S_(2); } }
  ] });

EV({ id: "vicio-jogo-volta", min: 26, max: 70, w: 16, once: true, cond: (s) => s.flags.vicioJogo,
  icone: "🎰", titulo: "O cassino te manda um convite VIP",
  texto: "Transfer grátis, hotel pago e uma linha de crédito esperando seu sim.",
  opts: [
    { t: "Ir e parar na metade", i: "🛑", fx: () => { log("🛑 Você perdeu um pouco e saiu andando. Primeira vitória honesta do ano.", "good"); return { ...S_(-6), karma: 6 }; } },
    { t: "Jogar tudo o que tem", i: "🔥", chance: 0.18, drama: (ok) => ok ? "🔥 Você virou a mesa e saiu com uma mala." : "🕳️ Você perdeu tudo. A ficha suja de dinheiro virou ficha suja de vida.", fx: () => ({ money: ri(200000, 900000), ...S_(20) }), fail: () => { const l = Math.max(S.money, 0); addMoney(-l); S.bens.forEach(b => b.debt = (b.debt || 0) + Math.round(b.value * 0.3)); return { ...S_(-30, -10), flags: { falido: true } }; } },
    { t: "Bloquear o número e procurar ajuda", i: "🤝", fx: () => { flag("venceuVicio", true); log("🤝 Você pediu ajuda em um grupo do bairro. Nunca mais voltou.", "good"); return { ...S_(12), karma: 12 }; } }
  ] });

EV({ id: "ficha-suja-volta", min: 26, max: 62, w: 14, once: true, cond: (s) => !!s.registro,
  icone: "🗂️", titulo: "A entrevista ia bem até a checagem de antecedentes",
  texto: "O recrutador vira a tela para você. \"Tem algo aqui que precisamos entender.\"",
  opts: [
    { t: "Contar a história inteira", i: "🗣️", chance: 0.35, attr: "smarts", dc: 60, drama: (ok) => ok ? "🗣️ Ele valorizou a honestidade e te deu a vaga." : "🗂️ A vaga foi para outra pessoa no mesmo dia.", fx: () => ({ ...S_(12), money: ri(6000, 40000) }), fail: () => S_(-10) },
    { t: "Mentir que é engano de sistema", i: "🎭", chance: 0.25, drama: (ok) => ok ? "🎭 Passou batido." : "🚫 Descobriram antes do primeiro dia.", fx: () => ({ ...S_(-2), karma: -8 }), fail: () => ({ ...S_(-12), karma: -10 }) },
    { t: "Abrir o próprio negócio", i: "🛠️", fx: () => { pay(30000); S.bens.push({ nome: "Oficina própria", value: ri(60000, 260000), icone: "🛠️", appreciation: 0.05, manut: 1200, empresa: true }); log("🛠️ Ninguém checa currículo de quem é dono.", "money"); return { ...S_(14, 0, 4) }; } }
  ] });

EV({ id: "pregao-rico", min: 45, max: 95, w: 10, once: true, cond: (s) => netWorth() > 3000000,
  icone: "🎙️", titulo: "Pedem que você conte como chegou aqui",
  texto: "Uma plateia de estudantes espera sua palestra. Você sabe que metade da história é sorte.",
  opts: [
    { t: "Contar a verdade crua", i: "🎤", fx: () => { log("🎤 Você citou os erros e os nomes de quem te ajudou. Três pessoas choraram.", "good"); S.karma = clamp(S.karma + 16, 0, 100); S.fame = clamp(S.fame + 10, 0, 100); return S_(14, 0, 3); } },
    { t: "Vender a versão heroica", i: "🏛️", fx: () => { log("🏛️ A plateia amou. Você voltou para casa se sentindo uma farsa.", "warn"); return { ...S_(-6), fame: 12, karma: -8 }; } },
    { t: "Anunciar uma bolsa de estudos no evento", i: "🎓", fx: () => { pay(Math.min(netWorth() * 0.05, 400000)); flag("bolsista", true); log("🎓 Você financiou 20 bolsas. Some isso da conta, multiplica em outro lugar.", "good"); return { ...S_(20), karma: 30 }; } }
  ] });

EV({ id: "ex-reencontro-tarde", min: 50, max: 92, w: 8, once: true, cond: (s) => s.rels.some(r => r.vivo && r.kind === "ex" && r.rel > 30),
  icone: "🌆", titulo: "Um café com quem você amou aos 20",
  texto: "Ninguém dos dois é mais jovem. Os dois ficaram melhores em coisas diferentes.",
  opts: [
    { t: "Recomeçar uma história", i: "💛", fx: () => { const e = S.rels.find(r => r.vivo && r.kind === "ex" && r.rel > 30); if (e) { e.kind = "par"; e.rotulo = "Companheiro(a)"; e.meta.juntosAos = S.idade; e.rel = clamp(e.rel + 20, 0, 100); } log("💛 Vocês casariam de novo, só que sem plateia.", "love"); return S_(20, 4); } },
    { t: "Guardar a lembrança intacta", i: "🍃", fx: () => { log("🍃 Vocês se despediram com um abraço comprido e seguiram.", "good"); return { ...S_(8, 0, 3) }; } }
  ] });

EV({ id: "viral-tarde", min: 45, max: 95, w: 8, once: true, cond: (s) => s.idade >= 45,
  icone: "📹", titulo: "Um vídeo velho seu voltou à tona",
  texto: "Alguém desenterrou uma gravação de décadas. Desta vez, as pessoas gostaram.",
  opts: [
    { t: "Deixar a internet fazer o resto", i: "🚀", fx: () => { S.fame = clamp(S.fame + ri(10, 30), 0, 100); log("🚀 Você virou o 'avô/avó mais legal da internet'.", "fame"); return S_(16); } },
    { t: "Pedir para tirarem do ar", i: "🕳️", fx: () => { log("🕳️ Foi removido em 24 horas. Nada mudou.", "warn"); return S_(-2); } }
  ] });

EV({ id: "convite-candidato-independente", min: 34, max: 70, w: 8, once: true, cond: (s) => s.fame > 45 && s.karma > 60,
  icone: "🗳️", titulo: "Um movimento te quer como cabeça de chapa",
  texto: "Sem tempo de TV, sem dinheiro, com uma multidão de expectativa.",
  opts: [
    { t: "Aceitar a candidatura", i: "📣", chance: 0.4, attr: "smarts", dc: 62, drama: (ok) => ok ? "📣 Você foi eleito com uma campanha feita de visitas de casa em casa." : "🗳️ Vocês perderam por 2%. A cidade ainda fala do projeto.", fx: () => { S.fame = clamp(S.fame + 25, 0, 100); flag("cargoEletivo", true); return { ...S_(24, 0, 6), money: -ri(80000, 400000) }; },
      fail: () => ({ ...S_(-12, 0, 6), fame: 8, money: -ri(60000, 300000) }) },
    { t: "Recusar e continuar sua vida", i: "🏠", fx: () => { log("🏠 Você agradeceu e disse que sua guerra é outra.", "warn"); return S_(4, 0, 2); } }
  ] });

EV({ id: "irmao-dificil", min: 30, max: 70, w: 6, once: true, cond: (s) => s.rels.some(r => r.vivo && ["irma", "irmao"].includes(r.kind) && r.rel < 30),
  icone: "🚬", titulo: "Seu irmão precisa de uma quantia grande",
  texto: "A última vez que ele pediu, você descobriu a verdade dois anos depois.",
  opts: [
    { t: "Pagar a dívida dele", i: "💵", fx: () => { pay(Math.min(Math.max(S.money * 0.2, 20000), 400000)); log("💵 Você quitou. Ele chorou. Você não confiou.", "warn"); return { ...S_(-8), karma: 10 }; } },
    { t: "Oferecer trabalho na sua empresa", i: "🤝", chance: 0.55, drama: (ok) => ok ? "🤝 Ele entrou na equipe e virou seu braço direito." : "🤝 Ele sumiu com o dinheiro do caixa em três meses.", fx: () => ({ ...S_(14), karma: 8 }), fail: () => ({ ...S_(-16), money: -ri(20000, 150000) }) },
    { t: "Dizer não e explicar", i: "🚫", fx: () => { const ir = S.rels.find(r => r.vivo && ["irma", "irmao"].includes(r.kind)); if (ir) ir.rel = clamp(ir.rel - 20, 0, 100); log("🚫 Vocês ficaram distantes por uma década.", "bad"); return S_(-10, 0, 4); } }
  ] });

EV({ id: "accidente-transito", min: 22, max: 68, w: 4, icone: "💥", titulo: "Rodada molhada na BR",
  cond: (s) => s.bens.some(b => /carro|moto|SUV|esportivo/i.test(b.nome)) || !!(s.job && /Motorista|Entregador/.test(s.job.nome)),
  texto: "O carro da frente freou tarde. Você tem dois segundos.",
  opts: [
    { t: "Frear e desviar para o mato", i: "🌾", chance: 0.6, attr: "health", dc: 55, drama: (ok) => ok ? "🌾 Você capotou no barranco e saiu andando. O carro era seguro de vida." : "🚨 Você bateu de lado. Três costelas e um carro perdido.", fx: () => ({ ...S_(-6, -8), money: -6000 }), fail: () => ({ ...S_(-20, -40), money: -ri(20000, 90000) }) },
    { t: "Desviar para a pista contrária", i: "🚚", chance: 0.35, drama: (ok) => ok ? "🚚 Por milímetros. Você encostou e chorou." : "💥 Frontal com o caminhão.", fx: () => S_(-10, -12), fail: () => ({ death: true, causa: "acidente", deathText: `💥 Você invadiu a pista contrária. O impacto foi frontal e imediato, aos ${S.idade} anos.` }) },
    { t: "Fechar os olhos e frear fundo", i: "😵", chance: 0.5, drama: (ok) => ok ? "😵 O carro girou e parou. Você está inteiro." : "💥 Você bateu com força.", fx: () => S_(-8, -6), fail: () => ({ death: true, causa: "acidente", deathText: `💥 O carro rodou, atravessou a pista e parou no muro. Não deu tempo de frear.` }) }
  ] });

EV({ id: "prisao-saida", min: 18, max: 90, w: 60, prisioneiro: false,
  icone: "🚪", titulo: "Alvará de soltura",
  cond: (s) => !!s.flags.acabouPena,
  texto: "Você devolve o uniforme e recebe sua sacola de plástico na portaria.",
  opts: [
    { t: "Recomeçar limpo", i: "🌱", fx: () => { flag("acabouPena", false); S.registro = true; log("🌱 Você saiu com a ficha suja e a decisão de não voltar.", "good"); return { ...S_(14, 0, 4), karma: 8 }; } },
    { t: "Voltar para o mesmo círculo", i: "🕶️", fx: () => { flag("acabouPena", false); log("🕶️ No mesmo dia você estava na esquina de sempre.", "crime"); return { ...S_(6), karma: -12 }; } }
  ] });

EV({ id: "fugitivo", min: 20, max: 70, w: 22, cond: (s) => !!s.fugitivo, icone: "🚨", titulo: "Uma blitz na estrada",
  texto: "A viatura está a duzentos metros com a sirene curta. Você tem uma rota de fuga e uma escolha.",
  opts: [
    { t: "Parar e levantar as mãos", i: "🙌", fx: () => { S.fugitivo = false; S.prisao = { restante: ri(2, 6), total: 6 }; log("🙌 Você se entregou. A pena dobrou, mas a ansiedade acabou.", "crime"); return S_(-14); } },
    { t: "Acelerar e entrar na estrada de terra", i: "💨", chance: 0.42, attr: "smarts", dc: 60, drama: (ok) => ok ? "💨 Você sumiu numa cidade com outro nome." : "🚔 Você foi prensado no acostamento.", fx: () => ({ ...S_(10, 0, 4), flags: { novaIdentidade: true } }), fail: () => { S.prisao = { restante: ri(4, 10), total: 10 }; return { ...S_(-24, -12) }; } }
  ] });

EV({ id: "crisis-meia-idade", min: 42, max: 56, w: 6, icone: "🏍️", titulo: "A crise dos 40 chegou com carrinho de som",
  cond: (s) => s.idade >= 42,
  texto: "Você olhou para a garagem, para a cintura e para a agenda, e não gostou de nenhum dos três.",
  opts: [
    { t: "Comprar um sonho caro", i: "🏍️", fx: () => { const v = ri(60000, 400000); if (S.money < v) return { text: "Você não tem esse dinheiro. Ficou só na vontade.", k: "bad" }; pay(v); log(`🏍️ Você comprou ${money(v)} de adolescência atrasada. Felicidade: três meses.`, "money"); return { ...S_(12, -4, 0, 2) }; } },
    { t: "Voltar a estudar", i: "📚", fx: () => { log("📚 Você se matriculou em algo que sempre quis. Os colegas têm metade da sua idade.", "school"); return { ...S_(10, 0, 10), flags: { voltouEstudar: true } }; } },
    { t: "Correr uma maratona", i: "🏃", fx: () => { log("🏃 Você treinou dez meses e completou os 42 km. Chorou na linha.", "good"); return S_(22, 16, 2, 4); } }
  ] });

/* ============================================================
   17. Faixas (conquistas) e desafios
   ============================================================ */
DATA.faixas = [
  { k: "longevo", icone: "🕯️", nome: "Longevo", desc: "Chegar aos 90 anos.", check: (s, r) => r.idade >= 90 },
  { k: "centenario", icone: "💯", nome: "Centenário", desc: "Morrer com 100 anos ou mais.", check: (s, r) => r.idade >= 100 },
  { k: "rico", icone: "💰", nome: "Rico", desc: "Patrimônio acima de R$ 1 milhão.", check: (s, r) => r.patrimonio >= 1000000 },
  { k: "milion", icone: "🏦", nome: "Magnata", desc: "Patrimônio acima de R$ 20 milhões.", check: (s, r) => r.patrimonio >= 20000000 },
  { k: "famoso", icone: "⭐", nome: "Celebridade", desc: "Fama acima de 80.", check: (s, r) => s.fame >= 80 },
  { k: "santo", icone: "😇", nome: "Alma generosa", desc: "Karma acima de 85 ao morrer.", check: (s, r) => s.karma >= 85 },
  { k: "bandido", icone: "🕶️", nome: "Ficha suja", desc: "Ter antecedente criminal.", check: (s, r) => !!s.registro },
  { k: "doutor", icone: "🎓", nome: "Acadêmico", desc: "Concluir uma pós-graduação.", check: (s, r) => s.edu.diploma >= 4 },
  { k: "familiao", icone: "👨‍👩‍👧", nome: "Patriarca", desc: "Criar 4 filhos até os 18.", check: (s, r) => s.rels.filter(x => x.kind === "filho" && x.idade >= 18).length >= 4 },
  { k: "topo", icone: "🏔️", nome: "Topo da carreira", desc: "Chegar ao último nível de qualquer profissão.", check: (s, r) => Object.keys(s.flags).some(f => f.startsWith("topCareer_")) },
  { k: "megasena", icone: "🎟️", nome: "Sorte grande", desc: "Ganhar na loteria.", check: (s, r) => !!s.flags.megasena },
  { k: "viajante", icone: "🧳", nome: "Viajante", desc: "5 viagens na vida.", check: (s, r) => (s.viagens || 0) >= 5 },
  { k: "imigrante", icone: "🛫", nome: "Imigrante", desc: "Viver em dois países.", check: (s, r) => (s.paisesVividos || []).length >= 2 },
  { k: "prisioneiro", icone: "⛓️", nome: "Cumpriu pena", desc: "Sair da prisão vivo.", check: (s, r) => !!s.flags.saiuDaPrisao },
  { k: "milionario-jovem", icone: "🚀", nome: "Rico antes dos 35", desc: "Patrimônio de R$ 1M antes dos 35.", check: (s, r) => s.netWorthBefore35 >= 1000000 },
  { k: "sobrevivente", icone: "🩹", nome: "Sobrevivente", desc: "Vencer um desafio de vida.", check: (s, r) => !!s.flags.desafioVencido },
  { k: "empresario", icone: "🏪", nome: "Empresário", desc: "Ter uma empresa própria avaliada em R$ 500 mil.", check: (s, r) => s.bens.some(b => b.empresa && b.value >= 500000) },
  { k: "criador", icone: "📱", nome: "Criador", desc: "Fama acima de 60 vindo de internet.", check: (s, r) => s.fame >= 60 && !!s.flags.criador },
  { k: "atleta", icone: "🏅", nome: "Atleta", desc: "Carreira esportiva profissional.", check: (s, r) => (s.carreirasFeitas || []).includes("atleta") },
  { k: "caseiro", icone: "💍", nome: "Casamento longo", desc: "50 anos de casamento.", check: (s, r) => s.flags.anosCasado >= 50 }
];
