/* ============================================================
   2. Dados: países, nomes, famílias
   ============================================================ */
const DATA = {};

/* moeda: s = símbolo, t = quanto vale 1 unidade da base (R$) nesta moeda, d = casas decimais */
DATA.paises = [
  { k: "br", nome: "Brasil", bandeira: "🇧🇷", riqueza: 0.85, custos: 0.8, moeda: { s: "R$", t: 1, d: 2 },
    m: ["Miguel", "Arthur", "Gael", "Théo", "Davi", "Bernardo", "Heitor", "Pedro", "Enzo", "João", "Lucca", "Gabriel", "Rafael", "Bruno", "Felipe", "Gustavo", "Lucas", "Matheus", "Vinícius", "Erick"],
    f: ["Alice", "Valentina", "Helena", "Laura", "Maitê", "Lívia", "Cecília", "Maria", "Ana", "Sophia", "Isabella", "Luiza", "Melissa", "Júlia", "Larissa", "Milena", "Camila", "Bruna", "Gabriela", "Beatriz"],
    sob: ["Silva", "Souza", "Oliveira", "Santos", "Pereira", "Costa", "Rodrigues", "Almeida", "Nascimento", "Lima", "Araújo", "Fernandes", "Carvalho", "Gomes", "Martins", "Rocha", "Ribeiro", "Alves", "Monteiro", "Barbosa"] },
  { k: "pt", nome: "Portugal", bandeira: "🇵🇹", riqueza: 0.95, custos: 0.95, moeda: { s: "€", t: 0.16, d: 2 },
    f: ["Matilde", "Leonor", "Carolina", "Inês", "Beatriz", "Margarida", "Ana", "Francisca", "Raquel", "Sara", "Joana", "Catarina"],
    m: ["Martim", "Duarte", "Afonso", "Lucas", "Salvador", "Tomás", "Gustavo", "Rodrigo", "Miguel", "Diogo", "Vincent", "Leandro"],
    sob: ["Sousa", "Fernandes", "Torres", "Tavares", "Castro", "Almeida", "Pinto", "Ferreira", "Moreira", "Cardoso", "Teixeira", "Nogueira"] },
  { k: "us", nome: "Estados Unidos", bandeira: "🇺🇸", riqueza: 1.25, custos: 1.3, moeda: { s: "US$", t: 0.18, d: 2 },
    f: ["Emma", "Olivia", "Ava", "Sophia", "Isabella", "Mia", "Charlotte", "Amelia", "Harper", "Evelyn", "Luna", "Grace"],
    m: ["Liam", "Noah", "Ethan", "Mason", "Logan", "James", "Elijah", "Benjamin", "Carter", "Owen", "Dylan", "Kyle"],
    sob: ["Smith", "Johnson", "Williams", "Brown", "Jones", "Miller", "Davis", "Wilson", "Moore", "Clark", "Reed", "Bryant"] },
  { k: "jp", nome: "Japão", bandeira: "🇯🇵", riqueza: 1.1, custos: 1.15, moeda: { s: "¥", t: 27, d: 0 },
    f: ["Yui", "Hina", "Sakura", "Aoi", "Rin", "Mei", "Hana", "Nanami", "Yuna", "Koharu"],
    m: ["Haruto", "Sota", "Yuto", "Riku", "Asahi", "Minato", "Kaito", "Ren", "Hinata", "Takumi"],
    sob: ["Sato", "Suzuki", "Takahashi", "Tanaka", "Watanabe", "Ito", "Nakamura", "Kobayashi", "Yamamoto", "Hasegawa"] },
  { k: "de", nome: "Alemanha", bandeira: "🇩🇪", riqueza: 1.15, custos: 1.1, moeda: { s: "€", t: 0.16, d: 2 },
    f: ["Mia", "Emma", "Hannah", "Lea", "Lena", "Marie", "Anna", "Johanna", "Frieda", "Greta"],
    m: ["Elias", "Noah", "Leon", "Paul", "Finn", "Jonas", "Luca", "Felix", "Moritz", "Anton"],
    sob: ["Müller", "Schmidt", "Weber", "Fischer", "Wagner", "Becker", "Hoffmann", "Koch", "Richter", "Braun"] },
  { k: "mx", nome: "México", bandeira: "🇲🇽", riqueza: 0.7, custos: 0.6, moeda: { s: "MX$", t: 3.3, d: 2 },
    f: ["Valeria", "Regina", "Ximena", "Camila", "Luciana", "Marisol", "Antonella", "Renata", "Sofía", "Jimena"],
    m: ["Mateo", "Santiago", "Diego", "Emiliano", "Leonardo", "Sebastián", "Matías", "Andrés", "Rodrigo", "Emilio"],
    sob: ["García", "Hernández", "López", "Ramírez", "Cruz", "Morales", "Gutiérrez", "Ortiz", "Vargas", "Castillo"] },
  { k: "ng", nome: "Nigéria", bandeira: "🇳🇬", riqueza: 0.55, custos: 0.45, moeda: { s: "₦", t: 750, d: 0 },
    f: ["Amara", "Zainab", "Chidinma", "Adaeze", "Fatima", "Ngozi", "Halima", "Ifeoma", "Aisha", "Bisola"],
    m: ["Chinedu", "Ibrahim", "Emeka", "Yusuf", "Tunde", "Obinna", "Musa", "Kelechi", "Ade", "Femi"],
    sob: ["Okafor", "Adeyemi", "Balogun", "Eze", "Nwosu", "Abubakar", "Chukwu", "Olawale", "Danjuma", "Igwe"] },
  { k: "kr", nome: "Coreia do Sul", bandeira: "🇰🇷", riqueza: 1.05, custos: 1.2, moeda: { s: "₩", t: 250, d: 0 },
    f: ["Seo-yeon", "Ji-woo", "Ha-eun", "Min-seo", "Ye-rin", "So-hee", "Da-eun", "Hye-jin", "Yu-jin", "Eun-ji"],
    m: ["Joon-ho", "Min-jun", "Seo-jun", "Do-hyun", "Ji-ho", "Hyun-woo", "Tae-yang", "Eun-seok", "Woo-jin", "Sang-min"],
    sob: ["Kim", "Lee", "Park", "Choi", "Jung", "Kang", "Yoon", "Lim", "Han", "Oh"] }
];

