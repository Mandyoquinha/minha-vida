/* ============================================================
   68. Mundo vivo: custo de guerra e ditadura para quem não governa,
   eventos de bairro amarrados à época real, pandemia, cidade com
   vida própria (casamentos, nascimentos, fofocas fora da tela) e
   corpo que muda (dor crônica e deficiências adquiridas).
   ============================================================ */

/* ---------------- guerras reais por país ----------------
   fatos históricos: FEB na Itália (1942-45), frente lusitana na PGM,
   guerra colonial portuguesa (1961-74), PGM, Segunda Guerra,
   Vietnã, Revolução Mexicana, guerra da Coreia, guerra civil da Nigéria (Biafra). */
DATA.guerras = {
  br: [{ de: 1942, ate: 1945, nome: "Segunda Guerra Mundial — o Brasil envia a FEB para lutar na Itália" }],
  pt: [
    { de: 1916, ate: 1918, nome: "Primeira Guerra Mundial — Portugal manda tropas para a frente ocidental" },
    { de: 1961, ate: 1974, nome: "guerra colonial ultramarina — mais de uma década de serviço militar obrigatório e baixas" }
  ],
  us: [
    { de: 1917, ate: 1918, nome: "Primeira Guerra Mundial" },
    { de: 1941, ate: 1945, nome: "Segunda Guerra Mundial" },
    { de: 1955, ate: 1975, nome: "guerra do Vietnã" }
  ],
  de: [
    { de: 1914, ate: 1918, nome: "Primeira Guerra Mundial" },
    { de: 1939, ate: 1945, nome: "Segunda Guerra Mundial" }
  ],
  jp: [{ de: 1937, ate: 1945, nome: "Segunda Guerra Mundial no Pacífico" }],
  mx: [
    { de: 1910, ate: 1920, nome: "Revolução Mexicana" },
    { de: 1942, ate: 1944, nome: "Segunda Guerra Mundial — o México envia o Esquadrão 201" }
  ],
  kr: [{ de: 1950, ate: 1953, nome: "guerra da Coreia" }],
  ng: [{ de: 1967, ate: 1970, nome: "guerra civil — a tentativa de secessão da Biafra" }]
};
DATA.pandemia = { de: 2020, ate: 2022, nome: "pandemia global — lockdowns, máscaras, filas de hospital e o mundo parado" };

function guerraAtual() {
  const g = DATA.guerras[S.pais] || [];
  return g.find(x => S.ano >= x.de && S.ano <= x.ate) || null;
}
function pandemiaAtiva() { return S.ano >= DATA.pandemia.de && S.ano <= DATA.pandemia.ate; }

