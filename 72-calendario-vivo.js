/* ============================================================
   72. Calendário vivo: marcos de tecnologia na sua época, anos de
   Copa e Olimpíada, festas nacionais do seu país e o painel do
   calendário da vida — a linha do tempo inteira do mundo cruzada
   com a sua.
   ============================================================ */

/* ---------------- tecnologia pessoal por época ---------------- */
const TECOS = [
  { k: "radio", min: 6, i: "📻", nome: "o rádio", txt: () => `A rádio chegou na sua vida por completo. ${pick(["A família se juntava em volta do aparelho como se fosse missa.", "Você aprendeu o mundo antes de ver o mundo.", "O botão de ajustar a estação virou ritual de família."])}` },
  { k: "tv", min: 4, i: "📺", nome: "a televisão", txt: () => `A TV entrou na casa. ${pick(["As novelas viraram assunto de trabalho no dia seguinte.", "Você viu o mundo em preto e branco antes de ver ele colorido.", "A antena era girada na mão de quem mandava bem na sintonia."])}` },
  { k: "videogame", min: 8, i: "🎮", nome: "o videogame", txt: () => `Os videogames chegaram às suas mãos. ${pick(["O controle era dividido com o irmão e a briga era incluída.", "Você passou tardes inteiras diante da tela.", "Cheirinho de plástico novo de videogame que acabou de tirar da caixa."])}` },
  { k: "computador", min: 12, i: "💻", nome: "o computador", txt: () => `Você viu um computador de verdade pela primeira vez. ${pick(["O baticuk dos disquetes era a trilha sonora do futuro.", "Você digitou com two fingers e achou aquilo revolucionário.", "A tela era pequena e o mundo dentro dela era gigante."])}` },
  { k: "celular", min: 14, i: "📱", nome: "o celular", txt: () => `O celular saiu do escritório e chegou na sua vida. ${pick(["Você memorizou o número de todo mundo e depois achou isso romântico.", "Aquele peso no cinto era status — e conveniência.", "As primeiras mensagens eram digitadas com o polegar e muito carinho."])}` },
  { k: "internet", min: 10, i: "🌐", nome: "a internet", txt: () => `A internet abriu as portas para você. ${pick(["O barulho do discada era a trilha do seu primeiro 'oi, mundo'.", "Você digitou a primeira busca e o mundo inteiro respondeu.", "E-mail virou mágica: mensagem que atravessa a cidade sem correio."])}` },
  { k: "streaming", min: 10, i: "🎬", nome: "o streaming", txt: () => `Filmes e séries chegaram sem horário de programação. ${pick(["A primeira lista de 'assistir depois' foi enorme — e nunca acabou.", "Você descobriu que poder escolher tudo é liberdade com pipoca.", "A sessão de domingo virou reunião de família em outro idioma."])}` },
  { k: "redeSocial", min: 13, i: "💬", nome: "as redes sociais", txt: () => `As redes sociais entraram na sua adolescência. ${pick(["Você criou o primeiro perfil com o e-mail que usava para tudo.", "Fotos de férias viraram currículo de memória.", "A primeira curtida valeu mais que o primeiro elogio na rua."])}` },
  { k: "video", min: 12, i: "📹", nome: "os vídeos online", txt: () => `Vídeos online mudaram o tamanho do seu tédio. ${pick(["Você assistiu a algo que mudava o jeito de fazer qualquer coisa.", "O primeiro vídeo que te fez rir sozinho foi guardado para sempre.", "Mundo inteiro coube na tela — e a tela coube no bolso."])}` },
  { k: "smartphone", min: 12, i: "📲", nome: "o smartphone", txt: () => `O smartphone chegou: telefone, câmera, mapa e mundo no mesmo bolso. ${pick(["Você desbloqueou a tela pela primeira vez e sentiu que a vida aumentou de tamanho.", "O mapa no bolso matou a pergunta 'cadê eu estou?'.", "A câmera no bolso transformou qualquer rua em cenário."])}` },
  { k: "tiktok", min: 10, i: "🎵", nome: "os vídeos curtos", txt: () => `Os vídeos curtos viraram moeda da sua época. ${pick(["Você perdeu uma tarde inteira em quinze segundos de cada vez.", "A música voltou a ser descoberta dançando na cozinha.", "Ninguém ria mais igual depois que o algoritmo aprendeu a piada."])}` }
];