DATA.familias = [
  { k: "pobre", nome: "Pobre", estrelas: "★", riqueza: 0.06, ger: 0.35, w: 26,
    desc: "Os pais contam moedas no fim do mês. Nada de mesada." },
  { k: "classe-media", nome: "Classe média", estrelas: "★★", riqueza: 0.4, ger: 0.6, w: 40,
    desc: "Uma casa alugada, um carro usado e muito esforço." },
  { k: "confortavel", nome: "Confortável", estrelas: "★★★", riqueza: 1.2, ger: 0.75, w: 20,
    desc: "Sobra dinheiro no fim do mês. Cursos, viagens, network." },
  { k: "rica", nome: "Rica", estrelas: "★★★★", riqueza: 5.5, ger: 0.9, w: 10,
    desc: "Berço de ouro, escola particular e contatos poderosos." },
  { k: "milionaria", nome: "Milionária", estrelas: "★★★★★", riqueza: 30, ger: 0.55, w: 4,
    desc: "Herança, seguranças e expectativa o tempo todo." }
];

DATA.defeitosFamilia = ["Trabalhadores", "Ausentes", "Superprotetores", "Religiosos", "Artistas", "Ambiciosos", "Simples", "Tradicionais", "Viajantes", "Rígidos"];
DATA.ocupasPai = ["motorista de app", "professor", "pedreiro", "enfermeiro", "comerciante", "programador", "agrônomo", "militar", "cozinheiro", "mecânico", "bancário", "eletricista", "músico", "advogado", "caminhoneiro"];
DATA.ocupasMae = ["professora", "enfermeira", "costureira", "vendedora", "designer", "contadora", "advogada", "farmacêutica", "dona de casa", "cientista", "nutricionista", "policial", "pianista", "empresária", "assistente social"];

DATA.traits = [
  { k: "timido", nome: "Tímido", icone: "🫣", desc: "-8 em encontros, +10% foco nos estudos" },
  { k: "atrevido", nome: "Atrevido", icone: "😈", desc: "+15% em riscos, eventos de confusão mais comuns" },
  { k: "gentil", nome: "Gentil", icone: "🕊️", desc: "Relacionamentos sobem mais rápido, karma alto" },
  { k: "competitivo", nome: "Competitivo", icone: "🏆", desc: "+20% promoções, -Felicidade quando perde" },
  { k: "criativo", nome: "Criativo", icone: "🎨", desc: "Artes e música rendem o dobro" },
  { k: "obstinado", nome: "Obstinado", icone: "🧱", desc: "Nada te derruba: recupera Saúde mais rápido" },
  { k: "carisma", nome: "Carismático", icone: "🗣️", desc: "+15% em entrevistas e fama" },
  { k: "perfeccionista", nome: "Perfeccionista", icone: "📐", desc: "Notas maiores, mas Felicidade cai mais" },
  { k: "sonhador", nome: "Sonhador", icone: "🌙", desc: "+Felicidade em viagens, mas dispersa nos estudos" },
  { k: "mão-fechada", nome: "Mão fechada", icone: "🔒", desc: "Gasta 15% menos, mas presentear rende menos" },
  { k: "rebelde", nome: "Rebelde", icone: "🖤", desc: "Atrito com os pais, crime rende mais, regras te irritam" }
];

