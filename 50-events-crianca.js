/* ============================================================
   12. Eventos — primeira infância e escola (0-12)
   ============================================================ */
DATA.eventos = [];
function EV(o) { DATA.eventos.push(o); return o; }
function S_(happy, health, smarts, looks) { const s = {}; if (happy) s.happy = happy; if (health) s.health = health; if (smarts) s.smarts = smarts; if (looks) s.looks = looks; return { stats: s }; }

EV({ id: "nasc", min: 0, max: 1, once: true, icone: "🍼", titulo: "O primeiro dia",
  texto: "Você chegou chorando. A enfermeira teve que te lavar duas vezes. Seus pais não dormiram nada.",
  opts: [
    { t: "Dormir a noite inteira", i: "😴", fx: () => { log("😴 Você foi um bebê tranquilo. Seus pais lembram disso até hoje.", "good"); return S_(6, 6); } },
    { t: "Chorar das 3 às 5 da manhã", i: "😭", fx: () => { log("😭 Você testou a paciência da casa inteira. Também virou forte.", "warn"); return { ...S_(0, 5), flags: { resistente: true } }; } }
  ] });

EV({ id: "pais-briga", min: 4, max: 11, w: 5, icone: "🗯️", titulo: "Gritos na cozinha",
  texto: "Seus pais discutem sobre dinheiro todas as semanas. Desta vez os pratos voaram.",
  opts: [
    { t: "Sair de casa e ir até a rua", i: "🚪", fx: () => { log("🚪 Você atravessou a rua sozinho. Um vizinho te trouxe de volta. Nunca mais esqueceram seu nome no bairro.", "bad"); return { ...S_(-10, -3), flags: { fugiuCedo: true } }; } },
    { t: "Abraçar os dois", i: "🫂", fx: () => { log("🫂 O choro coletivo virou reconciliação. Você aprendeu a mediar confusões.", "love"); return { ...S_(8), rels: S.rels.filter(r => ["mae", "pai"].includes(r.kind)).map(r => ({ key: r.key, d: 10 })) }; } },
    { t: "Se trancar no quarto com os fones", i: "🎧", fx: () => { log("🎧 Você aprendeu a desligar o mundo. Útil agora, caro depois.", "warn"); return { ...S_(-4), flags: { distance: true } }; } }
  ] });

EV({ id: "amigo-imaginario", min: 3, max: 7, w: 3, icone: "👻", titulo: "Um amigo que ninguém vê",
  texto: "Você conversa horas com alguém que só existe na sua cabeça. Os adultos ficam preocupados.",
  opts: [
    { t: "Manter o amigo em segredo", i: "🤫", fx: () => { log("👻 Sua imaginação virou um lugar onde você ia quando o mundo apertava.", "good"); return S_(7, 0, 5); } },
    { t: "Contar para a escola", i: "🏫", fx: () => { log("🏫 As crianças implicaram por um tempo. Você passou a escrever histórias.", "warn"); return S_(-4, 0, 7); } }
  ] });

EV({ id: "bullying", min: 6, max: 13, w: 7, icone: "😠", titulo: "O valentim da turma",
  texto: "Um colega te espera no corredor todo intervalo. Hoje ele empurrou você contra o armário.",
  opts: [
    { t: "Revidar na frente de todos", i: "👊", chance: 0.42, attr: "health", dc: 50, drama: (ok) => ok ? "👊 Você derrubou o valentim. A escola inteira mudou de comportamento com você." : "👊 Você apanhou feio e ainda levou culpa. Ninguém acreditou na sua versão.", fx: () => ({ ...S_(10, -4), karma: 4, flags: { respondeuViolencia: true } }), fail: () => ({ ...S_(-14, -10), flags: { apanhou: true, rancor: true } }) },
    { t: "Contar para um professor", i: "🧑‍🏫", fx: () => { log("🧑‍🏫 A escola chamou os pais dele. O bullying parou — e você virou o dedo-duro.", "warn"); return { ...S_(2, 0, 3), flags: { dedoduro: true } }; } },
    { t: "Aguentar calado", i: "🤐", fx: () => { log("🤐 Você engoliu meses de humilhação. Alguém percebeu, tarde demais.", "bad"); return S_(-12, -3, 2); } },
    { t: "Fazer rir a turma toda com uma piada sobre ele", i: "😂", chance: 0.5, attr: "smarts", dc: 55, drama: (ok) => ok ? "😂 A piada viralizou no colégio. Ele nunca mais te encarou." : "😂 Ninguém riu. Pior: ele riu mais alto.", fx: () => ({ ...S_(12), flags: { humor: true } }), fail: () => S_(-9) }
  ] });

