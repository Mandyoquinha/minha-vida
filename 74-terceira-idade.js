/* ============================================================
   74. Terceira idade e marcos que faltavam: os 25, os 50 e os 75
   anos; clube da melhor idade, netos, memória que falha devagar,
   a casa de sempre, as últimas vezes e as memórias escritas.
   ============================================================ */

/* ---------------- marcos extras: 25, 50 e 75 ---------------- */
function evMarcosExtras() {
  if (S.idade === 25 && !flag("marco25Feito")) {
    flag("marco25Feito", true);
    return {
      id: "marco25", icone: "🌗", titulo: "Vinte e cinco anos",
      texto: () => `Os 25 chegam com uma pergunta nova: <b>a metade da juventude já foi — e o resto da vida é seu de verdade</b>. ${pick(["A adolescência ficou longe; a adulto inteiro começou.", "Você já não é novo demais nem velho demais: é o ponto exato em que dá para tudo."])}`,
      opts: [
        { t: "Fazer as pazes com a vida que existe", i: "🤝", fx: () => {
            addStat("happy", ri(5, 10)); addStat("smarts", ri(2, 5));
            log(`🌗 Aos 25, você aceitou ${pick(["a própria idade sem brigar", "que a vida não é um rascunho", "que dá para recomeçar quantas vezes quiser"])}. ${pick(["Metade da juventude: tempo de construir o resto com calma."])}`, "good");
            return { stats: {} };
          } },
        { t: "Fazer o maior plano da vida", i: "🗺️", fx: () => {
            addStat("smarts", ri(4, 9)); addStat("happy", ri(2, 6));
            log(`🗺️ Aos 25 você riscou o primeiro plano grande: ${pick(["casa própria", "carreira virada de página", "viagem que nunca saiu no orçamento"])}. ${pick(["Plano aos 25 é semente aos 30.", "Ambição com data é diferente de sonho sem fim."])}`, "school");
            return { stats: {} };
          } }
      ]
    };
  }
  if (S.idade === 50 && !flag("marco50Feito")) {
    flag("marco50Feito", true);
    return {
      id: "marco50", icone: "🌇", titulo: "Cinquenta anos — a meio-caminho que você escolheu",
      texto: () => `Meia centena. ${pick(["O corpo avisou com juros o que a juventude escondeu de graça.", "Os filhos cresceram ou estão crescendo.", "O espelho conta outra história — e você decide qual ouvir."])} Aos 50, a pergunta muda de "o que vou ser?" para <b>"o que já fui e o que ainda posso ser?"</b>`,
      opts: [
        { t: "Celebrar tudo que construiu", i: "🥂", fx: () => {
            pay(Math.min(Math.max(S.money * 0.03, 800), 40000));
            addStat("happy", ri(8, 14));
            log(`🥂 Aos 50 você brindou a própria história: ${pick(["jantar com quem fez a jornada valer a pena", "festa com netos e filhos", "brinde silencioso para o eu de 25"])} . Metade da vida — e inteira.`, "love");
            return { stats: {} };
          } },
        { t: "Perguntar-se o que falta", i: "🧭", fx: () => {
            addStat("smarts", ri(3, 8)); addStat("happy", ri(2, 6));
            log(`🧭 Aos 50 você fez a contabilidade honesta: ${pick(["o que deixou pra depois e dá tempo", "o que nunca vai querer deixar", "o que largou novo demais para entender"])} . Meia idade é a hora certa da verdade.`, "school");
            return { stats: {} };
          } },
        { t: "Virar a página sem drama", i: "📖", fx: () => {
            addStat("happy", ri(3, 7)); addStat("health", ri(1, 4));
            log(`📖 Aos 50 você simplesmente seguiu a vida: ${pick(["sem crise, sem drama, sem retrospectiva dramática", "acordou decidido de que estava bem", "trocou o rumo em silêncio"])} . Meia idade também se passa em paz.`, "good");
            return { stats: {} };
          } }
      ]
    };
  }
  if (S.idade === 75 && !flag("marco75Feito")) {
    flag("marco75Feito", true);
    return {
      id: "marco75", icone: "🌕", titulo: "Setenta e cinco anos — a montanha vista de cima",
      texto: () => `75 anos. ${pick(["O corpo pesa mais que a memória — e a memória pesa mais que o corpo.", "As contas da vida começam a fechar em algum lugar.", "Você já viu de tudo: guerra ou paz, internet ou discada, filho ou neto."])} De cima, a montanha parece menor do que de baixo.`,
      opts: [
        { t: "Gratidão pelo percurso inteiro", i: "🙏", fx: () => {
            addStat("happy", ri(8, 15)); S.karma = clamp((S.karma || 50) + 3, 0, 100);
            log(`🙏 Aos 75 você agradeceu: ${pick(["por cada pessoa que ficou", "por cada queda que virou chão", "pela vida inteira, sem asterisco"])} . A montanha vista de cima é gentil.`, "love");
            return { stats: {} };
          } },
        { t: "Contar histórias para quem chegar perto", i: "🗣️", fx: () => {
            addStat("happy", ri(6, 12)); addStat("smarts", ri(1, 4)); S.fame = clamp((S.fame || 0) + 2, 0, 100);
            log(`🗣️ Aos 75 você virou arquivo vivo: ${pick(["histórias de época contadas com detalhe", "lições de vida com cheiro de fogão de lenha", "memórias que ninguém gravou — até você contar"])} . Quem conta, continua vivo.`, "fame");
            return { stats: {} };
          } }
      ]
    };
  }
  return null;
}