/* ---------- cidades famosas por país ---------- */
DATA.cidadesPorPais = {
  br: [
    { k: "sao-paulo", nome: "São Paulo", i: "🏙️", desc: "Cidade que nunca dorme: trânsito, fome e fama", mul: 1.2 },
    { k: "rio", nome: "Rio de Janeiro", i: "🏖️", desc: "Carnaval, mar e contraste: morro e asfalto", mul: 1.1 },
    { k: "salvador", nome: "Salvador", i: "🥁", desc: "Pelourinho, acarajé e axé até tarde", mul: 0.9 },
    { k: "fortaleza", nome: "Fortaleza", i: "🌴", desc: "Dunas, cocais e maresia o ano todo", mul: 0.8 },
    { k: "belo-horizonte", nome: "Belo Horizonte", i: "⛰️", desc: "Pão de queijo, serra e gente boa de conversa", mul: 0.9 },
    { k: "recife", nome: "Recife", i: "🌉", desc: "Veneza tropical: pontes, frevos e praia urbana", mul: 0.85 },
    { k: "porto-alegre", nome: "Porto Alegre", i: "🧉", desc: "Chimarrão, grelha e frio de verdade", mul: 0.95 },
    { k: "brasilia", nome: "Brasília", i: "🏛️", desc: "A capital: poder, diploma e trânsito de curva", mul: 1.1 }
  ],
  pt: [
    { k: "lisboa", nome: "Lisboa", i: "🚋", desc: "Colinas, tram 28 e sardinha à moda antiga", mul: 1.15 },
    { k: "porto", nome: "Porto", i: "🌉", desc: "Vinho do Porto, Ponte Dom Luís e fado", mul: 1.0 },
    { k: "coimbra", nome: "Coimbra", i: "📚", desc: "A cidade mais velha da universidade", mul: 0.9 },
    { k: "braga", nome: "Braga", i: "⛪", desc: "Sé, procissões e gente tradicional", mul: 0.85 },
    { k: "faro", nome: "Faro", i: "🏖️", desc: "Praias do Algarve e aposentados alemães", mul: 0.9 },
    { k: "aveiro", nome: "Aveiro", i: "🚣", desc: "A Veneza portuguesa: barcos e ovos moles", mul: 0.85 }
  ],
  us: [
    { k: "nova-york", nome: "Nova York", i: "🗽", desc: "A cidade que nunca dorme — e nunca barateia", mul: 1.4 },
    { k: "los-angeles", nome: "Los Angeles", i: "🎬", desc: "Hollywood, sol e fila o dia inteiro", mul: 1.25 },
    { k: "chicago", nome: "Chicago", i: "🏙️", desc: "Ventania, pizza profunda e arquitetura", mul: 1.05 },
    { k: "houston", nome: "Houston", i: "🚀", desc: "Petróleo, NASA e calor de verdade", mul: 0.95 },
    { k: "miami", nome: "Miami", i: "🌴", desc: "Praia, arte deco e sotaque do mundo todo", mul: 1.1 },
    { k: "seattle", nome: "Seattle", i: "☕", desc: "Café, chuva e montanhas verdes", mul: 1.05 }
  ],
  jp: [
    { k: "toquio", nome: "Tóquio", i: "🗼", desc: "Shibuya, trens na hora certa e 13 milhões de pessoas", mul: 1.2 },
    { k: "osaka", nome: "Osaka", i: "🏯", desc: "Comida de rua e gente que não tem vergonha de comer andando", mul: 1.0 },
    { k: "kyoto", nome: "Kyoto", i: "⛩️", desc: "Templos, geishas e jardins milimétricos", mul: 1.0 },
    { k: "yokohama", nome: "Yokohama", i: "⚓", desc: "Porto, braçola e vista da baía", mul: 1.05 },
    { k: "sapporo", nome: "Sapporo", i: "❄️", desc: "Neve, festival de gelo e ramen encorpado", mul: 0.9 },
    { k: "fukuoka", nome: "Fukuoka", i: "🍜", desc: "Yatai na rua e a melhor comida de rua do Japão", mul: 0.9 }
  ],
  de: [
    { k: "berlim", nome: "Berlim", i: "🐻", desc: "Muro que caiu, techno que ficou", mul: 1.1 },
    { k: "munique", nome: "Munique", i: "🍺", desc: "Oktoberfest, BMW e Bavária inteira", mul: 1.15 },
    { k: "hamburgo", nome: "Hamburgo", i: "⚓", desc: "Porto, chuva e fachadas de tijolo", mul: 1.05 },
    { k: "colonia", nome: "Colônia", i: "🕍", desc: "Catedral, carne de porco e Rio de renância", mul: 1.0 },
    { k: "frankfurt", nome: "Frankfurt", i: "💶", desc: "A cidade do dinheiro: bancos e arranha-céus", mul: 1.1 },
    { k: "stuttgart", nome: "Stuttgart", i: "🚗", desc: "Terra dos motores: Porsche e Mercedes", mul: 1.05 }
  ],
  mx: [
    { k: "cdmx", nome: "Cidade do México", i: "🌮", desc: "Ancestral e caótica: pirâmides no meio do betão", mul: 1.0 },
    { k: "guadalajara", nome: "Guadalajara", i: "🎻", desc: "Terra do mariachi e do tequila", mul: 0.9 },
    { k: "monterrey", nome: "Monterrey", i: "🏭", desc: "Indústria, calor e serra ao fundo", mul: 0.95 },
    { k: "cancun", nome: "Cancún", i: "🏖️", desc: "Mar caribenho e turismo sem fim", mul: 1.1 },
    { k: "oaxaca", nome: "Oaxaca", i: "🎨", desc: "Artesanato, mole e mezcal", mul: 0.8 }
  ],
  ng: [
    { k: "lagos", nome: "Lagos", i: "🌆", desc: "A gigante: Nollywood, trânsito e energia", mul: 1.0 },
    { k: "abuja", nome: "Abuja", i: "🏛️", desc: "A capital planejada: embaixadas e mansões", mul: 1.05 },
    { k: "kano", nome: "Kano", i: "🕌", desc: "Muralhas antigas e commerce do norte", mul: 0.85 },
    { k: "ibadan", nome: "Ibadan", i: "📚", desc: "A maior cidade: universidade e historia", mul: 0.85 },
    { k: "port-harcourt", nome: "Port Harcourt", i: "🛢️", desc: "Terra do petróleo no delta do Níger", mul: 0.9 }
  ],
  kr: [
    { k: "seul", nome: "Seul", i: "🏙️", desc: "K-pop, arranha-céus e metrô que nunca falha", mul: 1.2 },
    { k: "busan", nome: "Busan", i: "🌊", desc: "Praias, temple no penhasco e peixe fresco", mul: 1.0 },
    { k: "incheon", nome: "Incheon", i: "✈️", desc: "A porta de entrada: ponte, aeroporto e porto", mul: 1.05 },
    { k: "daegu", nome: "Daegu", i: "🌡️", desc: "A cidade mais quente e a terra do seda", mul: 0.95 },
    { k: "gwangju", nome: "Gwangju", i: "🕊️", desc: "Cidade da democracia e da cultura", mul: 0.9 }
  ]
};

