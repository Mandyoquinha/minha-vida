/* ============================================================
   11. Dados de época e lugar: normas sociais, títulos de nobreza,
   doenças físicas, DSTs, máfia, cargos políticos, casamento, presentes.
   (Lote 2026-12-18: doença física PASSOU a existir por pedido do jogador;
   saúde mental segue com moldura responsável, nunca detalhar métodos.)
   ============================================================ */

/* ---------------- normas por país e época ----------------
   aceito: [{ate: ano, a: nível 0-100}] — como a sociedade enxerga
   quem ama fora da norma; abortos: legal / restrito / proibido por época;
   trans: cirurgia de afirmação disponível? (true / "parcial" / false) */
DATA.transLeis = {
  br: { ok: true, nota: "No Brasil o SUS garante cirurgia de afirmação de gênero, e o STF reconhece mudança de nome e gênero sem operação (desde 2018)." },
  pt: { ok: true, nota: "Em Portugal, o serviço público de saúde realiza e cobre cirurgia de afirmação de gênero." },
  us: { ok: true, nota: "Nos EUA depende do estado e do plano de saúde: em uns é garantido e coberto, em outros é restrito ou proibido." },
  de: { ok: true, nota: "Na Alemanha, decisões judiciais garantem a cobertura da cirurgia de afirmação de gênero." },
  mx: { ok: "parcial", nota: "No México varia por estado: alguns dão atendimento público gratuito; outros não têm serviço algum." },
  jp: { ok: "parcial", nota: "No Japão a cirurgia não é coberta pelo seguro público e a mudança legal de gênero sempre exigiu requisitos médicos — em 2025 um tribunal derrubou a principal exigência, mas o caminho ainda é longo." },
  kr: { ok: false, nota: "Na Coreia do Sul não há reconhecimento legal de pessoa trans; a cirurgia de afirmação é rara e sem cobertura." },
  ng: { ok: false, nota: "Na Nigéria, relações entre pessoas do mesmo sexo são crime em vários estados e não existe atendimento público de afirmação de gênero." }
};

DATA.normas = {
  br: { aceito: [{ ate: 1984, a: 32 }, { ate: 2004, a: 58 }, { ate: 2100, a: 78 }], abortos: [{ ate: 2100, t: "legal" }] },
  pt: { aceito: [{ ate: 1974, a: 22 }, { ate: 2001, a: 58 }, { ate: 2100, a: 82 }], abortos: [{ ate: 2100, t: "legal" }] },
  us: { aceito: [{ ate: 1969, a: 16 }, { ate: 1993, a: 38 }, { ate: 2015, a: 62 }, { ate: 2022, a: 54 }, { ate: 2100, a: 63 }], abortos: [{ ate: 1972, t: "proibido" }, { ate: 2021, t: "legal" }, { ate: 2100, t: "restrito" }] },
  jp: { aceito: [{ ate: 1995, a: 34 }, { ate: 2020, a: 46 }, { ate: 2100, a: 55 }], abortos: [{ ate: 2100, t: "legal" }] },
  de: { aceito: [{ ate: 1945, a: 12 }, { ate: 1990, a: 46 }, { ate: 2002, a: 72 }, { ate: 2100, a: 86 }], abortos: [{ ate: 2100, t: "legal" }] },
  mx: { aceito: [{ ate: 1970, a: 20 }, { ate: 2006, a: 46 }, { ate: 2100, a: 66 }], abortos: [{ ate: 2100, t: "restrito" }] },
  ng: { aceito: [{ ate: 2100, a: 9 }], abortos: [{ ate: 2100, t: "proibido" }] },
  kr: { aceito: [{ ate: 2100, a: 24 }], abortos: [{ ate: 2100, t: "proibido" }] }
};

/* ---------------- tecnologia: o que existe em cada ano ----------------
   Fatos reais: web pública ~1991-1995, Friendster 2003, Orkut/Facebook 2004,
   YouTube 2005, Twitter 2006, iPhone 2007, Instagram 2010, TikTok 2016. */
DATA.tecnologia = { internet: 1995, redeSocial: 2003, video: 2005, smartphone: 2007, tiktok: 2016, telefone: 1925, radio: 1925, tv: 1950, computador: 1975, celular: 1985, videogame: 1975, streaming: 2000 };

/* ---------------- casamento entre pessoas do mesmo sexo (ano real) ----------------
   null = nunca reconhecido no país. Fontes: Brasil CNJ 2013, Portugal 2010,
   México Cidade do México 2009 e resto do país até 2022, EUA Obergefell 2015,
   Alemanha 2017; Japão/ Coreia do Sul/ Nigéria sem reconhecimento legal. */