/* ---------------- alistamento e guerra ---------------- */
function evAlistamento() {
  const g = guerraAtual();
  if (!g || S.idade < 18 || S.idade > 32 || flag("veterano") || S.prisao || !chance(0.55)) return null;
  const homem = S.genero === "m";
  return {
    id: "dyn_alistamento_" + S.ano, icone: "🪖", titulo: "A guerra chegou até você",
    texto: () => `${esc(g.nome)}. ${homem ? "A carta do recrutador chegou com o café da manhã: sua assinatura vale tanto quanto a de qualquer outro homem do país." : "A guerra não perguntou seu gênero: há lugar para enfermeiras, costureiras de uniforme, radio-telegrafistas — e para quem quiser ir de qualquer jeito."}`,
    opts: [
      { t: "Peticionar / se alistar", i: "🎖️", fx: () => {
          flag("veterano", true);
          const ferido = chance(0.4);
          addStat("health", ferido ? -ri(10, 18) : -ri(3, 8));
          addStat("happy", ferido ? -ri(5, 12) : ri(-4, 6));
          S.karma = clamp((S.karma || 50) + 3, 0, 100);
          log(`🎖️ Você foi para a guerra (${esc(g.nome)}). ${ferido ? "Você voltou com o corpo marcada e a alma em pedaços — e com uma medalha que nunca explicou a ninguém." : "Você voltou inteiro por pouco, e 'por pouco' virou a frase da sua vida."} Veterano: honra e conta a pagar.`, "warn");
          if (ferido) registrarEco("🎖️", "as sequelas da guerra que você voltou para contar", "ruim");
          return { stats: {} };
        } },
      { t: "Fugir do recrutamento", i: "🏃", chance: () => clamp(0.4 + S.stats.smarts / 300 + (hasTrait("rebelde") ? 0.1 : 0), 0.15, 0.85),
        drama: (ok) => ok ? "🏃 Você saiu pela porta dos fundos da sua própria vida — e a guerra te esqueceu (por enquanto)." : "🏃 A patrulha te achou antes do horizonte. Fugir também é uma forma de guerra — e ela te alcançou.",
        fx: () => { flag("fugiuDaGuerra", true); addStat("happy", -ri(3, 8)); log(`🏃 Você fugiu da guerra. A liberdade custa endereço falso, nome trocado e o peso de todo mundo que ficou. ${S.pais === "pt" ? "Muitos partiram para outro país — a história dos seus pares é a sua também." : ""}`.trim(), "warn"); return { stats: {} }; },
        fail: () => { S.prisao = { restante: ri(2, 4), motivo: "fugir do serviço militar em tempo de guerra" }; addStat("happy", -ri(5, 10)); log(`⛓️ Você foi preso por fuga à convocação. Cumpriu pena com cara de quem aprendeu que a história não espera o seu "não".`, "crime"); return { stats: {} }; } },
      { t: "Comprar a dispensa", i: "💸", chance: () => S.money > 20000 ? 0.7 : 0.1,
        drama: (ok) => ok ? "💸 O dinheiro abriu a porta que a lei fechou — e fechou outra atrás de você, com vergonha." : "💸 O suborno não era o preço daquele ano. O recrutador riu e anotou seu nome na lista de verdade.",
        fx: () => { pay(Math.round(ri(8000, 40000) * S.custos)); flag("comprouDispensa", true); addStat("happy", -ri(2, 6)); log(`💸 Você comprou a dispensa. A guerra seguiu sem você — e a vergonha seguiu com você.`, "warn"); return { stats: {} }; },
        fail: () => { addStat("happy", -ri(3, 6)); log(`💸 Sua oferta foi recusada — e anotaada. Alguns crimes o sistema nem percebe; este percebeu.`, "bad"); return { stats: {} }; } }
    ]
  };
}