EV({ id: "carteira-achada", min: 7, max: 15, w: 5, icone: "👛", titulo: "Uma carteira no chão da quadra",
  texto: "Dentro tem dinheiro — mais do que sua mesada em um ano — e a foto de uma família.",
  opts: [
    { t: "Devolver inteira", i: "🤝", fx: () => { log("🤝 O dono te deu uma recompensa e chamou você de honesto na frente da escola.", "good"); return { ...S_(8), karma: 12, money: ri(50, 300) }; } },
    { t: "Ficar com o dinheiro e devolver a carteira", i: "🕵️", fx: () => { log("🕵️ Ninguém desconfiou. Você guardou o segredo.", "warn"); return { ...S_(3, 0, 2), karma: -8, money: ri(80, 500), flags: { pequenaDesonestidade: true } }; } },
    { t: "Guardar tudo", i: "🚮", fx: () => { log("🚮 Você jogou os documentos no lixo. A família apareceu no jornal procurando.", "bad"); return { ...S_(-4), karma: -16, money: ri(150, 700), flags: { egoista: true } }; } }
  ] });

EV({ id: "talento", min: 8, max: 12, w: 5, icone: "🎼", titulo: "A professora nota algo",
  texto: "Ela chama seus pais: você aprende rápido demais para a série em que está.",
  opts: [
    { t: "Aceitar saltar de ano", i: "⏫", fx: () => { log("⏫ Você foi para a turma acima. Solitário no recreio, à frente na matéria.", "school"); return { ...S_(-6, 0, 12), flags: { salto: true }, notas: 10 }; } },
    { t: "Ficar com seus amigos", i: "🧑‍🤝‍🧑", fx: () => { log("🧑‍🤝‍🧑 Você recusou. Suas notas caíram de tédio, mas a turma te adora.", "love"); return S_(9, 0, -3); } },
    { t: "Pedir aulas extras", i: "📐", fx: () => { log("📐 Seus pais pagaram reforço. Você virou o melhor da sala em exatas.", "school"); return { ...S_(-2, 0, 9), notas: 8 }; } }
  ] });

EV({ id: "time-futebol", min: 9, max: 14, w: 4, icone: "🥅", titulo: "Convite para o time federado",
  texto: "Um clube da cidade quer te levar para a base. Treino todo dia e viagem no fim de semana.",
  opts: [
    { t: "Entrar para a base", i: "⚽", fx: () => { log("⚽ Você passou a treinar como profissional. Sono curto, perna rápida.", "good"); return { ...S_(6, 12, -4), flags: { atletaBase: true } }; } },
    { t: "Priorizar a escola", i: "📚", fx: () => { log("📚 Você disse não ao futebol. As notas agradeceram.", "school"); return S_(-4, 0, 7); } },
    { t: "Treinar escondido dos pais", i: "🌙", chance: 0.55, attr: "health", dc: 45, drama: (ok) => ok ? "🌙 Você deu conta dos dois. Descobriram depois, com boletim bom na mão." : "🌙 Você se machucou sem contar para ninguém e ficou um mês parado.", fx: () => ({ ...S_(8, 8, -3), flags: { atletaBase: true } }), fail: () => S_(-8, -14) }
  ] });

EV({ id: "avoo-ensino", min: 8, max: 14, w: 4, icone: "🎣", titulo: "Fins de semana com o avô",
  texto: "Ele te leva para pescar e conta histórias de quando a cidade era poeira.",
  opts: [
    { t: "Aprender tudo que ele sabe", i: "🪝", fx: () => { log("🎣 Você herdou a paciência dele — e o caderno de receitas.", "love"); return { ...S_(10, 0, 4), flags: { herancaAfeto: true } }; } },
    { t: "Preferir ficar com os amigos", i: "📵", fx: () => { log("📵 Você faltou três domingos seguidos. Ele não comentou, mas sentiu.", "warn"); return S_(4, 0, 0, 0); } }
  ] });

