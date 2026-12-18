/* ============================================================
   13. Eventos — adolescência e começo adulto (13-25)
   ============================================================ */
EV({ id: "puberdade", min: 12, max: 15, w: 6, icone: "🪞", titulo: "O espelho ficou estranho",
  texto: "Sua voz mudou, a pele reagiu e suas roupas pararam de servir.",
  opts: [
    { t: "Cuidar da pele e do corte", i: "🧴", fx: () => { log("🧴 Você montou uma rotina. Em um ano a diferença era visível.", "good"); return S_(2, 0, 0, 10); } },
    { t: "Malhar dobrado", i: "🏋️", fx: () => { log("🏋️ Você virou o ratinho da academia do prédio.", "good"); return S_(3, 12, 0, 6); } },
    { t: "Ignorar tudo", i: "🎒", fx: () => { log("🎒 Você passou dois anos de moletom e fone. Ninguém reclamou.", "warn"); return S_(2, 0, 3, -4); } }
  ] });

EV({ id: "primeiro-amor", min: 13, max: 18, w: 7, icone: "💌", titulo: "Cartão sem assinatura",
  texto: "Apareceu um bilhete na sua mochila. Você tem certeza de quem escreveu.",
  opts: [
    { t: "Assumir o namoro na escola", i: "❤️", fx: () => { const p = pretendente(); p.idade = S.idade; p.meta.juntosAos = S.idade; p.rel = 70; S.rels.push(p); log(`❤️ Você e <b>${esc(p.nome.split(" ")[0])}</b> assumiram. Todo mundo achou exagerado. Você achou perfeito.`, "love"); return S_(18, 0, -3); } },
    { t: "Só ficar, sem rótulo", i: "😏", fx: () => { log("😏 Ficaram por meses sem nunca definir nada. Doeu na mesma forma.", "warn"); return S_(7, 0, 0, 2); } },
    { t: "Recusar — foco no vestibular", i: "📚", fx: () => { log("📚 Você devolveu o cartão. Foi a decisão mais madura e mais triste do ano.", "school"); return { ...S_(-8, 0, 9), flags: { rejeitouAmor: true } }; } }
  ] });

EV({ id: "balada-bebida", min: 15, max: 19, w: 5, icone: "🍹", titulo: "A primeira balada",
  texto: "Te deixaram entrar com identidade de um primo. Tem bebida na mesa e ninguém olha.",
  opts: [
    { t: "Beba até perder a hora", i: "🥴", chance: 0.55, drama: (ok) => ok ? "🥴 Você dançou até as 6h e virou lenda da turma." : "🚕 Você acordou num táxi desconhecido, sem celular e com o sapato de outro.", fx: () => S_(10, -6), fail: () => ({ ...S_(-10, -8), flags: { vexame: true }, money: -300 }) },
    { t: "Dirigir a volta para casa bêbado", i: "🚗", chance: 0.5, attr: "smarts", dc: 50, drama: (ok) => ok ? "🚗 Você chegou inteiro. Nunca mais fez isso." : "🚨 Batida na mureta. Boletim, multa e a vergonha de ligar para seus pais.", fx: () => S_(-6, -4), fail: () => ({ ...S_(-20, -22), karma: -12, money: -ri(3000, 12000), flags: { bafometro: true } }) },
    { t: "Ser o motorista da vez", i: "🫶", fx: () => { log("🫶 Você levou todo mundo para casa. Respeito garantido na turma.", "good"); return { ...S_(5), karma: 12, flags: { responsavel: true } }; } }
  ] });

EV({ id: "emprego-16", min: 16, max: 18, w: 6, icone: "🧾", titulo: "Proposta de meio período",
  texto: "O mercado da esquina oferece expediente depois da aula. Paga pouco e cansa muito.",
  opts: [
    { t: "Aceitar o emprego", i: "💼", fx: () => { addMoney(ri(9000, 20000)); log("💼 Você trabalhou o ano todo. Dinheiro no bolso, sono em falta.", "money"); return S_(-4, -5, 3); } },
    { t: "Estudar para o vestibular", i: "📖", fx: () => { log("📖 Você passou o ano em cursinho. As notas subiram.", "school"); return { ...S_(-3, 0, 10), notas: 12, flags: { cursinho: true } }; } },
    { t: "Trabalhar e estudar ao mesmo tempo", i: "⚡", chance: 0.5, attr: "smarts", dc: 55, drama: (ok) => ok ? "⚡ Você deu conta. Currículo e boletim, os dois cheios." : "⚡ Você não deu conta de nenhum dos dois e quase reprova.", fx: () => ({ money: ri(9000, 18000), ...S_(-6, -8, 6) }), fail: () => ({ money: ri(4000, 8000), ...S_(-10, -6, -4), notas: -8 }) }
  ] });

