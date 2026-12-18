/* ============================================================
   9c. Variedade: eventos que mudam a vida a cada partida
   (idade, riqueza, país, traços) + momentos do narrador local
   ============================================================ */

/* ---------------- infância ---------------- */
EV({ id: "achado-moedas", min: 4, max: 12, w: 4, icone: "🪙", titulo: "Brilho na calçada",
  texto: "Moedas caídas no meio da rua. Uma delas parece velha e bonita demais para ser troco.",
  opts: [
    { t: "Pegar tudo e correr", i: "🏃", fx: () => { const v = ri(5, 60); addMoney(v); log(`🪙 Você recolheu ${money(v)} e gastou em ${pick(["balas", "um carrinho", "refrigerante com a turma"])} . A moeda bonita virou chaveiro.`, "money"); return S_(6); } },
    { t: "Entregar na escola", i: "🏫", fx: () => { log("🪙 Você entregou o achado na secretaria. A diretora te chamou no alto-falante: 'cidadania de exemplo'. A escola inteira repetiu seu nome.", "good"); return { ...S_(8), karma: 8, flags: { heroiEscola: true } }; } },
    { t: "Deixar lá e seguir", i: "🚶", fx: () => { log("🪙 Você pisou firme e seguiu. Semana depois, soube que alguém perdeu o dinheiro do almoço. Não foi você — mas também não foi ninguém.", "warn"); return S_(0); } }
  ] });

EV({ id: "vizinho-sabio", min: 6, max: 13, w: 4, icone: "🧓", titulo: "O vizinho do portão",
  texto: "Seu vizinho antigo senta no portão todas as tardes e conta histórias de quando era novo. Desta vez ele te chamou para sentar junto.",
  opts: [
    { t: "Ouvir todas as histórias", i: "👂", fx: () => { const g = hasTrait("sonhador") ? 2 : 1; addStat("smarts", ri(3, 7) * g); log(`🧓 Você ouviu sobre ${pick(["a enchente que levou a ponte", "o time que jogava na rua", "a mulher que abriu a primeira padaria do bairro"])} . Aprendeu mais numa tarde do que em um ano de aula.`, "school"); return { ...S_(6, 0, 5) }; } },
    { t: "Perguntar o segredo da vida dele", i: "❓", fx: () => { log(`🧓 Ele pensou um tempo e disse: "case com quem te deixa rir, trabalhe com quem te respeita e durma cedo". Você guardou aquelas palavras — para a vida toda.`, "love"); return { ...S_(8) }; } },
    { t: "Prometeu voltar amanhã", i: "🔁", fx: () => { log("🧓 Você prometeu voltar. Voltou toda semana por um ano. O vizinho morreu velho e te deixou um binóculo — 'pra ver longe, menino'.", "good"); return { ...S_(10), flags: { amigoVizinho: true } }; } }
  ] });

EV({ id: "gatinho-sumido", min: 5, max: 14, w: 4, icone: "🐈", titulo: "Um borrão no muro",
  texto: "Um gatinho magro te seguiu até em casa e não saiu mais. Mia alto toda vez que você abre a geladeira.",
  opts: [
    { t: "Adotar (esconde dos pais)", i: "🙀", fx: () => { log("🐈 O gato viveu debaixo da cama por três semanas até sua mãe descobrir e se apegar mais que você. Ganhou nome de gente chique: 'Barão'.", "love"); return { ...S_(12), flags: { temGato: true } }; } },
    { t: "Levar para o abrigo", i: "🏠", fx: () => { log("🏠 Você gastou a mesada no abrigo e o gato foi adotado por uma família nova. A tarefa era boa — e a despedida doeu.", "good"); return { ...S_(6), karma: 10 }; } },
    { t: "Ignorar e fechar a porta", i: "🚪", fx: () => { log("🚪 O miado durou três noites e parou. Você não esqueceu o som — e nunca explicou direito para ninguém.", "bad"); return { ...S_(-4), karma: -4 }; } }
  ] });