EV({ id: "primeiro-beijo", min: 12, max: 15, w: 6, icone: "💋", titulo: "O primeiro quase",
  texto: "Na festa de aniversário de um colega, alguém te puxa pela porta da garagem.",
  opts: [
    { t: "Deixar rolar", i: "😏", fx: () => { const a = novoAmigo(); S.rels.push(a); log(`💋 Foi desengonçado e perfeito. Você e ${esc(a.nome.split(" ")[0])} não se descolaram mais.`, "love"); return S_(14, 0, 0, 3); } },
    { t: "Recuar com vergonha", i: "🙈", fx: () => { log("🙈 Você gaguejou e saiu. A história virou piada por umas semanas.", "warn"); return S_(-6, 0, 0, -1); } }
  ] });

EV({ id: "video-game", min: 10, max: 16, w: 5, icone: "🎮", titulo: "Maratona de videogame",
  texto: "Você descobriu um jogo que consome a casa inteira. Suas notas estão escorrendo.",
  opts: [
    { t: "Levar a sério: streamar", i: "📹", chance: 0.4, attr: "smarts", dc: 50, drama: (ok) => ok ? "📹 Suas lives pegaram tração. Você ganhou os primeiros seguidores." : "📹 Ninguém assistiu. Foram 400 horas para nada.", fx: () => ({ ...S_(10), fame: ri(4, 12), flags: { streamer: true } }), fail: () => ({ ...S_(-4), notas: -8 }) },
    { t: "Desinstalar tudo", i: "🧹", fx: () => { log("🧹 Você deletou o jogo e recuperou o semestre.", "school"); return S_(-6, 0, 9, 0); } },
    { t: "Jogar só nos fins de semana", i: "⏳", fx: () => { log("⏳ Você criou um combinado com você mesmo e cumpriu.", "good"); return S_(6, 0, 4); } }
  ] });

EV({ id: "trote-escola", min: 11, max: 15, w: 4, icone: "🥴", titulo: "A aposta do recreio",
  texto: "A turma te desafia a beber escondido no intervalo para provar que não é mole.",
  opts: [
    { t: "Beber para pertencer", i: "🍺", chance: 0.5, drama: (ok) => ok ? "🍺 Você passou na prova e foi aceito. No dia seguinte, passou mal na aula." : "🍺 Você vomitou na frente da escola inteira. Foto espalhada.", fx: () => S_(4, -8), fail: () => ({ ...S_(-12, -6), flags: { vexame: true } }) },
    { t: "Recusar e aguentar a implicância", i: "🚫", fx: () => { log("🚫 Você virou 'o chato' por um mês — e respeitado por dois anos.", "good"); return { ...S_(-3, 0, 3), karma: 5, flags: { disseNao: true } }; } },
    { t: "Contar para a coordenação", i: "📢", fx: () => { log("📢 Três alunos foram suspensos. Sua matrícula quase não sobreviveu ao clima.", "warn"); return S_(-6, 0, 2); } }
  ] });

EV({ id: "animal-ataque", min: 6, max: 14, w: 3, icone: "🐕‍🦺", titulo: "O cachorro do vizinho soltou",
  texto: "Um cachorro grande rompe a corrente e vem na sua direção no meio da calçada.",
  opts: [
    { t: "Encarar e ficar parado", i: "🧍", chance: 0.55, attr: "health", dc: 45, drama: (ok) => ok ? "🧍 Você não correu. O bicho te cheirou e foi embora. Você não se moveu por dez minutos." : "🐕 Ele te derrubou. Pontos na perna e medo de cachorro para sempre.", fx: () => S_(3, 6), fail: () => S_(-8, -14) },
    { t: "Correr para dentro de casa", i: "🏃", fx: () => { log("🏃 Você escapou por um triz. Passou a atravessar a rua para evitar a casa.", "warn"); return S_(-4, 2); } }
  ] });

EV({ id: "presente-pai", min: 7, max: 15, w: 4, icone: "🚴", titulo: "A bicicleta dos sonhos",
  texto: "Seu pai oferece uma bike cara se você mantiver as notas acima da média o ano inteiro.",
  opts: [
    { t: "Topar o acordo e se dedicar", i: "📗", chance: 0.65, attr: "smarts", dc: 45, drama: (ok) => ok ? "🚴 Você cumpriu. A bike chegou embrulhada com fita azul." : "📗 Você caiu de nota na reta final. A bike ficou na loja.", fx: () => ({ ...S_(14, 0, 8), health: 5, notas: 12 }), fail: () => S_(-8) },
    { t: "Recusar — não gosta de ser condicionado", i: "🙅", fx: () => { log("🙅 Você devolveu a proposta. Seu pai ficou sem saber o que dizer.", "warn"); return { ...S_(2), karma: -2, flags: { independente: true } }; } }
  ] });