function evGuerraNoBairro() {
  const g = guerraAtual();
  if (!g || S.idade < 6 || S.prisao || !chance(0.22)) return null;
  const cenas = [
    () => `O sino da igreja tocou diferente: ${pick(["aviões passaram baixo demais", "o ar cheirava a pólvora", "as sirenes não paravam"])} Em ${esc(g.nome)}, a guerra também chega no bairro — não pela banda, mas pelo que sobra dela.`,
    () => `Na rua de casa, ${pick(["faltou luz por dias", "as lojas fecharam uma a uma", "os homens mais velhos sumiram", "as mães ficaram mais novas de tanto espera"])} ${esc(g.nome)} entrou na sua cidade de mansinho, como entra quem já sabe que vai morar um tempo.`,
    () => `O ${pick(["trem", "ônibus", "comício", "mercado"])} da praça parou de ser o de sempre: ${pick(["cartazes de mobilização", "fileiras para o alistamento", "viúvas de guerra vendendo bombom na porta da igreja", "silêncio entre vizinhos que já não se perguntam nada"])} A guerra tem geografia própria — e a sua rua estava no mapa.`
  ];
  return {
    id: "dyn_guerra_bairro_" + S.ano, icone: "💣", titulo: "A guerra no seu bairro",
    texto: () => pick(cenas)(),
    opts: [
      { t: "Ajudar feridos e famílias", i: "🤲", fx: () => {
          S.karma = clamp((S.karma || 50) + 4, 0, 100); addStat("happy", ri(2, 6)); addStat("health", -ri(0, 3));
          log(`🤲 Você ajudou o que dava: ${pick(["água e sombra para os feridos que voltavam", "comida para as famílias esvaziadas", "notícias para quem esperava carta de frente de guerra"])} Guerra não escolhe bairro — mas bairro escolhe gente.`, "good");
          return { stats: {} };
        } },
      { t: "Se esconder até passar", i: "🚪", fx: () => {
          addStat("happy", -ri(3, 7)); addStat("health", -ri(0, 2));
          log(`🚪 Você se escondeu. O medo é um morador silencioso: paga aluguel na sua cabeça todo dia e nunca desocupa.`, "warn");
          return { stats: {} };
        } },
      { t: "Ficar e ver de frente", i: "👀", chance: () => 0.7,
        drama: (ok) => ok ? "👀 Você viu de perto e sobreviveu a ver — o que é uma habilidade que ninguém pede para ter." : "👀 A guerra não avisou que você era plateia. O estilhaço te achou no meio da rua.",
        fx: () => { addStat("happy", -ri(2, 5)); addStat("smarts", ri(1, 3)); log(`👀 Você viu a guerra de perto. Algumas imagens o olho guarda sem pedir licença — e elas pagam aluguel nos seus sonhos por décadas.`, "warn"); return { stats: {} }; },
        fail: () => { addStat("health", -ri(8, 16)); addStat("happy", -ri(4, 9)); registrarEco("💣", "as marcas físicas da guerra no seu corpo", "ruim"); log(`💣 Você foi atingido(o) por quem menos esperava: um pedaço da guerra que atravessou sua rua. O corpo guardou a conta.`, "bad"); return { stats: {} }; } }
    ]
  };
}