/* ---------------- terceira idade: eventos do dia a dia ---------------- */
function evNetosVisita() {
  const netos = (S.rels || []).filter(r => r.vivo && r.kind === "neto");
  if (!netos.length || S.idade < 55 || !chance(0.22)) return null;
  const n = pick(netos);
  const nm = nomeCurto(n);
  return {
    id: "dyn_netos_" + S.ano, icone: "👶", titulo: nm + " veio visitar",
    texto: () => `<b>${esc(nm)}</b> ${pick(["chegou com os olhos arregalados de quem vê o mundo pela primeira vez", "ligou do nada — só para perguntar se você está bem", "veio com os pais e exigiu conhecer o porão, a garagem e o quintal"])} . A terceira idade tem visitas que valem todas as dores nas costas.`,
    opts: [
      { t: "Passar o dia inteiro com a criança", i: "🎠", fx: () => {
          addStat("happy", ri(8, 16)); n.rel = clamp((n.rel || 50) + ri(6, 12), 0, 100);
          addStat("health", ri(0, 3));
          log(`🎠 Você perdeu um dia inteiro com ${esc(nm)}: ${pick(["contos de herói inventados na hora", "jogo de esconde-esconde que doeu o joelho", "aprender o nome das plantas do quintal"])} . Felicidade com dor de costas é o melhor tipo.`, "love");
          return { stats: {} };
        } },
        { t: "Dar o presente que guardou para a ocasião", i: "🎁", fx: () => {
            const v = Math.round(ri(100, 1500) * S.custos);
            const pagou = pay(v);
            if (pagou) { addStat("happy", ri(4, 9)); n.rel = clamp((n.rel || 50) + ri(4, 8), 0, 100); }
            else addStat("happy", ri(1, 4));
            log(`🎁 Presente para ${esc(nm)}: ${pagou ? money(v) + " e um beijo com estalinho" : "sem orçamento desta vez — mas o abraço saiu de graça"} . Avô/avó também é cargo.`, "love");
            return { stats: {} };
          } },
        { t: "Contar a própria infância para a criança", i: "🕰️", fx: () => {
            addStat("happy", ri(5, 10)); n.rel = clamp((n.rel || 50) + ri(3, 7), 0, 100);
            log(`🕰️ Você contou a ${esc(nm)} como era a sua infância: ${pick(["a casa sem internet", "o brinquedo que era graveto", "o medo que era escuro"])} . A criança achou tudo antigo — e você, jovem de novo.`, "love");
            return { stats: {} };
          } }
    ]
  };
}