DATA.casamentoIgual = { br: 2013, pt: 2010, us: 2015, de: 2017, mx: 2022, jp: null, kr: null, ng: null };

/* ---------------- eras de repressão (censura, prisões, AI-5, PIDE...) ----------------
   O que o jogo usa: pena mais dura para crimes políticos e de costume,
   leis barradas pela censura e medo de denunciar. */
DATA.repressao = {
  br: [
    { de: 1937, ate: 1945, nome: "Estado Novo", nota: "censura, prisões e silêncio imposto" },
    { de: 1964, ate: 1985, nome: "ditadura militar", nota: "AI-5, censura, exílios e tortura" }
  ],
  pt: [{ de: 1933, ate: 1974, nome: "Estado Novo", nota: "PIDE, censura e trabalho forçado" }],
  de: [{ de: 1933, ate: 1945, nome: "ditadura nazista", nota: "perseguição, censura e horror" }],
  ng: [
    { de: 1966, ate: 1979, nome: "governo militar", nota: "golpes e instabilidade" },
    { de: 1984, ate: 1999, nome: "governo militar", nota: "lei marcial e execuções sumárias" }
  ],
  kr: [{ de: 1961, ate: 1987, nome: "governo militar", nota: "lei marcial, censura e protestos esmagados" }],
  mx: [{ de: 1930, ate: 2000, nome: "partido único", nota: "um só partido no poder por sete décadas" }],
  us: [], jp: []
};

/* ---------------- títulos de nobreza por lugar e época ----------------
   famMin = riqueza mínima da família (DATA.familias[].riqueza). */
DATA.titulos = [
  { k: "barao", m: "Barão", f: "Baronesa", icone: "🎩", paises: ["br", "pt"], de: 1822, ate: 1930, famMin: 5.5, chance: 0.16,
    desc: "Terra, café ou fábrica — o sobrenome da família abriu caminho para um título." },
  { k: "barao", m: "Barão", f: "Baronesa", icone: "🎩", paises: ["de"], de: 1871, ate: 1918, famMin: 5.5, chance: 0.14,
    desc: "O Império alemão reconhecia títulos de família rica há mais de um século." },
  { k: "barao", m: "Barão", f: "Baronesa", icone: "🎩", paises: ["mx"], de: 1876, ate: 1910, famMin: 5.5, chance: 0.14,
    desc: "No Porfiriato, fazendas de henequén e café valiam títulos de nobreza." },
  { k: "barao", m: "Barão", f: "Baronesa", icone: "🎩", paises: ["us"], de: 1870, ate: 1929, famMin: 30, chance: 0.10,
    desc: "Era do Ouro: ferrovia, petróleo e aço. Os jornais chamavam de 'barões ladrões'." },
  { k: "barao", m: "Barão", f: "Baronesa", icone: "🎩", paises: ["jp"], de: 1884, ate: 1912, famMin: 5.5, chance: 0.12,
    desc: "A nobreza kazoku do Japão imperial reconhecia condes, marqueses e barões." },
  { k: "conde", m: "Conde", f: "Condessa", icone: "👑", paises: ["br", "pt", "de", "mx", "us"], de: 1850, ate: 1918, famMin: 30, chance: 0.08,
    desc: "Sangue antigo, sobrenome no jornal e convite garantido em qualquer baile." },
  { k: "principe", m: "Príncipe", f: "Princesa", icone: "👑", paises: ["br", "pt", "de", "kr", "jp"], de: 1822, ate: 1910, famMin: 30, chance: 0.05, royal: true,
    desc: "Você nasceu dentro de uma casa real — o nome vale mais que ouro." },
  { k: "rei", m: "Rei", f: "Rainha", icone: "👑", paises: ["br", "pt", "kr", "jp"], de: 1822, ate: 1910, famMin: 30, chance: 0.012, royal: true,
    desc: "Raro até dentro da realeza: você nasceu herdeiro(a) do trono." },
  { k: "chefe", m: "Chefe", f: "Matriarca", icone: "🪶", paises: ["ng"], de: 1900, ate: 2100, famMin: 1.2, chance: 0.12,
    desc: "Liderança tradicional reconhecida pela comunidade — voz que o bairro inteiro ouve." }
];