/* ---------------- ditadura: o custo para quem não governa ---------------- */
function evMedoPolitico() {
  const r = repressaoAtual();
  if (!r || S.prisao || !chance(0.25)) return null;
  const alvo = (S.rels || []).find(x => x.vivo && ["amigo", "irma", "irmao", "par"].includes(x.kind)) || null;
  const forte = (S.fame > 25 || (S.influencia || 0) > 25 || (S.poder || 0) > 0);
  return {
    id: "dyn_medo_" + S.ano, icone: "👁️", titulo: "Os olhos do " + r.nome,
    texto: () => `${esc(r.nome)}: ${esc(r.nota)}. ${alvo ? `Dizem que <b>${esc(nomeCurto(alvo))}</b> foi vista(o) conversando com "gente errada".` : "As conversas de bar têm donos informados."} ${forte ? "Você é gente visível — e gente visível é gente vigiada." : "Nem todo mundo visado é gente famosa; às vezes basta a cara errada na hora certa."}`,
    opts: [
      { t: "Viver em silêncio", i: "🤐", fx: () => {
          flag("vivoComMedo", true); addStat("happy", -ri(3, 7));
          log(`🤐 Você escolheu o silêncio. ${esc(r.nome)} não te alcançou — mas o medo virou mobília da casa: fica no corredor, não sai de jeito nenhum.`, "warn");
          return { stats: {} };
        } },
      { t: "Defender seu nome", i: "🗣️", chance: () => clamp(0.35 + (S.fame > 25 ? 0.15 : 0) + S.stats.smarts / 400, 0.15, 0.75),
        drama: (ok) => ok ? "🗣️ Sua defesa foi pública e firme — e a máquina preferiu outro alvo este ano." : "🗣️ Defender-se virou acusação. A máquina não perde tempo com nuance.",
        fx: () => { S.fame = clamp(S.fame + ri(2, 6), 0, 100); S.karma = clamp((S.karma || 50) + 3, 0, 100); log(`🗣️ Você defendeu seu nome e saiu vivo(o) — e visível. Sob ditadura, coragem pública vira lenda doméstica.`, "good"); return { stats: {} }; },
        fail: () => { S.prisao = { restante: ri(1, 3), motivo: "atividade política contra o regime" }; addStat("happy", -ri(6, 12)); log(`⛓️ Preso(o) política(o) sob ${esc(r.nome)}. A cela tem paredes grossas e o nome do regime pintado na sua cabeça todos os dias.`, "crime"); return { stats: {} }; } },
      { t: "Denunciar alguém para se salvar", i: "🐍", chance: () => 0.75,
        drama: (ok) => ok ? "🐍 A denúncia funcionou: a máquina te engoliu para dentro — e te deixou passar." : "🐍 A denúncia foi aceita... mas o nome vazou. Agora você deve a dois: à máquina e à vítima.",
        fx: () => { S.karma = clamp((S.karma || 50) - 10, 0, 100); addStat("happy", -ri(6, 12)); registrarEco("🐍", "a denúncia que você fez para se salvar sob " + r.nome, "ruim"); log(`🐍 Você denunciou ${alvo ? "<b>" + esc(nomeCurto(alvo)) + "</b>" : "alguém"} para salvar a pele. A pele foi salva. A pessoa que você era ficou na fila dos algemados — e a cobra morou junto desde então.`, "bad"); return { stats: {} }; },
        fail: () => { S.karma = clamp((S.karma || 50) - 8, 0, 100); addStat("happy", -ri(5, 10)); log(`🐍 A denúncia vazou. Você virou alvo de dois lados: a máquina te trata com desdém, e as vítimas te tratam com o que não se escreve.`, "bad"); return { stats: {} }; } },
      { t: "Exilar-se", i: "🧳", fx: () => {
          flag("exilado", true); addStat("happy", -ri(4, 9));
          if (S.job) { log(`💼 Seu trabalho ficou para trás — como quase tudo numa saída de urgência.`, "warn"); S.job = null; }
          log(`🧳 Você embarcou com mala pequena e pátria grande. Exílio: a pátria te largou primeiro, para você entender o tamanho da ausência. Em outro país, sua história vira sotaque.`, "warn");
          return { stats: {} };
        } }
    ]
  };
}

/* ---------------- corpo que muda: dor e deficiência adquiridas ---------------- */
function dorTick() {
  S.corpo = S.corpo || { dor: 0, deficiencia: null };
  /* velhice, trabalho pesado e sequelas acumulam dor devagar */
  let d = 0;
  if (S.idade > 60) d += ri(1, 3);
  if (S.idade > 75) d += 2;
  if (flag("sequela")) d += ri(0, 2);
  if (flag("veterano")) d += ri(0, 1);
  if (S.job2 === "braçal" || (S.job && /operário|servente|agricultor|constructor/i.test(S.job.nome || ""))) d += ri(0, 2);
  if (d && chance(0.5)) S.corpo.dor = clamp(S.corpo.dor + d, 0, 100);
}