function evMemoriaFalha() {
  if (S.idade < 66 || !chance(0.16)) return null;
  return {
    id: "dyn_memoria_" + S.ano, icone: "🧠", titulo: "A memória falhando devagar",
    texto: () => `Essa semana a memória te pregou peças: ${pick(["você esqueceu onde guardou os óculos — e estava de óculos na cabeça", "o nome de alguém que você chama todo dia", "a senha do banco três vezes seguidas", "se jantou ou não — a geladeira disse que não"])} . Pequenos furos. ${pick(["Todo mundo tem. Só que agora os seus ficam mais frequentes.", "A cabeça é músculo como qualquer outro — e às vezes pede exame."])}`,
    opts: [
      { t: "Ir ao médico fazer os exames", i: "🩺", fx: () => {
          const v = Math.round(ri(200, 2500) * S.custos);
          pay(v);
          if (chance(0.6)) { addStat("health", ri(2, 6)); addStat("happy", ri(2, 5)); log(`🩺 Os exames vieram bons: ${pick(["a memória é só cansaço", "vitamina baixa, fácil de corrigir", "sono ruim, não esquecimento"])} . Você dormiu tranquilo — e o corpo agradeceu.`, "good"); }
          else { addStat("health", -ri(2, 5)); addStat("happy", -ri(3, 7)); log(`🩺 O médico achou ${pick(["sinais do início de algo", "pressão alta que confunde a cabeça", "cansaço que precisa de cuidado"])} e receou tratamento. ${pick(["Dói ouvir — mas tratar é melhor que ignorar.", "O aviso cedo é presente disfarçado."])}`, "warn"); }
          return { stats: {} };
        } },
      { t: "Rir dos próprios furos e seguir", i: "😅", fx: () => {
          addStat("happy", ri(2, 6));
          log(`😅 Você riu dos buracos da memória: ${pick(["esquecer é o preço de ter vivido tanto", "cada furo é uma história engraçada depois", "caderno de anotações virou melhor amigo"])} . Rir de si mesmo é saúde de graça.`, "good");
          return { stats: {} };
        } },
      { t: "Ter medo e guardar para si", i: "🌑", fx: () => {
          addStat("happy", -ri(4, 9));
          registrarEco("🧠", "guardou sozinho o medo dos esquecimentos em " + S.ano, "ruim");
          log(`🌑 Você guardou o medo dos furos de memória sozinho, sem contar a ninguém. ${pick(["Medo calado cresce no escuro.", "Compartilhar o medo é dividi-lo."])}`, "bad");
          return { stats: {} };
        } }
    ]
  };
}

function evCasaDeSempre() {
  if (S.idade < 58 || !chance(0.14)) return null;
  return {
    id: "dyn_casa_" + S.ano, icone: "🏚️", titulo: "A casa de sempre",
    texto: () => `Você passou em frente à casa onde morou por tanto tempo que ela virou parte do seu corpo: ${pick(["o portão que rangia no mesmo tom", "a marca de altura das crianças na porta", "o pé de árvore que você plantou e esqueceu que existia"])} . A casa ainda está lá — ou quase.`,
    opts: [
      { t: "Entrar e visitar quem ficou", i: "🚪", fx: () => {
          addStat("happy", ri(5, 11));
          log(`🚪 Você entrou na casa de sempre: ${pick(["cheiro de quarto fechado e memória", "poeira que mexeu nostalgia", "vizinho que reconheceu seu passo na escada"])} . Casa guarda o que a gente viveu — e devolve com juros.`, "love");
          return { stats: {} };
        } },
        { t: "Seguir em frente sem olhar para trás", i: "🚶", fx: () => {
            addStat("happy", ri(1, 4)); addStat("smarts", ri(1, 3));
            log(`🚶 Você passou direto. ${pick(["Lugar fica no lugar; memória vai com a gente.", "Nostalgia é visita — e visita tem hora."])}`, "warn");
            return { stats: {} };
          } },
        { t: "Perguntar se dá para comprar de volta", i: "💰", fx: () => {
            const v = Math.round(ri(20000, 300000) * S.custos);
            if (S.money >= v && chance(0.4)) {
              pay(v); addStat("happy", ri(10, 20));
              log(`🏡 Você comprou a casa de sempre de volta por ${money(v)}. ${pick(["Dormir no mesmo quarto é dormir na própria história.", "Casa que a gente compra de volta é tempo que a gente resgata."])}`, "love");
            } else {
              addStat("happy", -ri(2, 6));
              log(`💰 A casa de sempre ${pick(["tinha outro dono agora", "não estava à venda", "custava mais que a vida inteira permite"])} . ${pick(["Lugar perdido é luto pequeno.", "Tem porta que só abre uma vez."])}`, "warn");
            }
            return { stats: {} };
          } }
    ]
  };
}