/* ---------- leis por país: crime pesa diferente em cada lugar ---------- */
DATA.leisPorPais = {
  br: { penaMul: 1.0, sonega: 0.14, notas: ["Tráfico é crime hediondo: pena dura e sem anistia.", "Uso pessoal: a Suprema Corte descriminalizou — mas quem decide é o juiz.", "Corrupção e improbidade dão ficha suja permanente.", "Polícia militar cuida da rua; a federal cuida do crime grande."] },
  pt: { penaMul: 0.9, sonega: 0.10, notas: ["Pena menor que a média europeia, mas tribunais demoram anos.", "Prisão provisória só por crime grave ou risco de fuga.", "Sistema penitenciário aberto: permite trabalho externo."] },
  us: { penaMul: 1.5, sonega: 0.06, notas: ["Pena dura e prisão longa até para crimes pequenos.", "Porte de armas liberado em vários estados — cada estado é um país.", "Processo caríssimo: sem advogado bom, o sistema te come.", "Crimes federais (bancos, drogas) vão para prisão federal."] },
  jp: { penaMul: 1.7, sonega: 0.03, notas: ["Sistema mais severo do jogo: quase nunca há sonegação.", "Interrogatório longo e confissão valendo contra você.", "Reincidentes perdem tudo: emprego, família e aluguel.", "Drogas: pena altíssima até para traços pequenos."] },
  de: { penaMul: 0.85, sonega: 0.12, notas: ["Reabilitação é a palavra: prisões focam em reinserir.", "Crime leve raramente vira prisão — vira multa.", "Antecedentes te fecham concursos e empregos públicos."] },
  mx: { penaMul: 1.2, sonega: 0.30, notas: ["Corrupção espalhada: dá para sumir com propina — ou ser extorquido.", "Justiça lenta: processos levam décadas.", "Crime organizado manda em algumas regiões — e cobra."] },
  ng: { penaMul: 1.3, sonega: 0.18, notas: ["Sistema sobrecarregado: réus esperam anos por audiência.", "Propina resolve casos pequenos — e cria inimigos.", "Crimes em Lagos e Abuja têm força-tarefa especial."] },
  kr: { penaMul: 1.15, sonega: 0.05, notas: ["Câmeras por todo lado: anonimato quase não existe.", "Crime sexual e violência doméstica têm pena reforçada.", "Devedores e criminosos têm bloqueio de contas na hora."] }
};