function evTecnologia() {
  for (const t of TECOS) {
    const ano = (DATA.tecnologia || {})[t.k];
    if (!ano || S.ano < ano) continue;
    if (S.idade < t.min || flag("teco_" + t.k)) continue;
    if (!chance(0.35)) continue;
    flag("teco_" + t.k, true);
    const txt = t.txt();
    return {
      id: "dyn_teco_" + t.k + "_" + S.ano, icone: t.i, titulo: t.nome.charAt(0).toUpperCase() + t.nome.slice(1) + " na sua vida",
      texto: () => `Em ${S.ano}, você tinha ${S.idade} anos e ${txt} A tecnologia passou pela sua vida — e deixou marca de quem viveu a época.`,
      opts: [
        { t: "Abrir o coração para a novidade", i: "✨", fx: () => {
            addStat("happy", ri(3, 8)); addStat("smarts", ri(1, 4));
            log(`✨ ${t.i} Você abraçou ${t.nome} como quem abraça o futuro: ${pick(["aprendeu tudo em uma tarde", "chamou todo mundo para ver", "guardou a novidade com cuidado de relíquia"])}.`, "good");
            return { stats: {} };
          } },
        { t: "Ficar de fora e ver o que passa", i: "🚪", fx: () => {
            addStat("happy", ri(0, 3)); addStat("smarts", ri(0, 2));
            log(`🚪 Você olhou ${t.nome} de longe, com a curiosidade de quem prefere a vida offline. ${pick(["Tem vantagem em quem não corre atrás.", "A novidade passa — e quem espera fica com o próprio tempo."])}`, "warn");
            return { stats: {} };
          } }
      ]
    };
  }
  return null;
}

/* ---------------- anos de Copa e Olimpíada ---------------- */
function ehAnoCopa(ano) {
  return ano >= 1930 && ano <= 2030 && (ano - 1930) % 4 === 0 && ![1942, 1946].includes(ano);
}
function ehAnoOlimpiada(ano) {
  return ano >= 1936 && ano <= 2032 && (ano - 1936) % 4 === 0 && ![1940, 1944].includes(ano);
}