/* ---------------- doenças físicas (permitidas desde 2026-12-18) ----------------
   grav: gravidade 1-5 · raro: peso · cura: chance base de sucesso do tratamento
   custo: base em dinheiro do país · min: idade mínima · oculta: chance de vir escondida
   cronica: controla com tratamento, mas não some · letal: risco anual sem tratamento */
DATA.doencas = [
  { k: "gripe", nome: "Gripe", icone: "🤧", grav: 1, raro: 26, cura: 0.95, custo: 120, min: 0, oculta: 0, cronica: false, nota: "Passa em uma semana com repouso e água." },
  { k: "sinusite", nome: "Sinusite", icone: "🤕", grav: 1, raro: 14, cura: 0.9, custo: 180, min: 5, oculta: 0.1, cronica: false, nota: "Cabeça pesada sem fim." },
  { k: "alergias", nome: "Alergias fortes", icone: "🤧", grav: 1, raro: 12, cura: 0.7, custo: 200, min: 1, oculta: 0.2, cronica: true, nota: "Controle com antialérgico; nunca some de vez." },
  { k: "asma", nome: "Asma", icone: "🫁", grav: 2, raro: 7, cura: 0.55, custo: 700, min: 1, oculta: 0.3, cronica: true, nota: "Sem cura, mas o tratamento controla os ataques — a bombinha salva vidas." },
  { k: "enxaqueca", nome: "Enxaqueca crônica", icone: "🤯", grav: 2, raro: 9, cura: 0.65, custo: 500, min: 8, oculta: 0.25, cronica: true, nota: "Dores de cabeça que comem dias inteiros." },
  { k: "celiaca", nome: "Doença celíaca", icone: "🌾", grav: 2, raro: 4, cura: 0.8, custo: 600, min: 2, oculta: 0.4, cronica: true, nota: "Sem glúten, dá para viver bem — o diagnóstico demora anos." },
  { k: "colesterol", nome: "Colesterol alto", icone: "🍔", grav: 2, raro: 11, cura: 0.7, custo: 400, min: 25, oculta: 0.5, cronica: true, nota: "Silencioso: só exames de sangue avisam." },
  { k: "hipertensao", nome: "Hipertensão", icone: "❤️‍🩹", grav: 3, raro: 10, cura: 0.55, custo: 600, min: 25, oculta: 0.55, cronica: true, nota: "A 'assassina silenciosa': pressão alta sem sintomas até o estrago." },
  { k: "diabetes2", nome: "Diabetes tipo 2", icone: "🩸", grav: 3, raro: 6, cura: 0.5, custo: 900, min: 30, oculta: 0.5, cronica: true, nota: "Controle com dieta, remédio e acompanhamento." },
  { k: "hepatite", nome: "Hepatite", icone: "🟡", grav: 3, raro: 3, cura: 0.7, custo: 2500, min: 5, oculta: 0.4, cronica: false, nota: "O fígado pede socorro; tratamento existe." },
  { k: "pneumonia", nome: "Pneumonia", icone: "😮‍💨", grav: 3, raro: 5, cura: 0.85, custo: 1800, min: 2, oculta: 0, cronica: false, nota: "Pulmão inflamado — pronta atendimento salva." },
  { k: "artrite", nome: "Artrite", icone: "🦴", grav: 2, raro: 5, cura: 0.5, custo: 800, min: 50, oculta: 0.3, cronica: true, nota: "As juntas doem todo dia; fisioterapia ajuda muito." },
  { k: "cardiopatia", nome: "Doença cardíaca", icone: "💔", grav: 4, raro: 2.5, cura: 0.4, custo: 12000, min: 40, oculta: 0.45, cronica: true, letal: 0.09, nota: "Coração cansado: sem tratamento, o risco cresce todo ano." },
  { k: "cancer", nome: "Câncer", icone: "🎗️", grav: 5, raro: 1.5, cura: 0.45, custo: 25000, min: 18, oculta: 0.5, cronica: false, letal: 0.11, nota: "Quimio e radioterapia têm chances reais — ignorar é sentença." },
  { k: "renal", nome: "Falência renal", icone: "🫘", grav: 5, raro: 1, cura: 0.35, custo: 30000, min: 45, oculta: 0.5, cronica: true, letal: 0.1, nota: "Dialise sustenta a vida enquanto o rim não responde." },
  { k: "alzheimer", nome: "Alzheimer", icone: "🧠", grav: 4, raro: 1.5, cura: 0.15, custo: 15000, min: 68, oculta: 0.3, cronica: true, letal: 0.05, nota: "A memória escapa aos poucos; tratamento atrasa, não cura." }
];