/* ---------- atrito entre personalidades ---------- */
DATA.atritos = [
  { a: "timido", b: "carisma", txt: "🫣🗣️ Tímido e Carismático: um ano você brilha no palco, no outro se esconde no banheiro." },
  { a: "atrevido", b: "timido", txt: "😈🫣 Atrevido e Tímido: você pula de paraquedas e depois chora no avião." },
  { a: "gentil", b: "mão-fechada", txt: "🕊️🔒 Gentil e Mão fechada: quer dar o mundo — e conta as moedas duas vezes." },
  { a: "competitivo", b: "gentil", txt: "🏆🕊️ Competitivo e Gentil: compete com todo mundo e depois se odeia por isso." },
  { a: "rebelde", b: "perfeccionista", txt: "🖤📐 Rebelde e Perfeccionista: quebra todas as regras — e exige nota 10 nelas." },
  { a: "sonhador", b: "competitivo", txt: "🌙🏆 Sonhador e Competitivo: sonha acordado e compete consigo mesmo — e perde os dois." },
  { a: "criativo", b: "perfeccionista", txt: "🎨📐 Criativo e Perfeccionista: mil ideias e nenhuma terminada." }
];
DATA.parAtrito = function (a, b) {
  return DATA.atritos.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a)) || null;
};
DATA.tracosEmAtrito = function (tracos) {
  const out = [];
  for (let i = 0; i < tracos.length; i++)
    for (let j = i + 1; j < tracos.length; j++) {
      const p = DATA.parAtrito(tracos[i], tracos[j]);
      if (p) out.push(p);
    }
  return out;
};

/* ---------- roupas ---------- */
DATA.roupas = [
  { k: "casual", nome: "Casual", icone: "👕", desc: "Camiseta e conforto: ninguém repara, você bem", fx: { happy: 2 } },
  { k: "esportivo", nome: "Esportivo", icone: "🏃", desc: "Tudo serve de academia: saúde desde novo", fx: { health: 3 } },
  { k: "social", nome: "Social", icone: "👔", desc: "Camisa engomada: primeiras impressões melhores", fx: { looks: 3 } },
  { k: "alternativo", nome: "Alternativo", icone: "🖤", desc: "Cabelo, piercing e arte: fama criativa", fx: { fame: 2, happy: 2 } },
  { k: "executivo", nome: "Executivo", icone: "💼", desc: "Terno sob medida: dinheiro respeita roupa", fx: { smarts: 2 } },
  { k: "praia", nome: "Praia", icone: "🩳", desc: "Bermuda e chinelo o ano todo: alegria barata", fx: { happy: 4 } },
  { k: "noite", nome: "Moda noite", icone: "🥂", desc: "Brilho e salto: festa chama mais", fx: { looks: 2, fame: 1 } }
];

/* ---------- cabelos (aparência personalizável) ---------- */
DATA.cabelos = [
  { k: "escuro", nome: "Escuro", icone: "🖤", desc: "O padrão da casa" },
  { k: "loiro", nome: "Loiro", icone: "👱", desc: "Sol demais ou tintura — os dois funcionam" },
  { k: "ruivo", nome: "Ruivo", icone: "🦰", desc: "Raro no mundo, raro de ignorar" },
  { k: "cacheado", nome: "Cacheado", icone: "🦱", desc: "Mola natural: nunca fica parado" },
  { k: "careca", nome: "Careca", icone: "🧑‍🦲", desc: "Liberdade desde o berço — ou cedo demais" }
];