function evCorpoCobra() {
  S.corpo = S.corpo || { dor: 0, deficiencia: null };
  if (S.corpo.dor < 25 || S.prisao || !chance(0.3)) return null;
  const dor = S.corpo.dor;
  return {
    id: "dyn_corpo_" + S.ano, icone: "🦴", titulo: "O corpo que cobra aluguel",
    texto: () => `A dor virou moradora fixa: ${dor >= 60 ? "ela acorda com você, escova os dentes com você e vai embora só quando você desmaia de cansaço" : "ela aparece em certas manhãs e certain dias de chuva, como uma visita sem hora marcada"}. O corpo guarda a conta de tudo que você fez (e deixou de fazer) — e agora cobra em ${pick(["juntas", "costas", "cabeça", "respiração"])}.`,
    opts: [
      { t: "Tratar: fisioterapia e remédio", i: "🩺", chance: () => S.money > 3000 ? 0.75 : 0.2,
        drama: (ok) => ok ? "🩺 O tratamento mordeu: a dor baixou de tom e o corpo devolveu alguns dias de paz." : "🩺 O tratamento ajudou pouco — mas ajudou. Dor crônica não se vence; se negocia.",
        fx: () => { pay(Math.round(ri(600, 5000) * S.custos)); S.corpo.dor = clamp(S.corpo.dor - ri(10, 20), 0, 100); addStat("health", ri(2, 5)); addStat("happy", ri(1, 4)); log(`🩺 Você negociou tregua com o próprio corpo: fisioterapia, remédio e paciência. A dor aceitou baixar o tom — por enquanto.`, "good"); return { stats: {} }; },
        fail: () => { pay(Math.round(ri(300, 2000) * S.custos)); S.corpo.dor = clamp(S.corpo.dor - ri(3, 8), 0, 100); log(`🩺 O tratamento foi parcial — como a maioria dos tratamentos para dor que dura décadas. Você aprendeu a arte de conviver.`, "warn"); return { stats: {} }; } },
      { t: "Engolir e continuar", i: "😬", fx: () => {
          addStat("health", -ri(2, 5)); addStat("happy", -ri(3, 7)); S.corpo.dor = clamp(S.corpo.dor + ri(3, 8), 0, 100);
          log(`😬 Você engoliu a dor e seguiu em frente. O corpo não esquece: cada "deixa pra depois" vira juros em ${pick(["noite", "dia de chuva", "movimento errado"])}.`, "bad");
          return { stats: {} };
        } },
      { t: "Reinventar o ritmo de vida", i: "🧘", fx: () => {
          addStat("happy", ri(2, 6)); S.corpo.dor = clamp(S.corpo.dor + ri(0, 3), 0, 100);
          flag("ritmoCalmo", true);
          log(`🧘 Você trocou ritmo: ${pick(["caminhada curta e diária", "alongamento antes de tudo", "dormir como quem cumpre horário de trabalho", "calor local todas as noites"])} Dor crônica não sai de cena — mas você pode trocar a coreografia.`, "good");
          return { stats: {} };
        } }
    ]
  };
}