EV({ id: "feira-dos-pais", min: 8, max: 15, w: 3, cond: (s) => ["pobre", "classe-media"].includes(s.familia), icone: "🧺", titulo: "A feira de sábado",
  texto: "Sua família monta banca na feira. Desta vez te deram uma caixa e disseram: 'vende, é teu'.",
  opts: [
    { t: "Vender com tudo que tem", i: "💪", chance: 0.6, attr: "smarts", dc: 45, drama: (ok) => ok ? "🧺 Você vendeu tudo antes do meio-dia e ganhou a própria comissão. Seu pai te pagou em moedas — e guardou o recibo como troféu." : "🧺 A feira foi morta e sobrou tudo na caixa. Você aprendeu que preço e hora fazem a venda.", fx: () => ({ money: ri(30, 200) * S.custos, ...S_(8, 0, 3) }), fail: () => ({ money: ri(10, 60) * S.custos, ...S_(2, 0, 2) }) },
    { t: "Dividir a banca com a irmã", i: "🤝", fx: () => { log("🧺 Vocês revezaram a banca, riram dos clientes e dividiram o lucro em partes iguais. A irmã lembrou disso aos 40 anos.", "love"); return { ...S_(10), karma: 6 }; } }
  ] });

EV({ id: "intercambio-sonho", min: 12, max: 17, w: 3, cond: (s) => ["confortavel", "rica", "milionaria"].includes(s.familia), icone: "✈️", titulo: "A proposta que muda tudo",
  texto: "A escola abriu intercâmbio e a família pode pagar. Um ano em outro país, estudando morando com uma família anfitriã.",
  opts: [
    { t: "Aceitar e ir", i: "🌍", fx: () => { log("✈️ O intercâmbio te abriu: outro idioma, outra comida, outra versão de você. Voltou com sotaque de ninguém e coração de mundo.", "good"); return { ...S_(20, 4, 12), money: -ri(20000, 90000), flags: { intercambio: true } }; } },
    { t: "Recusar e ficar perto", i: "🏠", fx: () => { log("✈️ Você recusou. Um ano depois, um primo que foi contou que mudou a vida dele. Você ficou com a dúvida — e com a certeza de que escolha também é escolha.", "warn"); return { ...S_(-4), flags: { arrependidoIntercambio: true } }; } }
  ] });

/* ---------------- adolescência ---------------- */
EV({ id: "gala-escola", min: 15, max: 18, w: 3, icone: "🎟️", titulo: "O convite da formatura antecipada",
  texto: "A turma vai fazer uma festa de fim de ano e te convidaram para dividir a organização. Dress code: o que você tiver — e o que for.",
  opts: [
    { t: "Organizar com tudo", i: "🎉", fx: () => { log("🎉 A festa foi sucesso: música, foto compartilhada e a diretoria filmando. Você virou o nome que todo mundo citava.", "good"); return { ...S_(14), flags: { festaEpica: true } }; } },
    { t: "Ir só para dançar", i: "💃", fx: () => { log("🎉 Você dançou até o pé doer e não organizou nada. A festa foi boa; a memória, melhor ainda.", "love"); return S_(10); } },
    { t: "Faltar e estudar", i: "📚", fx: () => { const g = hasTrait("perfeccionista") ? 2 : 1; addStat("smarts", ri(3, 8) * g); log("📚 Você estudou enquanto a festa rolava. A prova veio e você lembrou da festa — e da nota, que valeu mais.", "school"); return { ...S_(0, 0, 6), flags: { notaBoa: true } }; } }
  ] });

EV({ id: "zoacao-revida", min: 12, max: 17, w: 4, icone: "😤", titulo: "A piada que voltará",
  texto: "Um colega fez uma circense sobre você na frente da turma inteira. A sala esperou sua reação — todo mundo esperou.",
  opts: [
    { t: "Responder na mesma moeda", i: "🥊", chance: 0.45, attr: "happy", dc: 50, drama: (ok) => ok ? "🥊 Você devolveu uma resposta melhor que a dele e a sala riu dos dois. A zoação virou brincadeira — e a rivalidade, respeito." : "🥊 A resposta saiu pior que a zoação. Direção da sala, pais chamados, e você passou o resto do ano em advertência.", fx: () => ({ ...S_(6), flags: { rivalidade: true } }), fail: () => ({ ...S_(-10), flags: { advertencia: true } }) },
    { t: "Ignorar com elegância", i: "🕶️", fx: () => { log("🕶️ Você olhou, deu de ombros e continuou. A zoação morreu sem plateia — e quem zoa sozinho vira piada da própria piada.", "good"); return { ...S_(8), flags: { naoSeDeixouLevar: true } }; } },
    { t: "Conversar em particular", i: "🗣️", fx: () => { log("🗣️ Você chamou o colega no corredor e disse o quanto doeu. Ele pediu desculpas de verdade — e virou seu amigo por causa disso.", "love"); return { ...S_(10), karma: 8, flags: { amigoInesperado: true } }; } }
  ] });