function evClubeDaTerceiraIdade() {
  if (S.idade < 60 || !chance(0.18)) return null;
  return {
    id: "dyn_clube_" + S.ano, icone: "🃏", titulo: "O clube da terceira idade",
    texto: () => `No parque, o grupo da terceira idade ${pick(["joga cartas todas as manhãs", "faz alongamento com música", "reclama do governo em coro"])} e notou a sua falta. Convite implícito: ${pick(["entra para o grupo", "vira lenda das histórias", "aprende as regras do jogo da casa"])} .`,
    opts: [
      { t: "Entrar de vez para o grupo", i: "🎴", fx: () => {
          addStat("happy", ri(6, 12)); addStat("health", ri(1, 4));
          const novo = novoAmigo(); novo.idade = S.idade + ri(-8, 8); novo.rel = 60; S.rels.push(novo);
          log(`🎴 Você entrou para o grupo: ${pick(["baralho todas as terças", "ginástica das sete", "café com pão de queijo depois do jogo"])} . Amigo novo depois dos 60 é planta que dá flor rápido.`, "love");
          return { stats: {} };
        } },
        { t: "Visitar de longe, sem virar fixo", i: "👋", fx: () => {
            addStat("happy", ri(2, 6));
            log(`👋 Você passou no clube, conversou, mas manteve a liberdade de não pertencer a horário fixo. ${pick(["Terceira idade também é escolher a própria rotina.", "Pertencer um pouco é melhor que não pertencer."])}`, "good");
            return { stats: {} };
          } },
        { t: "Recusar: sua paz é sagrada agora", i: "🧘", fx: () => {
            addStat("happy", ri(3, 7)); addStat("health", ri(1, 3));
            log(`🧘 Você recusou o clube e ganhou as manhãs só suas: ${pick(["café na varanda", "silêncio escolhido", "livro e passado"])} . Sossego também é conquista — e às vezes a melhor.`, "good");
            return { stats: {} };
          } }
    ]
  };
}

function evUltimaVez() {
  if (S.idade < 70 || !chance(0.13)) return null;
  const cenas = [
    { i: "🏖️", o: "a última vez na praia", t: () => `Você foi à praia pela última vez — ou ao menos é isso que o coração sabe. ${pick(["A água estava fria como sempre", "A areia entrou em todos os lugares", "Você ficou mais tempo na sombra do que no mar"])} .` },
    { i: "🎂", o: "o último bolo de aniversário que fez", t: () => `O bolo de aniversário deste ano foi o último que você fez — ou o último que lembra de ter feito. ${pick(["As velas apagaram sozinhas", "Alguém soprou por você", "O gosto de açúcar é memória eterna"])} .` },
    { i: "🚶", o: "a última caminhada sem ajuda", t: () => `A última caminhada sem apoio: ${pick(["o mesmo parque de sempre", "o mesmo ritmo de antes", "sem precisar de ninguém por perto"])} . O corpo avisou baixinho — e você ouviu.` },
    { i: "📺", o: "a última vez que assistiu tudo sozinho", t: () => `A última maratona sozinho no sofá: ${pick(["série antiga que conhece de cor", "telejornal da noite", "filme que já viu dez vezes"])} . Companhia antiga, tela antiga, você antigo.` }
  ];
  const c = pick(cenas);
  return {
    id: "dyn_ult_" + S.ano, icone: c.i, titulo: c.o.charAt(0).toUpperCase() + c.o.slice(1),
    texto: () => `${c.i} ${c.t()} As últimas vezes não pedem licença — chegam como qualquer tarde e viram memória pesada depois.`,
    opts: [
      { t: "Gravar o momento na memória com carinho", i: "💛", fx: () => {
          addStat("happy", ri(5, 10));
          log(`💛 Você guardou ${c.o} como relíquia: ${pick(["olhou demorado", "sentiu gratidão", "fez das últimas algo primeiro"])} . As últimas vezes são as que a gente mais vive.`, "love");
          return { stats: {} };
        } },
        { t: "Comemorar como se fosse a primeira", i: "🎉", fx: () => {
            addStat("happy", ri(6, 12));
            log(`🎉 Você tratou ${c.o} como estreia: ${pick(["riso alto", "foto para o álbum", "brinde com quem chegou perto"])} . Última vez também pode ser festa — e não luto.`, "love");
            return { stats: {} };
          } },
        { t: "Deixar passar sem drama", i: "🍃", fx: () => {
            addStat("happy", ri(2, 5));
            log(`🍃 ${c.o} passou e você deixou passar. ${pick(["Tempo também se despede em silêncio.", "Nem tudo precisa de cerimônia — nem de lágrima."])}`, "warn");
            return { stats: {} };
          } }
    ]
  };
}