/* ---------------- eventos de bairro por época (fatos/eras reais) ---------------- */
const BAIRROS_EPOCA = [
  { de: 1929, ate: 1939, pais: "us", i: "📉", t: "A quebra de 29", txt: () => `A bolsa quebrou e a rua sentiu: ${pick(["a padaria virou 'só pagamento no fim do mês'", "o pai voltou para casa mais calado", "a fila da sopa solidária tinha o seu jeito"])} A Grande Depressão não tem retrato — tem fila, silêncio e capa remendada.`, optsFx: (o) => { if (o === 0) { addStat("happy", -ri(3, 7)); log("📉 A depressão passou pela sua rua e cobrou em orgulho engolido.", "bad"); } else { addStat("smarts", ri(1, 3)); addStat("happy", -ri(1, 4)); log("📉 Você aprendeu a economizar até em coisa pequena — a lição que a depressão deixa para sempre.", "warn"); } } },
  { de: 1980, ate: 1994, pais: "br", i: "🔥", t: "A inflação que come salário", txt: () => `No Brasil dos anos ${S.ano < 1990 ? "80" : "iniciais 90"}, o preço troca de letra toda semana: ${pick(["a lista do mercado tem que ser relida duas vezes", "o salário cai na conta e já tem hora para evaporar", "as lojas trocam de preço mais rápido que o dono troca de camisa"])} Todo mundo na fila vira matemático por necessidade.`, optsFx: (o) => { addStat("smarts", ri(2, 4)); addStat("happy", -ri(2, 6)); log("🔥 A hiperinflação te ensinou aritmética de dor: todo dia é dia de preço novo e dinheiro que dorme menos que você.", "bad"); } },
  { de: 1994, ate: 1995, pais: "br", i: "💵", t: "O Plano Real chega", txt: () => `1994: o real entra em circulação e a rua sente o alívio na hora — ${pick(["o preço da banana parou de subir em dobro", "as lojas passaram a ter etiqueta fixa", "a mãe disse 'agora dá' pela primeira vez em anos"])} O Brasil respirou.`, optsFx: (o) => { addStat("happy", ri(4, 9)); log("💵 O Plano Real chegou e o dinheiro voltou a valer o que dizia. Alívio de país inteiro — e você foi um dos respirados.", "good"); } },
  { de: 1990, ate: 2010, pais: "jp", i: "🏯", t: "A década perdida", txt: () => `O Japão do ${S.ano < 2000 ? "fim dos 90" : "anos 2000"} vive a "década perdida": ${pick(["promoção demora uma vida", "empresa demite sem raiva, só planilha", "o filho ouve do pai que 'época boa já passou'"])} O emprego vitalício virou lembrança de filme preto e branco.`, optsFx: (o) => { addStat("happy", -ri(2, 5)); log("🏯 A estagnação japonesa passou pela sua vida profissional — devagar, como neblina que não molha mas cansa.", "warn"); } },
  { de: 1997, ate: 1998, pais: "kr", i: "🆘", t: "A crise do FMI", txt: () => `Coreia do Sul, 1997-98: o país pediu socorro ao FMI. Na rua: ${pick(["demissão em massa e 'mutual aid' de joia para pagar a dívida", "desconto de funcionário público", "a frase 'imagine o 97' virando piada de família"])} O fundo do poço nacional foi rasíssimo — e coletivo.`, optsFx: (o) => { addStat("happy", -ri(3, 6)); addMoney(-Math.round(ri(200, 2000) * S.custos)); log("🆘 A crise asiática de 97 apertou o cinto da sua casa — e a vergonha de pedir ajuda ficou maior que a dívida.", "bad"); } },
  { de: 1970, ate: 1980, pais: "ng", i: "🛢️", t: "O boom do petróleo", txt: () => `Nigéria dos anos 70: o petróleo enriqueceu o país — e a rua viu ${pick(["prédios novos e estradas que ninguém usa", "toutícios e carros importados da noite para o dia", "a promessa de 'prosperidade' durar pouco mais que o boom"])} Dinheiro rápido nunca sabe para onde sentar.`, optsFx: (o) => { addMoney(Math.round(ri(500, 5000) * S.custos)); addStat("happy", ri(1, 5)); log("🛢️ O boom do petróleo deixou migalhas na sua rua — e a conta da dependência do barril para depois.", "warn"); } },
  { de: 2011, ate: 2014, pais: "pt", i: "🇪🇺", t: "O resgate e a austeridade", txt: () => `Portugal pós-2011: o país pediu resgate e a austeridade chegou na rua — ${pick(["congelamento de salários e pensões", "as lojas de bairro fechando uma a uma", "a geração que voltou a morar com os pais aos 30"])} "Ajuste" tem muito adjetivo na boca de quem ajusta.`, optsFx: (o) => { addStat("happy", -ri(3, 7)); addMoney(-Math.round(ri(300, 3000) * S.custos)); log("🇪🇺 A austeridade portuguesa passou pela sua casa — e a geração inteira aprendeu a palavra 'cortar' na carne.", "bad"); } },
  { de: 1994, ate: 1995, pais: "mx", i: "💣", t: "O erro de dezembro", txt: () => `México, dezembro de 1994: a crise do peso estourou em semanas. ${pick(["o salário congelou e o preço da tortilla dobrou", "a rua ouviu 'error de diciembre' como sinônimo de 'tudo desanda'", "o governo deu socorro com a mão direita e puniu com a esquerda"])} O chamado milagre mexicano rachou antes do café da manhã.`, optsFx: (o) => { addStat("happy", -ri(3, 6)); addMoney(-Math.round(ri(400, 4000) * S.custos)); log("💣 O 'error de diciembre' de 94 mexeu com o bolso da sua casa — e a desconfiança virou herança de família.", "bad"); } },
  { de: 1937, ate: 1945, pais: "de", i: "🚩", t: "A rua sob o regime", txt: () => `Alemanha nazista: a rua tinha outro mapa — ${pick(["judaicas 'arianas' e vitrines vazias", "o retrato na parede da escola que ninguém podia cobrir", "colegas que sumiam e ninguém perguntava"])} O normal sob ditadura é o horror de todo dia sem manchete.`, optsFx: (o) => { if (o === 0) { addStat("happy", -ri(4, 8)); log("🚩 Você viu a rua ser reorganizada pelo ódio. Sobreviver ali também é uma biografia.", "bad"); } else { S.karma = clamp((S.karma || 50) + 2, 0, 100); addStat("happy", -ri(2, 5)); log("🚩 Você escolheu não ser cumplicidade fácil — pequeno, silencioso e verdadeiro. Também é resistência.", "good"); } } },
  { de: 1964, ate: 1985, pais: "br", i: "📻", t: "O país em silêncio (AI-5)", txt: () => `Brasil dos anos de chumbo: ${pick(["a música foi mais longe que a legenda", "amigos sumiam e voltavam com outro sotaque", "a palavra 'subversivo' entrou no dicionário da família"])} AI-5, censura, exílios — a ditadura militar mora nos detalhes do dia.`, optsFx: (o) => { addStat("happy", -ri(2, 6)); log("📻 A ditadura brasileira deixou marca de geração na sua: riso controlado, rádio no volume mínimo.", "warn"); } }
];