EV({ id: "senha-escola", min: 13, max: 18, w: 3, icone: "💻", titulo: "A senha vazada",
  texto: "Você descobriu a senha do sistema da escola por descuido da secretaria. Notas, faltas, tudo — inclusive as dos professores.",
  opts: [
    { t: "Espiar as notas dos outros", i: "👀", chance: 0.4, attr: "smarts", dc: 55, drama: (ok) => ok ? "💻 Você viu tudo e nunca foi pego. A culpa veio de madrugada, e você devolveu a senha no ano seguinte." : "💻 A secretaria cruzou logs e te chamou. Expulsão por dois dias e a senha lacrada com selo oficial.", fx: () => ({ ...S_(-6), flags: { espiao: true } }), fail: () => ({ ...S_(-12), flags: { expulsoDia: true } }) },
    { t: "Entregar para a diretoria", i: "📋", fx: () => { log("📋 Você entregou a senha e apontou o buraco. A escola corrigiu o sistema e te deu um certificado de 'cidadania digital'. Ninguém sabe que foi você.", "good"); return { ...S_(8), karma: 10 }; } },
    { t: "Usar para ajudar um amigo", i: "🤝", fx: () => { log("🤝 Você ajustou uma falta injusta do seu amigo. Ele nunca soube quem arrumou — e você carregou o segredo por anos.", "warn"); return { ...S_(4), karma: 4, flags: { ajudouAmigo: true } }; } }
  ] });

/* ---------------- vida adulta ---------------- */
EV({ id: "voo-overbooking", min: 20, max: 75, w: 3, icone: "✈️", titulo: "Voluntário do voo",
  texto: "A companhia superlotou o voo e ofereceu milhas + dinheiro para quem abre mão do assento e vai no próximo. O próximo é em seis horas.",
  opts: [
    { t: "Aceitar e viajar depois", i: "🎫", fx: () => { const v = ri(800, 4000) * S.custos; addMoney(v); log(`✈️ Você aceitou, ganhou ${money(v)} em milhas e chegou seis horas mais tarde — mas com história para o resto da vida.`, "money"); return { ...S_(4), money: 0 }; } },
    { t: "Recusar e manter o assento", i: "💺", fx: () => { log("✈️ Você manteve o voo e a poltrona. Sem milhas, sem história — e sem reclamação de ninguém.", "warn"); return S_(2); } }
  ] });

EV({ id: "vizinho-famoso", min: 25, max: 70, w: 3, icone: "🌟", titulo: "O vizinho é... ele",
  texto: "O vizinho novo é exatamente o ator/cantor que você assiste escondido. Ele te reconheceu primeiro — e te chamou pelo nome do personagem.",
  opts: [
    { t: "Pedir foto com jeitinho", i: "📸", fx: () => { log("🌟 A foto rendeu story dele: 'vizinho que me reconheceu antes de mim'. A internet amou. Você virou meme por uma semana boa.", "fame"); return { ...S_(10), fame: clamp(S.fame + ri(3, 10), 0, 100) }; } },
    { t: "Fingir que não conhece", i: "🎭", fx: () => { log("🌟 Você fingiu não reconhecer. Ele riu: 'eu também finjo com meus vizinhos'. A vizinhança virou territory neutro — e boa.", "love"); return { ...S_(6), flags: { vizinhoSecreto: true } }; } }
  ] });

EV({ id: "divida-paga-desconhecido", min: 22, max: 55, w: 3, cond: (s) => s.emprestimo && s.money < 5000, icone: "🎁", titulo: "Alguém pagou sua dívida",
  texto: "O banco informou: sua dívida foi quitada por um terceiro. Sem recado, sem nome. Só a sensação de que o mundo foi gentil uma vez.",
  opts: [
    { t: "Investigar quem foi", i: "🔎", fx: () => { log("🔎 Você investigou: um cliente antigo que você ajudou uma vez, anos atrás, sem cobrar nada. Ele soube e resolveu. A bondade tem memória longa.", "love"); return { ...S_(14), flags: { karmaVolta: true } }; } },
    { t: "Aceitar o milagre em silêncio", i: "🙏", fx: () => { log("🙏 Você aceitou o milagre e prometeu-se: um dia, pagar a gentileza de alguém. A dívida é com a vida.", "good"); return { ...S_(10), karma: 8 }; } }
  ] });