/* ---------- profissões dos pais (escolhidas na criação) ---------- */
DATA.profPais = [
  { k: "agricultor", m: "agricultor", f: "agricultora" },
  { k: "professor", m: "professor", f: "professora" },
  { k: "medico", m: "médico", f: "médica" },
  { k: "enfermeiro", m: "enfermeiro", f: "enfermeira" },
  { k: "motorista", m: "motorista", f: "motorista", de: 1905 },
  { k: "comerciante", m: "comerciante", f: "comerciante" },
  { k: "programador", m: "programador", f: "programadora", de: 1960 },
  { k: "militar", m: "militar", f: "militar" },
  { k: "cozinheiro", m: "cozinheiro", f: "cozinheira" },
  { k: "mecanico", m: "mecânico", f: "mecânica", de: 1905 },
  { k: "advogado", m: "advogado", f: "advogada" },
  { k: "empresario", m: "empresário", f: "empresária" },
  { k: "artista", m: "artista", f: "artista" },
  { k: "policial", m: "policial", f: "policial" },
  { k: "veterinario", m: "veterinário", f: "veterinária" },
  { k: "contador", m: "contadora", f: "contadora" },
  { k: "designer", m: "designer", f: "designer", de: 1950 },
  { k: "eletricista", m: "eletricista", f: "eletricista", de: 1900 },
  { k: "telefonista", m: "telefonista", f: "telefonista", de: 1910, ate: 1995 },
  { k: "datilografa", m: "datilógrafo", f: "datilógrafa", de: 1900, ate: 1995 },
  { k: "radioperador", m: "radioperador", f: "radioperadora", de: 1925, ate: 1975 },
  { k: "publicitario", m: "publicitário", f: "publicitária", de: 1945 }
];
function profsDaEpoca(ano) {
  return (DATA.profPais || []).filter(x => (!x.de || ano >= x.de) && (!x.ate || ano <= x.ate));
}