function evMemoriasEscritas() {
  if (S.idade < 72 || !chance(0.14)) return null;
  return {
    id: "dyn_memesc_" + S.ano, icone: "✍️", titulo: "As memórias pedem para sair",
    texto: () => `As memórias bateram à porta: ${pick(["histórias que ninguém gravou", "nomes que só você conhece", "a versão inteira da sua família, em primeira mão"])} . Escrever não é vaidade — é impedir que o arquivo humano se perca.`,
    opts: [
      { t: "Escrever as memórias para os descendentes", i: "📜", fx: () => {
          addStat("happy", ri(5, 10)); addStat("smarts", ri(1, 4));
          if (typeof escreverCarta === "function") escreverCarta("generacao");
          log(`📜 Você escreveu as memórias: ${pick(["caderno inteiro à mão", "ditado para alguém anotar", "gravado em áudio simples"])} . Arquivo vivo entregue — e a geração futura agradece.`, "love");
          return { stats: {} };
        } },
        { t: "Contar de oral para a família reunida", i: "🗣️", fx: () => {
            addStat("happy", ri(6, 12));
            log(`🗣️ Rodada de memória em família: você contou, eles ouviram, ${pick(["alguém chorou", "alguém riu de você", "alguém gravou no celular sem pedir"])} . História viva vale mais que qualquer documento.`, "love");
            return { stats: {} };
          } },
        { t: "Guardar — talvez amanhã", i: "🗄️", fx: () => {
            addStat("happy", ri(0, 3));
            registrarEco("✍️", "guardou as memórias para 'amanhã' em " + S.ano, "ruim");
            log(`🗄️ Você guardou as memórias para depois. ${pick(["Amanhã é o lugar onde as histórias moram.", "Escrita que espera é memória que envelhece."])}`, "warn");
            return { stats: {} };
          } }
    ]
  };
}

function evTerceiraIdade() {
  return evNetosVisita() || evMemoriaFalha() || evCasaDeSempre() || evClubeDaTerceiraIdade() || evUltimaVez() || evMemoriasEscritas();
}

/* ---------------- tick da terceira idade ---------------- */
function idadeTerceiraTick() {
  if (S.idade < 60) return;
  /* aposentadoria com pensão crescendo devagar */
  if (S.aposentado && S.pensao) {
    if (chance(0.3)) { S.pensao = Math.round(S.pensao * (1 + 0.02 * S.custos)); }
  }
  /* visitas de netos geram alegrias pequenas */
  const netos = (S.rels || []).filter(r => r.vivo && r.kind === "neto");
  if (netos.length && chance(0.25)) {
    addStat("happy", ri(1, 4));
    log(`👵👴 ${pick(["Neto ligou só para dizer oi", "Neto desenhou um boneco com traço de você", "Neto apareceu de surpresa com doce da vó"])} — pequena alegria de avô, grande alegria de vida.`, "love");
  }
}