EV({ id: "startup-do-amigo", min: 22, max: 42, w: 4, icone: "🚀", titulo: "A ideia do amigo",
  texto: "Seu amigo abriu o notebook numa padaria: 'app que entrega comida caseira de bairro. Preciso de sócio. Você entra com grana e eu entro com as 3 da manhã'.",
  opts: [
    { t: "Entrar com dinheiro", i: "💼", chance: 0.35, attr: "smarts", dc: 55, drama: (ok) => ok ? "🚀 A startup decolou de vez: vocês saíram do zero e foram para o sete dígitos. Seu amigo te chamou de sócio de verdade." : "🚀 A startup morreu na pandemia silenciosa. Você perdeu dinheiro e ganhou uma história que nunca mais sai do bar.", fx: () => ({ money: ri(40000, 900000), ...S_(10, 0, 8) }), fail: () => ({ money: -ri(8000, 60000), ...S_(-8), flags: { quebrouAmigo: true } }) },
    { t: "Ajudar sem entrar", i: "🤝", fx: () => { log("🤝 Você ajudou com conselhos e horas, sem entrar. A startup sobreviveu modesta — e ele te deve o primeiro almoço de cada mês.", "good"); return { ...S_(6), karma: 8 }; } },
    { t: "'Não, obrigado. Padaria é sagrada'", i: "🥖", fx: () => { log("🥖 Você recusou e a padaria continuou sagrada. Amizade intacta, negócio não — e os dois sabem que foi a escolha certa.", "warn"); return { ...S_(2), flags: { padariaSalva: true } }; } }
  ] });

EV({ id: "cacador-de-tesouro", min: 35, max: 85, w: 3, icone: "🏖️", titulo: "Detector de metais",
  texto: "Você comprou um detector de metais por impulso e foi pra praia. O primeiro bipe veio no terceiro metro de areia.",
  opts: [
    { t: "Cavar tudo que bipar", i: "⛏️", chance: 0.4, attr: "happy", dc: 50, drama: (ok) => ok ? "🏖️ Anel de ouro perdido nos anos 90: você devolveu à dona, que te deu metade. Metade de um achado é o melhor achado do ano." : "⛏️ Latas velhas, moedas furadas e um cinto quebrado. O detector encontrou sua ansiedade, não o tesouro.", fx: () => ({ money: ri(5000, 90000), ...S_(10) }), fail: () => ({ ...S_(-2), flags: { caixote: true } }) },
    { t: "Parar e doar o achado", i: "🎁", fx: () => { log("🏖️ O que achou de valor, doou; o que não valia, devolveu à praia. Você virou a lenda do detector honesto do bairro.", "good"); return { ...S_(8), karma: 12 }; } }
  ] });

EV({ id: "reforma-escola", min: 38, max: 60, w: 3, cond: (s) => !!s.job, icone: "🎓", titulo: "A aula que faltou aos 15",
  texto: "A noite abriu turma para adultos: terminou o ensino médio quem sempre quis. A vaga tem seu nome na lista de espera — ou pode ter o seu lugar.",
  opts: [
    { t: "Voltar a estudar de verdade", i: "📚", fx: () => { log("🎓 Você se formou aos 42 com diploma na mão e a turma mais jovem chamando você de 'professor'. Ninguém nunca te viu tão bem.", "school"); return { ...S_(16, 0, 10), flags: { diplomaNoite: true, eduMeio: true } }; } },
    { t: "'Já passei dessa fase'", i: "🙅", fx: () => { log("🙅 Você deixou a vaga para outro. A lista fechou e a fase — se é que passou — ficou. Aprendeu que fase não tem idade.", "warn"); return { ...S_(-6), flags: { vagaPerdida: true } }; } }
  ] });

EV({ id: "heranca-distante", min: 30, max: 85, w: 3, icone: "📜", titulo: "A herança inesperada",
  texto: "Um advogado encontrou seu nome num testamento: um parente distante, que você nunca conheceu, deixou bens — e uma carta pedindo que você visse o mundo com o que vier.",
  opts: [
    { t: "Aceitar e cumprir a carta", i: "🌍", fx: () => { const v = ri(30000, 500000) * S.custos; addMoney(v); log(`📜 Você recebeu ${money(v)} e cumpriu a carta: viajou, visitou lugares que o parente amou e sobrou para doar. A herança virou legado.`, "money"); return { ...S_(14), money: 0, flags: { cumpriuCarta: true } }; } },
    { t: "Doar tudo para um instituto", i: "💝", fx: () => { log("📜 Você doou tudo. O instituto te chamou de 'o herdeiro que virou doador' e seu nome ficou numa placa — sem número, só gratidão.", "love"); return { ...S_(16), karma: 25, flags: { doouHeranca: true } }; } }
  ] });