EV({ id: "praia", min: 5, max: 13, w: 4, icone: "🌊", titulo: "Férias no litoral",
  texto: "A família aluga um apartamento de frente para o mar. É o primeiro verão da sua vida.",
  opts: [
    { t: "Aprender a nadar fundo", i: "🏊", chance: 0.6, attr: "health", dc: 45, drama: (ok) => ok ? "🏊 Você atravessou a praia inteira nadando. Ninguém acreditou." : "🌊 Você engoliu água e desistiu da ideia de mar aberto.", fx: () => ({ ...S_(12, 8), flags: { nada: true } }), fail: () => S_(-6, -6) },
    { t: "Ficar na areia construindo castelos", i: "🏖️", fx: () => S_(8, 0, 3) },
    { t: "Vender água gelada na areia", i: "🧊", fx: () => { const g = ri(60, 400); addMoney(g); log(`🧊 Você lucrou <b>${money(g)}</b> vendendo água e virou 'o empresário da praia'.`, "money"); return { ...S_(6, 0, 5), flags: { pintaVendedor: true } }; } }
  ] });

EV({ id: "musica-comeco", min: 9, max: 16, w: 3, icone: "🎹", titulo: "Um instrumento esquecido na casa",
  texto: "Tio deixou um violão velho na mudança. As cordas estão vivas.",
  opts: [
    { t: "Aprender sozinho por horas", i: "🎶", fx: () => { log("🎶 Em seis meses você tirava qualquer música de ouvido.", "good"); return { ...S_(8, 0, 6), flags: { musico: true } }; } },
    { t: "Vender para comprar outra coisa", i: "💸", fx: () => { addMoney(ri(150, 600)); log("💸 Você vendeu o violão e nem pensou duas vezes.", "warn"); return { ...S_(-2), karma: -3 }; } }
  ] });

EV({ id: "segregacao-amizade", min: 8, max: 14, w: 4, icone: "🧕", titulo: "A menina nova da turma",
  texto: "Ninguém senta ao lado dela. A professora pede que alguém ajude na atividade.",
  opts: [
    { t: "Sentar do lado e virar amigo", i: "🫂", fx: () => { const a = novoAmigo(); a.rel = 75; S.rels.push(a); log(`🫂 Você e <b>${esc(a.nome.split(" ")[0])}</b> viraram inseparáveis. A turma seguiu você, não ela.`, "love"); return { ...S_(9), karma: 16 }; } },
    { t: "Ignorar para não virar alvo", i: "🙈", fx: () => { log("🙈 Você ficou em silêncio. Ela entendeu.", "bad"); return { ...S_(-6), karma: -12, flags: { culpado: true } }; } }
  ] });

EV({ id: "acidente-bike", min: 8, max: 17, w: 3, icone: "🚑", titulo: "Descida íngreme, freio ruim",
  texto: "Você pega a ladeira da avenida sem freio de verdade e sem capacete.",
  opts: [
    { t: "Frear com o pé na guia", i: "🦵", chance: 0.5, attr: "health", dc: 50, drama: (ok) => ok ? "🦵 Você parou a 20 cm do carro. As solas não sobreviveram." : "🚑 Você quebrou o braço e levou 12 pontos no queixo.", fx: () => S_(4, -4), fail: () => S_(-12, -26) },
    { t: "Jogar a bike para o lado", i: "💨", chance: 0.62, drama: (ok) => ok ? "💨 Rolou na grama, levantou e continuou." : "💨 O ombro deslocou. Você esperou sozinho pelo socorro.", fx: () => S_(6, -3), fail: () => S_(-10, -18) },
    { t: "Pedir carona para o vizinho", i: "🚗", fx: () => S_(-4, 4) }
  ] });

EV({ id: "biblioteca-descoberta", min: 9, max: 16, w: 4, icone: "📕", titulo: "O bibliotecário te dá uma missão",
  texto: "\"Lê dez livros até dezembro e te conto um segredo sobre esta cidade.\"",
  opts: [
    { t: "Ler os dez", i: "📚", chance: 0.7, attr: "smarts", dc: 45, drama: (ok) => ok ? "📚 Você leu todos. Ele te ensinou xadrez no intervalo." : "📕 Você parou no sexto. O segredo nunca veio.", fx: () => ({ ...S_(6, 0, 12), notas: 8, flags: { leitor: true } }), fail: () => S_(0, 0, 5) },
    { t: "Dizer que não lê por esporte", i: "😎", fx: () => S_(3, 0, -2) }
  ] });