/* ---------- acontecimentos do mundo por ano ---------- */
DATA.eventosMundo = [
  { a: 1930, i: "⚽", t: "A primeira Copa do Mundo acontece no Uruguai — o mundo começa a se apaixonar por futebol." },
  { a: 1936, i: "🏟️", t: "Berlin sedia as Olimpíadas com propaganda gigante — e o mundo ainda vai lembrar do contraste." },
  { a: 1939, i: "💥", t: "Começa a Segunda Guerra Mundial. O mundo inteiro muda de eixo da noite pro dia." },
  { a: 1941, i: "🚢", t: "Pearl Harbor é atacado: os EUA entram na guerra e o mundo fica ainda menor." },
  { a: 1944, i: "🏖️", t: "Dia D: as praias da Normandia veem o maior desembarque da história — a Europa liberta começa a nascer." },
  { a: 1945, i: "🕊️", t: "Fim da Segunda Guerra Mundial. O mundo respira e reconstrói tudo do zero." },
  { a: 1948, i: "🇮🇱", t: "Nasce o Estado de Israel e Berlim Ocidental é abastecida por aviões durante o bloqueio soviético." },
  { a: 1950, i: "📺", t: "A TV explode em popularidade nas casas grandes — e o mundo encolhe na sala de estar." },
  { a: 1955, i: "🤝", t: "O Pacto de Varsóvia nasce: a Europa se divide em dois campos armados até o fim." },
  { a: 1957, i: "🛰️", t: "A URSS lança o Sputnik e a corrida espacial começa: o céu vira territorio." },
  { a: 1958, i: "🏎️", t: "Fórmula 1 nasce como campeonato — e o motorsport vira religião em vários países." },
  { a: 1959, i: "🌴", t: "Revolução cubana: a ilha vira símbolo da guerra fria a 160 km dos EUA." },
  { a: 1960, i: "🗽", t: "África gera 17 nações independentes num só ano — o ano da África." },
  { a: 1961, i: "🧱", t: "Berlim levanta o Muro: uma cidade cortada ao meio em uma noite." },
  { a: 1962, i: "🚀", t: "John Glenn vira o primeiro americano no espaço — e a Crise dos Mísseis em Cuba leva o mundo ao limite nuclear." },
  { a: 1963, i: "✊", t: "Marcha sobre Washington: 'I have a dream' ecoa no mundo inteiro." },
  { a: 1964, i: "🥇", t: "Olimpíadas no Japão: Tóquio mostra ao mundo o depois da guerra — e lança o shinkansen." },
  { a: 1966, i: "🎸", t: "As bandas britânicas invadem o mundo: o rock vira idioma oficial dos jovens." },
  { a: 1968, i: "🔥", t: "Ano de fogo: maio parisiense, AI-5 no Brasil, e os assassinatos de Martin Luther King e John Kennedy." },
  { a: 1969, i: "🌕", t: "O homem pisou na Lua. Três bilhões de pessoas assistem — o mundo para por 20 minutos." },
  { a: 1970, i: "🌍", t: "Primeiro Dia da Terra: o planeta vira assunto de agenda mundial." },
  { a: 1972, i: "🏅", t: "Olimpíadas de Munique: esporte e política se encontram do jeito mais duro." },
  { a: 1973, i: "🛢️", t: "Primeira crise do petróleo e golpe no Chile: a decade dos choques." },
  { a: 1974, i: "🌹", t: "25 de Abril em Portugal: a revolução dos cravos derruba a ditadura com flores nos canos." },
  { a: 1976, i: "💻", t: "A revolução dos computadores pessoais começa: garagem vira berço do futuro." },
  { a: 1979, i: "🕌", t: "Revolução iraniana: o Oriente Médio muda de eixo e o mundo nunca mais olha igual." },
  { a: 1980, i: "🎮", t: "Arcades e os primeiros consoles dominam as tardes de quem nasceu nos anos 70." },
  { a: 1985, i: "💾", t: "Microsoft lança o Windows e a cara do computador pessoal fica pronta para o resto da vida." },
  { a: 1986, i: "☢️", t: "Chernobyl explode: o mundo descobre que o átomo também cobra caro." },
  { a: 1989, i: "🧱", t: "O Muro de Berlim cai. A Europa grita junto e a história muda de canal." },
  { a: 1990, i: "🌐", t: "Tim Berners-Lee inventa a World Wide Web e a Alemanha se reunifica — dois gigantes do século num só ano." },
  { a: 1991, i: "🗺️", t: "A URSS acaba no mapa: doze países nascem de um império da noite pro dia." },
  { a: 1992, i: "🏗️", t: "Olimpíadas de Barcelona: a cidade se reinventa para o mundo em duas semanas." },
  { a: 1994, i: "⚽", t: "Copa nos Estados Unidos — e Mandela vira presidente na África do Sul: o esporte e a história junto." },
  { a: 1995, i: "🌐", t: "A internet abre pro público geral: o mundo entra pela janela do computador." },
  { a: 1998, i: "💶", t: "O euro nasce na contabilidade europeia — e o dinheiro de vários países muda de nome." },
  { a: 2000, i: "📅", t: "Vira o milênio: o mundo inteiro espera o fim — e recebe internet discada." },
  { a: 2001, i: "🗼", t: "11 de setembro: as Torres Gêmeas caem e o mundo entra numa era de medo e vigilância." },
  { a: 2002, i: "🏆", t: "Copa na Coreia e Japão: o mundo cabe num estádio — e o futebol vira espetáculo global." },
  { a: 2003, i: "👥", t: "Friendster nasce: a primeira grande rede social mostra que o mundo quer se exponar." },
  { a: 2004, i: "📘", t: "Facebook (e o Orkut no Brasil) explodes: a vida virou perfil — e o perfil virou vida." },
  { a: 2005, i: "📹", t: "YouTube no ar: qualquer pessoa com câmera vira possível estrela do mundo inteiro." },
  { a: 2006, i: "🐦", t: "Twitter nasce: o mundo cabe em 140 caracteres — e a discussão nacional também." },
  { a: 2007, i: "📱", t: "iPhone presentation: o smartphone muda o bolso, a bolsa e a atenção de milhões de pessoas." },
  { a: 2008, i: "📉", t: "Crise financeira global: a bolha estoura — e Obama é eleito nos EUA com a frase 'sim, we can'." },
  { a: 2010, i: "⚽", t: "Copa na África do Sul: o continente do futebol veste verde e amarelo pela primeira vez." },
  { a: 2011, i: "🌷", t: "Primavera Árabe abala o Oriente Médio — e Steve Jobs morre deixando o mundo sem dono da próxima coisa." },
  { a: 2012, i: "🏙️", t: "Olimpíadas de Londres: o relojinho de Big Ben marca a abertura perfeita." },
  { a: 2013, i: "🏳️", t: "No Brasil, o CNJ equipara casamento homoafetivo ao heteroafetivo — o país vira referência no assunto." },
  { a: 2014, i: "🏆", t: "Copa no Brasil: o mundo inteiro dentro do estádio do Maracanã." },
  { a: 2015, i: "🗼", t: "Atentados em Paris unem o mundo — e nos EUA o casamento entre pessoas do mesmo sexo vira lei nacional." },
  { a: 2016, i: "🏅", t: "Olimpíadas no Rio e Pokémon Go tomando as ruas: o mundo-maravilha recebe o planeta — todo mundo olhando pro celular." },
  { a: 2018, i: "⚽", t: "Copa na Rússia: VAR entra no jogo e a discussão vira global." },
  { a: 2020, i: "😷", t: "Pandemia global: o mundo para, a internet cresce e o tédio vira indústria." },
  { a: 2021, i: "💉", t: "Vacinas contra a pandemia chegam: o mundo volta a respirar — e descobre o custo do isolamento." },
  { a: 2022, i: "🏜️", t: "Copa no Catar: areia, arbitragem e a primeira Copa no deserto." },
  { a: 2024, i: "🗼", t: "Olimpíadas em Paris: a Torre Eiffel abre o mundo mais uma vez." },
  { a: 2026, i: "🌎", t: "Copa do Mundo na América do Norte: México, EUA e Canadá recebem o planeta." }
];