EV({ id: "celebridade-local", min: 60, max: 95, w: 3, icone: "📰", titulo: "A fama de última hora",
  texto: "Um vídeo seu tocando/costurando/cozinhando o que sempre fez por amor viralizou. A cidade inteira te reconhece na padaria.",
  opts: [
    { t: "Aproveitar e tocar mais", i: "🎶", fx: () => { log("📰 Você virou atração local: eventos, entrevistas e um convite para tocar na festa da cidade. A fama veio tarde — e veio boa.", "fame"); return { ...S_(16), fame: clamp(S.fame + ri(8, 20), 0, 100) }; } },
    { t: "Gravar em casa e só", i: "🏠", fx: () => { log("📰 Você agradeceu, voltou para a sala de casa e continuou fazendo por amor. A fama passou; o ofício ficou.", "love"); return { ...S_(10), flags: { humildeFama: true } }; } }
  ] });

EV({ id: "lição-para-neto", min: 55, max: 95, w: 4, icone: "🧒", titulo: "A pergunta do neto",
  texto: "Seu neto de 8 anos te perguntou sério: 'vovô/vovó, qual foi a maior coisa que você aprendeu na vida?'. A sala ficou em silêncio.",
  opts: [
    { t: "Contar a verdade inteira", i: "💛", fx: () => { log("💛 Você contou sobre perdas, sobre erros e sobre a pessoa que escolheu ser. A criança ouviu como quem recebe um mapa.", "love"); return { ...S_(14), flags: { legacaoFamilia: true } }; } },
    { t: "Escrever num caderno para ele", i: "✍️", fx: () => { log("✍️ Você preencheu um caderno com conselhos, receitas e histórias para ler quando fizer 18. O caderno sobreviveu a você — e isso é imortalidade.", "good"); return { ...S_(12), flags: { cadernoLegado: true } }; } }
  ] });

/* ---------------- flavors de riqueza ---------------- */
EV({ id: "fila-vip", min: 25, max: 90, w: 3, cond: (s) => ["rica", "milionaria"].includes(s.familia), icone: "🛎️", titulo: "Outra fila, outro mundo",
  texto: "No restaurante, a família foi sentada na mesa do fundo sem esperar. Você reparou que a fila da porta existia — e que ninguém dela olhava para dentro.",
  opts: [
    { t: "Convidar alguém da fila", i: "🤝", fx: () => { log("🛎️ Você chamou um funcionário da casa e convidou para a mesa. Ele recusou com um sorriso: 'aqui já é festa'. A mesa rendeu risada diferente.", "love"); return { ...S_(8), karma: 8 }; } },
    { t: "Só aproveitar a poltrona", i: "🛋️", fx: () => { log("🛎️ Você aproveitou a poltrona sem culpa. Nem todo privilégio precisa de culpa — alguns só precisam de gratidão.", "warn"); return S_(4); } }
  ] });

EV({ id: "vaquinha-do-bairro", min: 15, max: 80, w: 3, cond: (s) => s.familia === "pobre", icone: "🫶", titulo: "A vaquinha do bairro",
  texto: "A vizinha teve o fogão queimado. O bairro inteiro fez vaquinha — R$5, R$10, arroz, um dia de trabalho. Ninguém ficou de fora.",
  opts: [
    { t: "Dar o que tem", i: "🪙", fx: () => { const v = Math.max(5, Math.round(S.money * 0.02)); addMoney(-v); log(`🫶 Você deu ${money(v)} e mais um dia de ajuda na obra do fogão novo. A vizinha nomeou o fogão de 'da vaquinha' — e o bairro de família.`, "love"); return { ...S_(10), karma: 12 }; } },
    { t: "Doar trabalho em vez de dinheiro", i: "🔧", fx: () => { log("🫶 Sem dinheiro, você foi trabalhar na reconstrução: carregou, pintou, instalou. O fogão novo tem a sua marca de dedo — e a gratidão também.", "good"); return { ...S_(8), karma: 10 }; } },
    { t: "Passar direto", i: "🚶", fx: () => { log("🫶 Você passou direto. O bairro não comentou — bairros assim não comentam. Mas você comentou consigo.", "bad"); return { ...S_(-6), karma: -8 }; } }
  ] });