function evCopaOlimpiada() {
  if (S.idade < 5) return null;
  const copa = ehAnoCopa(S.ano), olis = ehAnoOlimpiada(S.ano);
  if (!copa && !olis) return null;
  if (flag("copiolis_" + S.ano)) return null;
  flag("copiolis_" + S.ano, true);
  if (copa && olis) {
    return {
      id: "dyn_copiolis_" + S.ano, icone: "🏆", titulo: "Copa e Olimpíada no mesmo ano",
      texto: () => `${S.ano} foi ano duplo: Copa do Mundo e Olimpíadas no mesmo calendário. O mundo inteiro parou para assistir — ${pick(["e você estava no meio disso", "e a discussão era em qualquer fila", "e a rua virava estádio"])} .`,
      opts: [
        { t: "Assistir tudo com quem estiver por perto", i: "📺", fx: () => {
            addStat("happy", ri(6, 12));
            log(`🏆 Você viveu ${S.ano} na frente da tela: ${pick(["jogo após jogo", "medalha após medalha", "choro de alegria junto com estranhos que viraram amigos"])}. Ano grande, coração cheio.`, "love");
            return { stats: {} };
          } },
        { t: "Torcer para o Brasil e não perder detalhe", i: "💚💛", fx: () => {
            addStat("happy", ri(4, 10)); S.fame = clamp((S.fame || 0) + 1, 0, 100);
            log(`💚💛 Em ${S.ano} você torceu como quem reza: ${pick(["camisa verde e amarela até desbotar", "grito de gol que o vizinho ouviu da rua", "choro de emoção em jogo grande"])}. futebol é religião de domingo.`, "fame");
            return { stats: {} };
          } },
        { t: "Fugir do hype e viver o seu ano", i: "🎧", fx: () => {
            addStat("smarts", ri(2, 6)); addStat("happy", ri(1, 4));
            log(`🎧 Enquanto o mundo olhava para o estádio, você olhou para a própria vida. ${pick(["Ano de Copa também é ano de crescimento.", "Nem todo talento precisa de arquibancada."])}`, "school");
            return { stats: {} };
          } }
      ]
    };
  }
  if (copa) {
    return {
      id: "dyn_copa_" + S.ano, icone: "⚽", titulo: "Ano de Copa do Mundo",
      texto: () => `${S.ano} é ano de Copa do Mundo. O país inteiro muda de ritmo: ${pick(["a rua fala só de seleção", "o comércio vende camisa até de domingo", "o pai explica a escalação como se fosse lição de casa"])} .`,
      opts: [
        { t: "Viver a Copa intensamente", i: "🎉", fx: () => {
            addStat("happy", ri(5, 11));
            log(`⚽ Copa em ${S.ano}: você ${pick(["assistiu todos os jogos", "organizou o bolão com os amigos", "adotou a seleção como se fosse parente"])}. futebol coleciona memória coletiva.`, "love");
            return { stats: {} };
          } },
        { t: "Torcer de longe, sem perder o sono", i: "😌", fx: () => {
            addStat("happy", ri(2, 6)); addStat("health", ri(1, 3));
            log(`😌 Você acompanhou a Copa do jeito certo: ${pick(["um jogo por vez", "sem virar a noite", "torcendo mais pela alegria do que pelo resultado"])}.`, "good");
            return { stats: {} };
          } }
      ]
    };
  }
  return {
    id: "dyn_olis_" + S.ano, icone: "🥇", titulo: "Ano de Olimpíadas",
    texto: () => `${S.ano} tem Olimpíadas. O mundo para para ver o ser humano no limite: ${pick(["bandeira içada em cada medalha", "recordes que pareciam impossíveis", "história acontecendo em cada piscina"])} .`,
    opts: [
      { t: "Acompanhar cada prova", i: "🏅", fx: () => {
          addStat("happy", ri(4, 10)); addStat("smarts", ri(1, 3));
          log(`🥇 Olimpíadas em ${S.ano}: você chorou com derrota que não era sua e celebrou ouro de estranho. ${pick(["Esporte é o único lugar onde o mundo inteiro torce junto.", "Medalha também é história de gente."])}`, "love");
          return { stats: {} };
        } },
      { t: "Se inspirar a cuidar do próprio corpo", i: "🏃", fx: () => {
          addStat("health", ri(3, 8)); addStat("happy", ri(2, 5));
          log(`🏃 As Olimpíadas de ${S.ano} te empurraram para o treino: ${pick(["uma caminhada que virou hábito", "primeira academia da vida", "correr atrás de um tempo seu"])}. O exemplo do outro virou movimento seu.`, "good");
          return { stats: {} };
        } }
    ]
  };
}