EV({ id: "vestibular", min: 17, max: 19, w: 9, once: true, icone: "📝", titulo: "Dia do vestibular",
  texto: "Caderno de questões, 5 horas, um lápis oficial e o silêncio de três mil pessoas.",
  opts: [
    { t: "Concentrar e fazer o melhor", i: "🧠", chance: (s) => 0.3 + Math.min(0.5, (s.stats.smarts + s.edu.notas) / 220), attr: "smarts", dc: 55, drama: (ok) => ok ? "🎉 Você passou na primeira opção. Seus pais choraram." : "📉 Você ficou aquém por poucas questões. Reprovado no vestibular.", fx: (st) => { st.edu.ingressou = true; st.edu.notas = clamp(st.edu.notas + 10, 0, 100); return { ...S_(20, 0, 6), flags: { passouVestibular: true } }; },
      fail: (st) => ({ ...S_(-16, 0, 4), flags: { vestibulando: true } }) },
    { t: "Pagar cursinho de novo", i: "🔁", fx: () => { pay(12000); log("🔁 Você decidiu tentar de novo no ano seguinte.", "school"); return { ...S_(-6, 0, 8), flags: { cursinho: true } }; } },
    { t: "Deixar a faculdade para lá e trabalhar", i: "🔧", fx: () => { log("🔧 Você enterrou o sonho da faculdade e foi fazer dinheiro.", "warn"); return { ...S_(4), flags: { semFacul: true } }; } }
  ] });

EV({ id: "sair-casa", min: 18, max: 24, w: 7, once: true, icone: "📦", titulo: "Sair da casa dos pais?",
  texto: "Um apartamento pequeno está disponível. A liberdade tem boleto.",
  opts: [
    { t: "Ir embora agora", i: "🚪", fx: () => { pay(18000); flag("morouSozinho", true); log("📦 Você mudou a fechadura da sua própria vida. Geladeira vazia, chave sua.", "good"); return S_(10, -3, 6); } },
    { t: "Ficar em casa e economizar", i: "🏠", fx: () => { addMoney(16000); log("🏠 Você ficou no quarto de infância e guardou cada centavo. Seus pais não reclamaram.", "money"); return S_(-4, 0, 0, 0); } },
    { t: "Dividir imóvel com amigos", i: "🧑‍🤝‍🧑", fx: () => { const a = novoAmigo(); a.rel = 80; S.rels.push(a); flag("republica", true); log(`🧑‍🤝‍🧑 Você e <b>${esc(a.nome.split(" ")[0])}</b> alugaram juntos. Louça suja e liberdade.`, "love"); return S_(12, -2, 3); } }
  ] });

EV({ id: "universidade-amigos", min: 18, max: 23, w: 5, icone: "🎒", titulo: "A república te chama",
  texto: "O grupo mais agitado do curso te convida para a festa de boas-vindas. E para as outras 40.",
  opts: [
    { t: "Entrar de cabeça", i: "🍻", fx: () => { for (let i = 0; i < 2; i++) S.rels.push(novoAmigo()); log("🎒 Você fez dois amigos que vão durar décadas.", "love"); return { ...S_(14, -6, -3), flags: { republica: true } }; } },
    { t: "Ficar só de passagem", i: "🚶", fx: () => S_(3, 0, 3) },
    { t: "Focar nos estudos e nos estágios", i: "💼", fx: () => { flag("estagio", true); log("💼 Você conseguiu estágio na área logo no segundo período.", "school"); return { ...S_(-5, 0, 10), money: ri(9000, 22000) }; } }
  ] });