/* ---------------- flavors de país ---------------- */
EV({ id: "carnaval-rua", min: 10, max: 70, w: 5, cond: (s) => s.pais === "br", icone: "🎭", titulo: "A rua virou bloco",
  texto: "Carnaval: o bairro inteiro saiu no ritmo. Confete, suor, tamborim e vizinhos que você só vê nesta semana do ano.",
  opts: [
    { t: "Entrar no bloco até cair", i: "🥁", fx: () => { log("🎭 Você dançou até a sola descolar e virou foto de três celulares diferentes. A semana seguinte foi de arrasto — e de orgulho.", "good"); return { ...S_(16, -4), flags: { reiCarnaval: true } }; } },
    { t: "Assistir da cadeira com pipoca", i: "🍿", fx: () => { log("🎭 Você assistiu da calçada com pipoca e julgamento carinhoso. O bloco passou, a pipoca acabou, e a noite foi sua do jeito quieto.", "love"); return S_(6); } },
    { t: "Brincar de mestre-sala", i: "👑", fx: () => { log("🎭 Você se inscreveu como mestre-sala do bloco das crianças e desfilou com a faixa na cabeça. O bairro te carregou no ombro.", "fame"); return { ...S_(18), fame: clamp(S.fame + ri(2, 6), 0, 100), flags: { mestreSala: true } }; } }
  ] });

EV({ id: "sushi-estreia", min: 15, max: 80, w: 4, cond: (s) => s.pais === "jp", icone: "🍣", titulo: "O rodízio novo da cidade",
  texto: "Abriu o primeiro rodízio de verdade da sua cidade. A fila dobrava o quarteirão e meio bairro te chamava de 'ousado'.",
  opts: [
    { t: "Entrar na fila e ir com tudo", i: "🥢", fx: () => { log("🍣 Você comeu com técnica e respeito — atum, salmão, e o tamago que divide opiniões. Virou guia informal do rodízio para todo visitante.", "good"); return { ...S_(10), flags: { guiaSushi: true } }; } },
    { t: "Pedir só o básico", i: "🍙", fx: () => { log("🍙 Você pediu onigiri e missô e saiu satisfeito. Nem todo ousado precisa de vinte pratos — alguns só de um.", "love"); return S_(4); } }
  ] });

EV({ id: "stadion-alemanha", min: 18, max: 75, w: 4, cond: (s) => s.pais === "de", icone: "⚽", titulo: "O estádio a pé",
  texto: "Domingo: o estádio lota e a cidade inteira vai a pé, com cerveja no copo plástico e cachorros de pelúcia. Seu time precisa de você na arquibancada.",
  opts: [
    { t: "Ir com a turma de sempre", i: "🍺", fx: () => { log("⚽ Você cantou com a curva, chutou a rede com o pé e perdeu a voz no hino. O time ganhou; você ficou rouco por dois dias.", "good"); return { ...S_(14, -2), flags: { torcidaFixa: true } }; } },
    { t: "Ver de casa no telão do bar", i: "📺", fx: () => { log("⚽ Você viu no bar com metade da cidade e pagou a rodada de quem ergueu o copo. O gol saiu no fim e a mesa veio abaixo.", "love"); return S_(8); } }
  ] });

EV({ id: "fiado-do-comercio", min: 20, max: 80, w: 3, cond: (s) => s.pais === "br" || s.pais === "mx", icone: "📒", titulo: "O caderninho do fiado",
  texto: "A mercearia do esquina anota suas compras num caderninho. 'Quando der', você diz — e o caderninho cresce junto com a sua vida.",
  opts: [
    { t: "Pagar tudo de uma vez", i: "💵", fx: () => { log("📒 Você pagou o caderninho inteiro numa sexta-feira e pediu um caderno novo em folha. O dono disse: 'você é dos raros'. E era.", "good"); return { ...S_(8), karma: 10, flags: { fiadoPago: true } }; } },
    { t: "Continuar rolando para frente", i: "🔄", fx: () => { log("📒 O caderninho rolou mais um mês. A relação é de confiança — e a confiança também é uma moeda, só que mais lenta.", "warn"); return S_(2); } }
  ] });

/* ---------------- flavors de traços ---------------- */
EV({ id: "desafio-sonhador", min: 16, max: 70, w: 3, cond: (s) => s.tracos.includes("sonhador"), icone: "🌙", titulo: "O plano que só existe na sua cabeça",
  texto: "Você passou a noite construindo um plano inteiro: cidade nova, ofício novo, vida nova. De manhã, o plano ainda está lá — e a pergunta também.",
  opts: [
    { t: "Executar um passo hoje", i: "👣", fx: () => { log("🌙 Você executou o primeiro passo: uma pesquisa, uma ligação, uma matrícula. O sonho deixou de ser pesadelo de acordado e virou lista.", "good"); return { ...S_(10, 0, 4), flags: { sonhadorAgiu: true } }; } },
    { t: "Deixar o plano te consumir", i: "🕳️", fx: () => { log("🌙 O plano ocupou a cabeça inteira e nada foi feito. Sonhador sem ação é artista sem galeria.", "bad"); return { ...S_(-8), flags: { sonhoPreso: true } }; } }
  ] });