/* ---------------- festas nacionais ---------------- */
const FESTAS_PAIS = {
  br: [
    { i: "🎭", nome: "Carnaval", txt: () => `Carnaval: ${pick(["a rua virou bloco e você virou parte dele", "fantasia de ano inteiro guardada na gaveta", "samba que não para até a quarta de cinzas"])} .` },
    { i: "🌽", nome: "Festa Junina", txt: () => `Festa Junina: ${pick(["quadra decorada com bandeirola", "canjica quente contra o frio de junho", "casamento junino com sertanejo ao vivo"])} .` },
    { i: "🎆", nome: "Réveillon", txt: () => `Réveillon: ${pick(["pulou sete ondas sem calcular o custo", "mistura de uva passiva com esperança", "promessa de ano novo feita com champanhe"])} .` }
  ],
  pt: [
    { i: "🎈", nome: "Festa de Santo António", txt: () => `Lisboa enche-se de manjericão e balões: ${pick(["a festa do casamento popular", "rosas vendidas na rua", "sardinha assada cheirando o bairro inteiro"])} .` },
    { i: "🎆", nome: "Festa da Senhora da Graça", txt: () => `Festa junina à portuguesa: ${pick(["miudos e vinho verde", "foguetes sobre o Tejo", "bairro inteiro na rua"])} .` }
  ],
  us: [
    { i: "🎇", nome: "4 de Julho", txt: () => `Fourth of July: ${pick(["churrasco com fumaça de carvão", "fogos artificiais que acordam vizinhos", "bandeira americana em cada quintal"])} .` },
    { i: "🦃", nome: "Ação de Graças", txt: () => `Thanksgiving: ${pick(["turkey day em família", "sobremesa que vira tradição", "futebol na TV enquanto o jantar sai"])} .` }
  ],
  de: [
    { i: "🍺", nome: "Reunificação e Oktoberfest", txt: () => `A Alemanha festeja: ${pick(["cerveja de outubro como ritual", "muro que caiu e cidade que costura", "strudel e acordeão na praça"])} .` }
  ],
  jp: [
    { i: "🌸", nome: "Hanami — flores de cerejeira", txt: () => `Hanami: ${pick(["picnic sob as sakura", "pétalas caindo como neve rosa", "foto de família debaixo da árvore que floresce"])} .` },
    { i: "🎏", nome: "Kodomo no Hi — Dia das Crianças", txt: () => `Dia das crianças: ${pick(["carpas de vento voando no quintal", "comida típica e festival de bairro", "dia de ser criança de verdade"])} .` }
  ],
  mx: [
    { i: "💀", nome: "Día de los Muertos", txt: () => `Día de los Muertos: ${pick(["altar de velas e flores de cempasúchil", "pão dos mortos com nome de quem partiu", "caveira de açúcar e música de trombeta"])} .` },
    { i: "🌮", nome: "Festa da independência", txt: () => `Grito de independência: ${pick(["mole e taco na praça", "mariachi que não acaba cedo", "bandeira verde, branca e vermelha em cada varanda"])} .` }
  ],
  kr: [
    { i: "🌕", nome: "Chuseok — Festival da Colheita", txt: () => `Chuseok: ${pick(["songpyeon novo e família reunida", "feriado que esvazia Seul", "visita ao túmulo da família com respeito"])} .` }
  ],
  ng: [
    { i: "🇳🇬", nome: "Independência", txt: () => `Dia da independência: ${pick(["roupa verde e branca em cada rua", "discurso e festa de bairro", "jollof de comemoração"])} .` },
    { i: "🥁", nome: "Festival de cultura", txt: () => `A cultura pulsa: ${pick(["tambor que se ouve da rua inteira", "dança traditional com roupa de família", "máscara que conta história antiga"])} .` }
  ]
};

function evFestaNacional() {
  if (S.idade < 5 || !chance(0.28)) return null;
  const festas = FESTAS_PAIS[S.pais] || [];
  if (!festas.length) return null;
  const f = pick(festas);
  const txt = f.txt();
  return {
    id: "dyn_festa_" + S.pais + "_" + S.ano + "_" + f.nome.replace(/\W/g, ""), icone: f.i, titulo: f.nome + " em " + S.ano,
    texto: () => `${f.i} <b>${f.nome}</b> chegou em ${S.ano}: ${txt} A data festiva do país entra na sua casa — e fica.`,
    opts: [
      { t: "Celebrar com quem estiver por perto", i: "🎊", fx: () => {
          addStat("happy", ri(4, 9));
          log(`🎊 ${f.i} Você celebrou ${f.nome}: ${pick(["riso que dói na barriga", "comida que sobra e vira almoço de manhã", "foto que vai emoldurar"])}. Festa é memória coletiva com sabor.`, "love");
          return { stats: {} };
        } },
        { t: "Apreciar de longe, com o coração cheio", i: "🪟", fx: () => {
            addStat("happy", ri(2, 6)); addStat("smarts", ri(1, 3));
            log(`🪟 ${f.i} Você viu ${f.nome} pela janela e sentiu gratidão de existir neste tempo e lugar. ${pick(["Pertencimento também é escolher o que celebrar.", "Tradição é casa que a gente leva."])}`, "good");
            return { stats: {} };
          } }
    ]
  };
}