EV({ id: "estagio-humilhante", min: 19, max: 25, w: 4, icone: "☕", titulo: "Estágio que é só café",
  texto: "Você ganha pouco, aprende menos e o supervisor te chama para resolver problema de caneca.",
  opts: [
    { t: "Aguentar e fazer network", i: "🕴️", fx: () => { log("🕴️ Você ficou 14 meses. Saiu com duas cartas de recomendação.", "good"); return { ...S_(-6, 0, 6), flags: { contatos: true } }; } },
    { t: "Pedir para sair na semana seguinte", i: "🚪", fx: () => { log("🚪 Você devolveu o crachá. Alívio imediato, currículo com buraco.", "warn"); return S_(6, 0, -2); } },
    { t: "Improvisar uma solução que ninguém pediu", i: "🛠️", chance: 0.55, attr: "smarts", dc: 58, drama: (ok) => ok ? "🛠️ Sua planilha economizou um ano de trabalho do setor. Te efetivaram." : "🛠️ Você quebrou a rotina de quem mandava e virou problema.", fx: () => ({ ...S_(14, 0, 6), money: ri(3000, 12000), flags: { efetivado: true } }), fail: () => S_(-10, 0, 2) }
  ] });

EV({ id: "primeiro-carro", min: 18, max: 26, w: 5, icone: "🚗", titulo: "Um usado com mil problemas",
  texto: "Achei um carro por preço bom. O dono jura que 'é só trocar o escapamento'.",
  opts: [
    { t: "Comprar", i: "💵", custo: 26000, chance: 0.55, drama: (ok) => ok ? "🚗 Funcionou por três anos sem susto. Você tirou sorte grande." : "🔧 Oficina virou sua segunda casa. Vendeu com prejuízo.", fx: () => ({ money: -26000, ...S_(10) }), fail: () => ({ money: -26000, ...S_(-10) }) },
    { t: "Usar transporte público", i: "🚌", fx: () => { log("🚌 Você economizou e aprende a cidade inteira de ônibus.", "warn"); return S_(-2, 2, 3); } }
  ] });

EV({ id: "relacionamento-distancia", min: 20, max: 30, w: 4, icone: "🛫", titulo: "Uma bolsa em outro país",
  texto: "Surgiu uma oportunidade de dois anos longe. Seu parceiro não pode ir junto.",
  cond: (s) => s.rels.some(r => r.vivo && r.kind === "par"),
  opts: [
    { t: "Aceitar e encarar distância", i: "🌍", fx: () => { const par = S.rels.find(r => r.vivo && r.kind === "par"); if (par) par.rel = clamp(par.rel - 22, 0, 100); log("🌍 Você foi. As ligações ficaram curtas e raras.", "school"); return { ...S_(4, 0, 14), money: -8000 }; } },
    { t: "Recusar pelo relacionamento", i: "❤️", fx: () => { const par = S.rels.find(r => r.vivo && r.kind === "par"); if (par) par.rel = clamp(par.rel + 20, 0, 100); log("❤️ Você ficou. Ele(a) nunca disse obrigado, mas nunca esqueceu.", "love"); return S_(8, 0, -4); } },
    { t: "Terminar antes de viajar", i: "✂️", fx: () => { const par = S.rels.find(r => r.vivo && r.kind === "par"); if (par) { par.kind = "ex"; par.rel = clamp(par.rel - 35, 0, 100); } log("✂️ Você cortou na raiz e viajou leve. Doeu por meses.", "bad"); return { ...S_(-16, 0, 10), flags: { cortouLimpo: true } }; } }
  ] });

EV({ id: "amigo-drogas", min: 17, max: 28, w: 4, icone: "🕳️", titulo: "Um melhor amigo se perdeu",
  texto: "Ele apareceu na sua porta pedindo dinheiro. Você sabe de onde ele veio.",
  opts: [
    { t: "Pagar uma internação", i: "🏥", fx: () => { pay(20000); S.karma = clamp(S.karma + 18, 0, 100); log("🏥 Você bancou seis meses de tratamento. Um dia ele te agradeceu de pé.", "good"); return { ...S_(6), flags: { salvouAmigo: true } }; } },
    { t: "Dar dinheiro e fechar a porta", i: "💸", fx: () => { addMoney(-1000); log("💸 Você ajudou uma vez. Ele não voltou mais.", "bad"); return { ...S_(-10), karma: -4 }; } },
    { t: "Cortar contato de vez", i: "🚪", fx: () => { log("🚪 Você sumiu do número dele. Fazia anos que não se falavam na prática.", "warn"); return S_(-8); } }
  ] });