EV({ id: "competitivo-jogo", min: 10, max: 80, w: 3, cond: (s) => s.tracos.includes("competitivo"), icone: "🏆", titulo: "O jogo que virou guerra",
  texto: "Era só um jogo de tabuleiro entre amigos. Três horas depois, ninguém fala sobre dinheiro — mas todos falam sobre você.",
  opts: [
    { t: "Ganhar com elegância", i: "🤵", fx: () => { log("🏆 Você ganhou e ainda pagou a rodada. 'Perdedores elegantes são raros', disse o amigo — e o jogo voltou a ser jogo.", "good"); return { ...S_(8), flags: { eleganteVitoria: true } }; } },
    { t: "Ganar custando a amizade", i: "😈", fx: () => { log("🏆 Você ganhou tudo e ninguém chamou para jogar de novo. A vitória ficou solitária — e ela pesa mais que a derrota.", "bad"); return { ...S_(-6), flags: { amigoPerdido: true } }; } }
  ] });

/* ============================================================
   Momentos do narrador local (offline) — usados quando a IA
   não está configurada ou falha. Cada um é um mini-evento.
   ============================================================ */
DATA.momentosLocais = [
  { icone: "🌌", titulo: "A noite das estrelas", texto: "Você saiu de casa só para ver o céu. Desta vez ele estava limpo — e imenso. Uma estrela cadente passou rápido demais para você pedir algo.", opts: [ { t: "Pedir algo em silêncio", i: "✨", fx: () => { log("✨ Você pediu. Não sabe o quê — só sentiu que pedir já era o pedido. A noite te devolveu calma.", "love"); return { stats: { happy: 8 } }; } }, { t: "Fotografar e mandar para quem importa", i: "📸", fx: () => { log("📸 Você mandou a foto sem legenda. A resposta chegou em dois minutos: 'lembra quando a gente ria junto?'. Lembra.", "love"); return { stats: { happy: 6 } }; } } ] },
  { icone: "✉️", titulo: "A carta sem remetente", texto: "No seu correio: uma carta bonita, sem carimbo de volta e sem assinatura. Diz apenas que você merece tudo de bom que está por vir.", opts: [ { t: "Acreditar na carta", i: "💌", fx: () => { log("💌 Você guardou a carta na gaveta dos importantes. A partir daquele dia, os dias pareceram menos pesados.", "good"); return { stats: { happy: 7 } }; } }, { t: "Responder escrevendo outra", i: "✍️", fx: () => { log("✍️ Você escreveu a sua própria carta e leu em voz alta na sala. A sala ficou em silêncio — do tipo bom.", "love"); return { stats: { happy: 5, smarts: 3 } }; } } ] },
  { icone: "📦", titulo: "A caixa do sótão", texto: "Você abriu uma caixa de infância: brinquedos quebrados, fotos desbotadas, um cheiro que não existe mais em lugar nenhum.", opts: [ { t: "Reviver tudo sozinho", i: "🕰️", fx: () => { log("📦 Você se sentou no chão e viveu cada objeto por dez minutos. Levou uma tarde inteira e voltou com a infância inteira de volta.", "love"); return { stats: { happy: 9 } }; } }, { t: "Chamar a família", i: "👨‍👩‍👧", fx: () => { log("📦 A família veio, brigou sobre quem era quem e riu até doer. A caixa virou evento — e evento virou memória.", "love"); return { stats: { happy: 12 } }; } } ] },
  { icone: "🎵", titulo: "A música do elevador", texto: "Tocou aquela música — a que toca sem você pedir permissão — e seus pés decidiram antes da sua cabeça.", opts: [ { t: "Dançar no meio da rua", i: "💃", fx: () => { log("🎵 Você dançou no meio da calçada. Um turista filmou. O vídeo tem 3 views — e uma delas é sua.", "good"); return { stats: { happy: 8 } }; } }, { t: "Deixar tocar e seguir", i: "🚶", fx: () => { log("🎵 Você sorriu por dentro e seguiu o passo. Algumas festas a gente só faz de dentro.", "love"); return { stats: { happy: 4 } }; } } ] },
  { icone: "🐕", titulo: "O cachorro da vizinha", texto: "O cachorro da vizinha fugiu do portão e escolheu você. Ele sentou na sua frente, abanando o rabo como se soubesse alguma coisa.", opts: [ { t: "Levar de volta e ficar", i: "🏡", fx: () => { log("🐕 Você levou o cachorro de volta e a vizinha te agradeceu com pão na chapa. A amizade do portão cresceu.", "love"); return { stats: { happy: 8 } }; } }, { t: "Adotar (com autorização)", i: "🐾", fx: () => { log("🐾 Com autorização, o cachorro ficou. Ganhou nome de gente séria e virou chefe da casa.", "love"); return { stats: { happy: 14 }, flags: { adotouCachorro: true } }; } } ] },
  { icone: "🌧️", titulo: "A chuva que prendeu você", texto: "A chuva caiu do nada e te prendeu num ponto de ônibus desconhecido. Uma senhora ao seu lado ofereceu guarda-chuva e opinião.", opts: [ { t: "Conversar com a senhora", i: "☂️", fx: () => { log("🌧️ A senhora contou a vida inteira — e a sua, sem você contar. Chuva prende em lugar bom.", "love"); return { stats: { happy: 6, smarts: 4 } }; } }, { t: "Agradecer e seguir molhado", i: "🚶", fx: () => { log("🌧️ Você agradeceu e correu na chuva. Chegou em casa encharcado e estranhamente feliz.", "good"); return { stats: { happy: 5, health: -2 } }; } } ] },
  { icone: "🪞", titulo: "O espelho da manhã", texto: "Você se olhou no espelho da manhã e, por um segundo, gostou do que viu. O segundo virou cinco. Os cinco viraram um pensamento: 'cuidar de mim funciona'.", opts: [ { t: "Transformar em rotina", i: "🌅", fx: () => { log("🪞 Você transformou o olhar em rotina: água, sol e um pouco de silêncio. A rotina te devolveu em dobro.", "good"); return { stats: { health: 5, happy: 6 } }; } }, { t: "Só aproveitar o momento", i: "😌", fx: () => { log("🪞 Você aproveitou os cinco segundos sem prometer nada a eles. Alguns milagres são curtos — e valem.", "love"); return { stats: { happy: 4 } }; } } ] },
  { icone: "🎂", titulo: "O bolo esquecido", texto: "Alguém esqueceu seu aniversário e mandou bolo mesmo assim — sem vela, sem mensagem certa, só um bolo e 'feliz, feliz'.", opts: [ { t: "Perdoar com bolo", i: "🍰", fx: () => { log("🎂 Você comeu o bolo e perdoou. Aniversário é dia; gente é gente. O bolo estava bom.", "love"); return { stats: { happy: 6 } }; } }, { t: "Fazer sua própria festa", i: "🥳", fx: () => { log("🎂 Você fez sua própria festa: bolinho de vela, música alta e a turma que apareceu. Ninguém precisa lembrar a data — basta estar aqui.", "good"); return { stats: { happy: 10 } }; } } ] },
  { icone: "📚", titulo: "O livro perdido", texto: "Você reencontrou um livro que perdeu há anos. Dentro, um bilhete que você mesmo escreveu e esqueceu.", opts: [ { t: "Reler o bilhete", i: "🔖", fx: () => { log("📚 O bilhete dizia o que você queria ser. Você releu, guardou no bolso e seguiu tentando ser.", "love"); return { stats: { happy: 6, smarts: 4 } }; } }, { t: "Reler o livro inteiro", i: "📖", fx: () => { log("📚 Você releu o livro e descobriu que ele não mudou — você é outro leitor. Isso é a melhor surpresa que um livro dá.", "school"); return { stats: { smarts: 8, happy: 4 } }; } } ] },
  { icone: "🚪", titulo: "A porta nova", texto: "Você passou anos pensando em trocar de casa, de cidade, de vida. Desta vez a porta apareceu: um lugar simples, barato e com janela para o sol da manhã.", opts: [ { t: "Visitar o lugar", i: "🔑", fx: () => { log("🚪 Você visitou, andou no quarteirão e imaginou a rotina nova. A rotina imaginada parecia leve — e leve testada é metade do caminho.", "good"); return { stats: { happy: 7 } }; } }, { t: "Deixar para depois", i: "⏳", fx: () => { log("🚪 Você deixou para depois. O 'depois' é um país distante — mas a porta continua de pé, esperando você decidir.", "warn"); return { stats: { happy: -2 } }; } } ] }
];