/* ---------------- DSTs (sexo sem proteção pode dar) ---------------- */
DATA.dsts = [
  { k: "gonorreia", nome: "Gonorreia", icone: "🦠", grav: 2, raro: 3, curavel: true, nota: "Tem cura com antibiótico — tratar logo." },
  { k: "clamidia", nome: "Clamídia", icone: "🦠", grav: 2, raro: 3, curavel: true, nota: "Muitas vezes sem sintomas; o exame pega." },
  { k: "sifilis", nome: "Sífilis", icone: "🌀", grav: 3, raro: 2, curavel: true, nota: "Tratável em qualquer fase — mas sem tratamento, destrói o corpo." },
  { k: "herpes", nome: "Herpes", icone: "⚡", grav: 2, raro: 3, curavel: false, nota: "Vírus crônico: surtos com estresse; o tratamento controla." },
  { k: "hpv", nome: "HPV", icone: "🛡️", grav: 2, raro: 3, curavel: false, nota: "A maioria limpa sozinha em 2 anos; o rastreio pega lesões cedo." },
  { k: "hepatiteB", nome: "Hepatite B", icone: "🟡", grav: 3, raro: 1.5, curavel: true, nota: "Vacina disponível; com tratamento, vida normal." },
  { k: "hiv", nome: "HIV", icone: "🎗️", grav: 4, raro: 1, curavel: false, nota: "Com tratamento correto a carga viral fica indetectável — e indetectável = intransmissível. Dá para viver muito." }
];

/* ---------------- métodos contraceptivos ---------------- */
DATA.metodos = [
  { k: "camisinha", nome: "Camisinha", icone: "🛡️", efic: 0.85, nota: "Único que também protege contra DSTs. Camisinha velha ou furada não protege nada." },
  { k: "pilula", nome: "Pílula contraceptiva", icone: "💊", efic: 0.92, nota: "Todo dia, sem esquecer. Não protege contra DSTs." },
  { k: "diu", nome: "DIU", icone: "⭕", efic: 0.99, nota: "Colocado pelo médico, dura anos. Não protege contra DSTs." },
  { k: "implante", nome: "Implante no braço", icone: "💉", efic: 0.99, nota: "Três anos de proteção. Não protege contra DSTs." },
  { k: "injecao", nome: "Injeção mensal", icone: "💉", efic: 0.96, nota: "Aplicada uma vez por mês. Não protege contra DSTs." }
];

/* ---------------- presentes (escolha o que você dá) ---------------- */
DATA.presentes = [
  { k: "flores", nome: "Buquê de flores", icone: "🌷", custo: 90, vibe: "romance" },
  { k: "chocolate", nome: "Caixa de bombons", icone: "🍫", custo: 70, vibe: "carinho" },
  { k: "perfume", nome: "Perfume importado", icone: "🧴", custo: 280, vibe: "luxo" },
  { k: "livro", nome: "O livro que a pessoa quer desde sempre", icone: "📚", custo: 95, vibe: "mente" },
  { k: "bijuteria", nome: "Peça de joalheria", icone: "💍", custo: 550, vibe: "luxo" },
  { k: "tecnologia", nome: "Eletrônico novo", icone: "🎧", custo: 480, vibe: "prático" },
  { k: "viagem", nome: "Vale-viagem surpresa", icone: "✈️", custo: 950, vibe: "aventura" },
  { k: "retrato", nome: "Algo feito à mão por você", icone: "🧶", custo: 15, vibe: "carinho" }
];

/* ---------------- máfia ---------------- */
DATA.mafia = {
  niveis: ["Recruta", "Soldado", "Capo", "Consigliere", "Chefe"],
  pedidos: [
    { k: "cobrar", t: "Cobrar a 'taxa' de um comerciante que parou de pagar", i: "💶", ganho: [2000, 9000], risco: 0.22 },
    { k: "entrega", t: "Fazer uma entrega silenciosa, sem perguntar o que tem na caixa", i: "📦", ganho: [3000, 15000], risco: 0.3 },
    { k: "intimidar", t: "Intimidar quem atrapalhou os negócios da família", i: "😤", ganho: [1200, 6000], risco: 0.34 },
    { k: "roubo", t: "Comandar o roubo de um caminhão de carga", i: "🚚", ganho: [15000, 60000], risco: 0.48 },
    { k: "golpe", t: "Assinar um golpe grande que leva o nome da organização", i: "🎭", ganho: [40000, 150000], risco: 0.58 }
  ]
};