EV({ id: "heranca-tia", min: 20, max: 40, w: 3, icone: "📜", titulo: "Uma tia que você mal conheceu morreu",
  texto: "O testamento te cita. Também cita dois primos que apareceram do nada.",
  opts: [
    { t: "Aceitar a parte que é sua", i: "💰", fx: () => { const v = ri(20000, 250000); addMoney(v); log(`💰 Você recebeu <b>${money(v)}</b>. Parte da família nunca perdoou.`, "money"); return { ...S_(6), karma: -3, flags: { herdaTia: true } }; } },
    { t: "Abrir mão em favor dos primos", i: "🕊️", fx: () => { S.karma = clamp(S.karma + 20, 0, 100); log("🕊️ Você renunciou. Ninguém entendeu, você dormiu bem.", "good"); return S_(10); } }
  ] });

EV({ id: "inicio-carrera-artistica", min: 16, max: 28, w: 4, icone: "🎤", titulo: "Uma banda, um canal ou um palco aberto",
  texto: "Você tem material suficiente para tentar. O problema é o aluguel.",
  opts: [
    { t: "Subir no palco aberto", i: "🎸", chance: 0.45, attr: "looks", dc: 50, drama: (ok) => ok ? "🎸 A casa ficou em silêncio na segunda música. No fim, aplauso de verdade." : "🎸 Metade do público foi embora antes do segundo verso.", fx: () => ({ ...S_(16), fame: ri(6, 18), flags: { artista: true } }), fail: () => S_(-12) },
    { t: "Manter como hobby", i: "🎧", fx: () => { log("🎧 Você continuou tocando no quarto. É só seu, e isso basta.", "good"); return S_(8); } }
  ] });

EV({ id: "pressao-familia", min: 19, max: 28, w: 5, icone: "🍽️", titulo: "O jantar de domingo",
  texto: "Seus pais perguntam, pela quinta vez, quando você vai 'assentar a cabeça'.",
  opts: [
    { t: "Dizer o que você realmente quer", i: "🗣️", fx: () => { const p = S.rels.filter(r => ["mae", "pai"].includes(r.kind)); log("🗣️ Você expôs seu plano. Silêncio, depois um 'vai com Deus'.", "love"); return { ...S_(12), rels: p.map(r => ({ key: r.key, d: ri(-10, 8) })), flags: { disseVerdade: true } }; } },
    { t: "Mentir que está tudo bem", i: "🙂", fx: () => { log("🙂 Você sorriu e mudou de assunto. A pergunta volta ano que vem.", "warn"); return S_(-4); } },
    { t: "Pedir conselho e escutar", i: "👂", fx: () => { const p = S.rels.filter(r => ["mae", "pai"].includes(r.kind)); log("👂 Você deixou eles falarem uma hora inteira. E fez metade.", "good"); return { ...S_(6, 0, 4), rels: p.map(r => ({ key: r.key, d: 14 })) }; } }
  ] });

EV({ id: "apartamento-caramelo", min: 22, max: 35, w: 4, icone: "🔑", titulo: "Um apartamento que não existe",
  texto: "O 'corretor' pediu transferência para segurar a chave. As fotos são boas demais.",
  opts: [
    { t: "Pagar para garantir", i: "💸", chance: 0.35, attr: "smarts", dc: 60, drama: (ok) => ok ? "🔑 Era legítimo. Você se mudou no mesmo mês." : "🕳️ O número sumiu. O dinheiro foi junto.", fx: () => ({ ...S_(6), money: -ri(4000, 9000) }), fail: () => ({ ...S_(-18), money: -ri(6000, 24000), flags: { golpe: true } }) },
    { t: "Desconfiar e denunciar", i: "🚨", fx: () => { S.karma = clamp(S.karma + 10, 0, 100); log("🚨 Você avisou o grupo do bairro. Duas pessoas não caíram.", "good"); return S_(5, 0, 5); } }
  ] });