function evBairroEpoca() {
  if (S.prisao || !chance(0.25)) return null;
  const pool = BAIRROS_EPOCA.filter(b => S.ano >= b.de && S.ano <= b.ate && (!b.pais || b.pais === S.pais));
  if (!pool.length) return null;
  const b = pick(pool);
  return {
    id: "dyn_bairro_" + b.de + "_" + S.ano, icone: b.i, titulo: b.t,
    texto: () => b.txt(),
    opts: [
      { t: "Viver o impacto de perto", i: "🏘️", fx: () => { b.optsFx(0); return { stats: {} }; } },
      { t: "Observar e aprender com a época", i: "🧠", fx: () => { b.optsFx(1); return { stats: {} }; } }
    ]
  };
}

function evPandemia() {
  if (!pandemiaAtiva() || flag("viveuPandemia") || !chance(0.7)) return null;
  flag("viveuPandemia", true);
  return {
    id: "dyn_pandemia_" + S.ano, icone: "😷", titulo: "O mundo fecha a porta",
    texto: () => `${DATA.pandemia.de} em diante: ${esc(DATA.pandemia.nome)}. A rua esvaziou de gente, a praça virou cenário de filme mudo, e a palavra "distância" ganhou outro sentido. ${S.idade >= 60 ? "Na sua idade, o risco tinha nome e sobrenome." : "Você foi um dos que viu o mundo parar — e o que parou junto."}`,
    opts: [
      { t: "Trabalgar na linha de frente", i: "🚑", chance: () => clamp(0.3 + S.stats.smarts / 300, 0.15, 0.7),
        drama: (ok) => ok ? "🚑 Você atuou na frente e sobreviveu — com história para contar e uma cicatriz para nunca mais esquecer." : "🚑 A frente cobrou caro: você adoeceu e carregou a marca por meses.",
        fx: () => { S.karma = clamp((S.karma || 50) + 6, 0, 100); addStat("health", -ri(5, 12)); addStat("happy", ri(2, 6)); log(`🚑 Você trabalhou na linha de frente da pandemia. Honra real — e corpo cobrando o aluguel depois.`, "good"); return { stats: {} }; },
        fail: () => { addStat("health", -ri(8, 16)); addStat("happy", -ri(3, 8)); log(`🚑 Você adoeceu na frente. A recuperação veio, mas o cansaço profundo de quem viu demais fica como segunda residência.`, "bad"); return { stats: {} }; } },
      { t: "Isolar em casa e resistir", i: "🏠", fx: () => {
          addMoney(-Math.round(ri(200, 3000) * S.custos)); addStat("happy", -ri(2, 6)); addStat("smarts", ri(1, 3));
          log(`🏠 Você isolou em casa: ${pick(["compras online e ansiedade", "chamada de vídeo que virou rotina", "a casa pequena ficou grande demais"])} Pandemia para quem ficou em casa é silêncio, conta e tela.`, "warn");
          return { stats: {} };
        } },
      { t: "Seguir a vida como se nada fosse", i: "🙈", fx: () => {
          const doente = chance(0.3);
          if (doente) { addStat("health", -ri(6, 14)); log(`😷 Você ignorou o aviso e pagou: adoeceu. A pandemia não perguntou sua opinião — só sua cautela.`, "bad"); }
          else { addStat("happy", ri(1, 4)); log(`😷 Você seguiu a vida quase normal. Teve sorte — e sorte, em pandemia, é estatística a seu favor por um dia.`, "warn"); }
          return { stats: {} };
        } }
    ]
  };
}