/* ---------------- carreira política ---------------- */
DATA.cargosPol = [
  { k: "vereador", nome: "Vereador(a)", icone: "🏛️", fama: 20, grana: 80000, sal: 12000, poder: 5, cidade: true },
  { k: "prefeito", nome: "Prefeito(a)", icone: "🏙️", fama: 35, grana: 300000, sal: 35000, poder: 20, cidade: true },
  { k: "deputado", nome: "Deputado(a) Estadual", icone: "📜", fama: 44, grana: 500000, sal: 50000, poder: 35 },
  { k: "governador", nome: "Governador(a)", icone: "🌆", fama: 54, grana: 1200000, sal: 90000, poder: 55, cidade: true },
  { k: "senador", nome: "Senador(a)", icone: "🏛️", fama: 60, grana: 2000000, sal: 110000, poder: 66 },
  { k: "presidente", nome: "Presidente da República", icone: "🎖️", fama: 72, grana: 4000000, sal: 200000, poder: 85 }
];
DATA.leisPol = [
  { k: "educacao", nome: "Ampliar escolas e bolsas de estudo", icone: "🎓", efeito: "Inteligência e felicidade do país sobem" },
  { k: "saude", nome: "Construir hospitais e postos", icone: "🏥", efeito: "Saúde pública melhor pra todos" },
  { k: "seguranca", nome: "Mais polícia e mais presídios", icone: "🚓", efeito: "Crime recua, liberdades encolhem" },
  { k: "economia", nome: "Reforma econômica e obras", icone: "📈", efeito: "Economia cresce, nem todo mundo ganha" },
  { k: "impostos", nome: "Cortar impostos dos ricos", icone: "💰", efeito: "Bolso dos poderosos cresce; sua base reclama" },
  { k: "costumes", nome: "Proteger os direitos das minorias", icone: "🌈", efeito: "Aceitação social sobe no país" }
];

/* ---------------- casamento sob medida ---------------- */
DATA.casamento = {
  locais: [
    { k: "igreja", nome: "Cerimônia na igreja", icone: "⛪", mult: 1.0, nota: "O clássico com bênção" },
    { k: "civil", nome: "No cartório", icone: "🏛️", mult: 0.6, nota: "Rápido, só os dois e a lei" },
    { k: "praia", nome: "Casamento na praia", icone: "🏖️", mult: 0.9, nota: "Pé na areia e o pôr do sol como testemunha" },
    { k: "campo", nome: "Festa no campo", icone: "🌾", mult: 0.8, nota: "Rústico, interior e comida de verdade" },
    { k: "jardim", nome: "Festa no jardim", icone: "🌿", mult: 1.1, nota: "Luzinha, flores e música ao vivo" },
    { k: "destino", nome: "Celebração em destino dos sonhos", icone: "✈️", mult: 1.8, nota: "Os dois e os convidados mais próximos viajam" },
    { k: "mansao", nome: "Festa na mansão alugada", icone: "🏰", mult: 2.5, nota: "Exagero com estilo — todos vão falar disso" }
  ],
  cores: [
    { k: "branco", nome: "Branco e dourado", icone: "🤍" },
    { k: "vermelho", nome: "Vermelho paixão", icone: "❤️" },
    { k: "roxo", nome: "Roxo e lavanda", icone: "💜" },
    { k: "azul", nome: "Azul e prata", icone: "💙" },
    { k: "verde", nome: "Verde natureza", icone: "💚" },
    { k: "preto", nome: "Preto minimalista", icone: "🖤" }
  ],
  roupas: [
    { k: "princesa", nome: "Vestido de princesa", icone: "👰" },
    { k: "sereia", nome: "Vestido sereia", icone: "🧜‍♀️" },
    { k: "minimal", nome: "Vestido minimalista", icone: "🕊️" },
    { k: "traje", nome: "Traje masculino clássico", icone: "🤵" },
    { k: "trajecolor", nome: "Traje colorido", icone: "🎨" },
    { k: "livre", nome: "Cada um com o que quiser", icone: "✨" }
  ],
  convidados: [
    { k: "intimo", nome: "Só os mais íntimos (20 pessoas)", icone: "👥", mult: 0.5 },
    { k: "medio", nome: "Médio (80 pessoas)", icone: "🎉", mult: 1.0 },
    { k: "grande", nome: "Grande (200 pessoas)", icone: "🪩", mult: 1.6 },
    { k: "mega", nome: "O país inteiro convidado (500+)", icone: "🌟", mult: 2.4 }
  ]
};