EV({ id: "compar-ou-alugar", min: 24, max: 38, w: 4, icone: "🏦", titulo: "Financiamento de 30 anos",
  texto: "A parcela do apartamento é maior que o aluguel, mas a dívida é sua para sempre.",
  opts: [
    { t: "Assinar 30 anos", i: "📝", fx: () => { const v = ri(240000, 620000); S.bens.push({ nome: "Apartamento financiado", value: v, icone: "🏢", appreciation: 0.035, debt: v * 0.85, aluguel: 0, manut: 480, anosRestantes: 25 }); log(`🏢 Você assinou por <b>${money(v)}</b>. A chave veio em uma caixa de papelão.`, "money"); return S_(16, 0, 2); } },
    { t: "Continuar alugado e investir", i: "📊", fx: () => { S.acoes += Math.min(S.money, 120000); log("📊 Você colocou a entrada na bolsa. Liquidez em vez de raiz.", "money"); return S_(2, 0, 4); } }
  ] });

EV({ id: "casar-jovem", min: 22, max: 32, w: 4, icone: "💒", titulo: "Um pedido inesperado",
  cond: (s) => s.rels.some(r => r.vivo && r.kind === "par" && r.rel > 60),
  texto: "Ajoelhou no meio do restaurante. Todo mundo olhando para você.",
  opts: [
    { t: "Dizer sim", i: "💍", fx: () => { const par = S.rels.find(r => r.vivo && r.kind === "par");
      if (par && !casamentoIgualPossivel(par)) { log(`💒 Vocês se amam — mas em ${S.paisNome}, em ${S.ano}, a lei não reconhece casamento entre pessoas do mesmo sexo. O cartório manda viverem juntos; o papel, um dia, pode vir.`, "warn"); return S_(14, 0, 4); }
      par.meta.casado = true; par.meta.casouAos = S.idade; par.rotulo = "Cônjuge"; log("💒 Casaram em três meses. Festa caótica, lua de mel inesquecível.", "love"); return S_(26, 0, -2); } },
    { t: "Pedir mais tempo", i: "⏳", fx: () => { const par = S.rels.find(r => r.vivo && r.kind === "par"); par.rel = clamp(par.rel - 18, 0, 100); log("⏳ Você ganhou silêncio e uma conversa difícil.", "warn"); return S_(-6, 0, 3); } }
  ] });

EV({ id: "golpe-telefonema", min: 20, max: 70, w: 4, icone: "📞", titulo: "É o banco, precisamos confirmar",
  texto: "A ligação é convincente: seu nome, seu saldo, uma senha de seis dígitos.",
  opts: [
    { t: "Passar os dados", i: "🕳️", chance: 0.25, attr: "smarts", dc: 62, drama: (ok) => ok ? "🕳️ Você percebeu no meio da frase e desligou." : "💸 Levaram tudo que tinha na conta em 40 minutos.", fx: () => S_(2, 0, 2), fail: () => ({ ...S_(-16), money: -Math.round(Math.max(S.money, 0) * 0.8) }) },
    { t: "Desligar e ligar para o banco", i: "📵", fx: () => { log("📵 Era golpe. Sua calma salvou seu saldo.", "good"); return S_(3, 0, 4); } }
  ] });

EV({ id: "influencer-comeco", min: 16, max: 32, w: 4, icone: "🎥", titulo: "Um vídeo seu estourou",
  texto: "Novecentas mil visualizações em 48h. Empresas começam a mandar mensagem.",
  cond: (s) => s.fame > 8 || s.flags.viral,
  opts: [
    { t: "Virar criador em tempo integral", i: "📱", chance: 0.5, attr: "smarts", dc: 55, drama: (ok) => ok ? "📱 Em dois anos você vive disso. Contrato, equipe, pautas." : "📉 Você queimou o formato em 40 dias e ficou sem emprego nem audiência.", fx: () => ({ ...S_(18), fame: ri(15, 35), money: ri(30000, 250000), flags: { criador: true } }), fail: () => ({ ...S_(-16), fame: -6 }) },
    { t: "Manter o emprego e gravar à noite", i: "🌙", fx: () => { log("🌙 Você seguiu os dois caminhos. Cansativo, mas seguro.", "warn"); return { ...S_(4, -4, 2), fame: ri(4, 10) }; } }
  ] });