/* ---------------- aniversário do seu ano de nascimento ---------------- */
function evAnoDoNascimento() {
  const voltas = S.ano - S.anoNascimento;
  if (voltas <= 0 || voltas % 25 !== 0 || S.idade < 20) return null;
  if (flag("anovolta_" + S.ano)) return null;
  flag("anovolta_" + S.ano, true);
  const m = (DATA.eventosMundo || []).find(e => e.a === S.anoNascimento);
  return {
    id: "dyn_anovolta_" + S.ano, icone: "🎂", titulo: voltas + " anos do seu ano de nascimento",
    texto: () => `Exatamente <b>${voltas} anos</b> desde que você nasceu, em ${S.anoNascimento}. ${m ? "No ano em que você nasceu, o mundo viveu: " + m.t : "O mundo que te viu nascer mudou muito desde então."} Você atravessou ${voltas} anos do calendário do planeta — e cada um deixou marca.`,
    opts: [
      { t: "Fazer uma festa grande", i: "🎉", fx: () => {
          addStat("happy", ri(8, 15)); pay(Math.min(Math.max(S.money * 0.02, 500), 20000));
          log(`🎉 ${voltas} anos do seu nascimento: festa com ${pick(["toda a família", "os amigos de todas as fases", "quem esteve presente em cada década"])}. Ano de aniversário que vira marco.`, "love");
          return { stats: {} };
        } },
      { t: "Revisar a linha do tempo em silêncio", i: "📖", fx: () => {
          addStat("happy", ri(3, 8)); addStat("smarts", ri(2, 6));
          log(`📖 Você relembrou ${voltas} anos de vida em ${pick(["um caderno", "uma caminhada sem rumo", "uma conversa longa consigo"])}. ${pick(["Cada década foi um país.", "A linha do tempo também é retrato."])}`, "school");
          return { stats: {} };
        } }
    ]
  };
}

/* ---------------- painel: calendário da vida ---------------- */
PANELS.calendario = function () {
  const itens = [{ sec: "🗓️ Sua linha do tempo no mundo" }];
  itens.push({ hint: "Do ano em que você nasceu até agora: o que o mundo viveu, o que a tecnologia trouxe e o que a sua vida atravessou. Época também é biografia." });
  const inicio = S.anoNascimento || 1990;
  for (let a = inicio; a <= S.ano; a++) {
    const idadeEntao = a - inicio;
    const evMundo = (DATA.eventosMundo || []).find(e => e.a === a);
    const tecAno = Object.entries(DATA.tecnologia || {}).filter(([, ano]) => ano === a).map(([k]) => k);
    const copa = ehAnoCopa(a), olis = ehAnoOlimpiada(a);
    let s = "";
    if (a === inicio) s = "Você nasceu";
    else if (evMundo) s = evMundo.t;
    else if (copa && olis) s = "Copa do Mundo e Olimpíadas no mesmo ano";
    else if (copa) s = "Ano de Copa do Mundo";
    else if (olis) s = "Ano de Olimpíadas";
    if (tecAno.length) s += (s ? " · " : "") + "tecnologia: " + tecAno.join(", ");
    if (idadeEntao === 18 && !s) s = "Você fez 18 anos — a vida ficou nas suas mãos";
    if (idadeEntao === 40 && !s) s = "Você fez 40 anos — metade do caminho";
    if (idadeEntao === 65 && !s) s = "Você fez 65 anos — a hora da aposentadoria";
    const passado = a < S.ano;
    itens.push({
      i: passado ? "📍" : "🔜", t: `${a} — você tinha ${idadeEntao} ${idadeEntao === 1 ? "ano" : "anos"}`,
      s: s || "ano comum — a sua vida seguiu em frente", disabled: true
    });
  }
  const futuros = [];
  for (let a = S.ano + 1; a <= Math.min(S.ano + 30, 2040); a++) {
    if (ehAnoCopa(a)) futuros.push(`⚽ Copa do Mundo em ${a}`);
    else if (ehAnoOlimpiada(a)) futuros.push(`🥇 Olimpíadas em ${a}`);
  }
  if (futuros.length) itens.push({ sec: "🔮 Próximos anos no calendário do mundo" });
  for (const f of futuros.slice(0, 8)) itens.push({ i: "🔮", t: f, s: "chegará enquanto o mundo gira", disabled: true });
  return { titulo: "🗓️ Calendário da vida", sub: `${S.anoNascimento}–${S.ano} · o mundo do seu tamanho`, itens };
};