/* ---------------- cidade com vida própria (fora da tela) ---------------- */
function townTick() {
  S.pessoas = S.pessoas || [];
  const vivos = S.pessoas.filter(n => n.vivo);
  if (vivos.length < 2 || !chance(0.5)) return;
  const quem = pick(vivos);
  const pnome = esc(nomeCurto(quem));
  const oque = ri(1, 6);
  if (oque === 1) {
    addStat("happy", ri(1, 3));
    log(`💒 A cidade seguiu a vida sem você: <b>${pnome}</b> casou com quem a rua esperava (ou não) e ${pick(["mudou para outro bairro", "montou casa com dívidas e esperança", "fez festa que durou o fim de semana inteiro"])} . Vida alheia também é paisagem.`, "love");
  } else if (oque === 2) {
    log(`👶 Nasceu na rua um bebê para <b>${pnome}</b> — a cidade se renova em silenciosa burocracia: certidão, nome, futuro.`, "good");
  } else if (oque === 3) {
    quem.vivo = false;
    log(`🕊️ <b>${pnome}</b> morreu — ${pick(["de velho, cercado de netos", "numa manhã de rotina que não era rotina", "deixa uma casa cheia de coisa e pouca palavra"])} A cidade perdeu um morador e ganhou uma saudade com endereço.`, "warn");
  } else if (oque === 4) {
    addStat("happy", -ri(1, 4));
    log(`🏚️ A cidade mudou a cara: ${pick(["a padaria da esquina virou farmácia", "o terreno baldao virou obra parada", "a praça ganhou banco novo e sombra de plástico", "o prédio antigo cedeu lugar a vidro e espelho"])} Progresso e perda usam o mesmo martelo.`, "warn");
  } else if (oque === 5) {
    log(`🗣️ A fofoca da estação circula: ${pick(["dizem que o mercado novo vai fechar as barracas antigas", "a escola do bairro vai mudar de diretora", "o festival da rua voltou depois de anos de silêncio"])} Na cidade pequena, tudo é público — inclusive o que não é seu.`, "warn");
  } else {
    addStat("happy", ri(1, 4));
    log(`🎉 A cidade fez festa: ${pick(["quadrilha junina na praça", "feira de bairro com tudo caseiro", "jogo da rua que parou o trânsito por uma tarde"])} Povo reunido é o que a cidade tem de mais barato e mais raro.`, "good");
  }
}

/* ---------------- despacho do mundo vivo ---------------- */
function evMundoVivo() {
  return evAlistamento() || evPandemia() || evGuerraNoBairro() || evMedoPolitico() || evBairroEpoca() || evCorpoCobra();
}