/* ---------- eras por país (contexto de infância) ---------- */
DATA.eventosEras = {
  br: [
    { de: 1930, ate: 1945, i: "☕", t: "Economia do café e o Estado Novo: rádio em cada esquina." },
    { de: 1964, ate: 1985, i: "🪖", t: "Anos de ditadura militar: censura, milagre econômico e silêncio política." },
    { de: 1985, ate: 1994, i: "🗳️", t: "Redemocratização: eleições, inflação alta e moeda nova a cada ano." },
    { de: 1994, ate: 2010, i: "📈", t: "Real estável e ascensão do consumo: TV aberta domina a casa brasileira." },
    { de: 2010, ate: 2026, i: "📱", t: "Brasil conectado: 4G, redes sociais e delivery mudando o jeito de viver." }
  ],
  jp: [
    { de: 1945, ate: 1964, i: "🏗️", t: "Reconstrução pós-guerra e milagre econômico: trem-bala chegando." },
    { de: 1964, ate: 1991, i: "🎌", t: "Bolha econômica: Tóquio vale mais que todo país — até estourar." },
    { de: 1991, ate: 2026, i: "🎮", t: "Década perdida e cultura pop: anime, game e console como exportação." }
  ],
  de: [
    { de: 1945, ate: 1961, i: "🏚️", t: "Pós-guerra: escombros, Marshall Plan e o milagre econômico alemão." },
    { de: 1961, ate: 1989, i: "🧱", t: "Dois países num só: Oeste capitalista, Leste comunista, família dividida." },
    { de: 1989, ate: 2026, i: "🤝", t: "Reunificação: Berlim vira capital de novo e o país paga a conta da história." }
  ],
  us: [
    { de: 1930, ate: 1945, i: "🌾", t: "Depression e depois a guerra: o mundo olha pra América." },
    { de: 1945, ate: 1975, i: "🚗", t: "Boom suburbano: carro, TV e o son americano na estrada." },
    { de: 1975, ate: 2000, i: "💻", t: "Era digital: garagem vira vale do silício e o mundo clica." },
    { de: 2000, ate: 2026, i: "📱", t: "Século das redes: smartphone, streaming e polarização." }
  ],
  mx: [
    { de: 1930, ate: 1970, i: "🏭", t: "Milagre mexicano: industrialização e a cidade crescendo sem planejar." },
    { de: 1970, ate: 1994, i: "🛢️", t: "Petróleo e crise da dívida: o país endividado e o neoliberalismo chegando." },
    { de: 1994, ate: 2026, i: "🌮", t: "Nafta, democracia alternada e a cultura tacos-and-music exportada." }
  ],
  ng: [
    { de: 1960, ate: 1990, i: "🥁", t: "Independência e republica: o gigante africano aprendendo a andar." },
    { de: 1990, ate: 2010, i: "🎬", t: "Nollywood explode e a democracia finalmente chega — com turbulência." },
    { de: 2010, ate: 2026, i: "📱", t: "Lagos tech: fintech, música e a juventude mais numerosa do mundo." }
  ],
  kr: [
    { de: 1950, ate: 1980, i: "🏗️", t: "Posguerra e boom industrial: chaebol crescendo à força de trabalho." },
    { de: 1980, ate: 2000, i: "🏅", t: "Seul 1988: o país se abre pro mundo justamente quando conquista." },
    { de: 2000, ate: 2026, i: "🎤", t: "Hallyu: K-pop, drama e skincare exportando a Coreia pro planeta." }
  ],
  pt: [
    { de: 1930, ate: 1974, i: "⚓", t: "Estado Novo e império colonial nas últimas engrenagens." },
    { de: 1974, ate: 2000, i: "🌹", t: "25 de Abril: a revolução dos cravos e a democracia chegando." },
    { de: 2000, ate: 2026, i: "📱", t: "Euro e turismo: o país antigo vendendo o passado pro mundo inteiro." }
  ]
};
