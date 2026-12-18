/* ============================================================
   3. Dados: educação e carreiras
   ============================================================ */
DATA.edu = {
  etapas: [
    { k: "pre", nome: "Educação Infantil", de: 0, ate: 5, icone: "🧸" },
    { k: "fund", nome: "Ensino Fundamental", de: 6, ate: 14, icone: "🎒", anos: 9 },
    { k: "medio", nome: "Ensino Médio", de: 15, ate: 17, icone: "📘", anos: 3 },
    { k: "superior", nome: "Faculdade", de: 18, ate: 25, icone: "🎓" },
    { k: "pos", nome: "Pós-graduação", de: 22, ate: 30, icone: "🔬" }
  ],
  cursos: [
    { k: "medicina", nome: "Medicina", anos: 6, mensalidade: 4200, smarts: 72, icone: "🩺" },
    { k: "direito", nome: "Direito", anos: 5, mensalidade: 2100, smarts: 62, icone: "⚖️" },
    { k: "engenharia", nome: "Engenharia", anos: 5, mensalidade: 1900, smarts: 66, icone: "⚙️" },
    { k: "arquitetura", nome: "Arquitetura", anos: 5, mensalidade: 1700, smarts: 60, icone: "📐" },
    { k: "computacao", nome: "Ciência da Computação", anos: 4, mensalidade: 1500, smarts: 64, icone: "💻" },
    { k: "psicologia", nome: "Psicologia", anos: 5, mensalidade: 1400, smarts: 55, icone: "🧠" },
    { k: "enfermagem", nome: "Enfermagem", anos: 4, mensalidade: 1100, smarts: 50, icone: "💉" },
    { k: "pedagogia", nome: "Pedagogia", anos: 4, mensalidade: 700, smarts: 45, icone: "🍎" },
    { k: "administracao", nome: "Administração", anos: 4, mensalidade: 1000, smarts: 45, icone: "📊" },
    { k: "economia", nome: "Economia", anos: 4, mensalidade: 1300, smarts: 60, icone: "💹" },
    { k: "comunicacao", nome: "Comunicação Social", anos: 4, mensalidade: 1100, smarts: 42, looks: 45, icone: "📺" },
    { k: "design", nome: "Design", anos: 4, mensalidade: 1200, smarts: 45, looks: 40, icone: "🎨" },
    { k: "veterinaria", nome: "Veterinária", anos: 5, mensalidade: 1500, smarts: 55, icone: "🐾" },
    { k: "farmacia", nome: "Farmácia", anos: 5, mensalidade: 1200, smarts: 52, icone: "⚗️" },
    { k: "nutricao", nome: "Nutrição", anos: 4, mensalidade: 1000, smarts: 48, icone: "🥗" },
    { k: "educacao-fisica", nome: "Educação Física", anos: 4, mensalidade: 900, health: 60, smarts: 38, icone: "🏃" },
    { k: "musica", nome: "Música", anos: 4, mensalidade: 800, smarts: 38, icone: "🎻" },
    { k: "ciencias", nome: "Ciências Biológicas", anos: 4, mensalidade: 900, smarts: 58, icone: "🔬" }
  ],
  tecnicos: [
    { k: "tec-ti", nome: "Técnico em Informática", anos: 2, custo: 14000, smarts: 42, icone: "🖥️" },
    { k: "tec-enfermagem", nome: "Técnico em Enfermagem", anos: 2, custo: 11000, smarts: 38, icone: "🩹" },
    { k: "tec-eletronica", nome: "Técnico em Eletrônica", anos: 2, custo: 12000, smarts: 44, icone: "🔧" },
    { k: "tec-admin", nome: "Técnico em Administração", anos: 2, custo: 8000, smarts: 32, icone: "🗂️" },
    { k: "tec-enfermagem2", nome: "Técnico em Segurança do Trabalho", anos: 2, custo: 10000, smarts: 36, icone: "🦺" },
    { k: "tec-agro", nome: "Técnico em Agrimensura", anos: 2, custo: 9000, smarts: 36, icone: "🌾" }
  ],
  pos: [
    { k: "residencia", nome: "Residência médica", anos: 3, custo: 0, exige: "medicina", icone: "🏥" },
    { k: "mba", nome: "MBA em Gestão", anos: 2, custo: 60000, icone: "📈" },
    { k: "mestrado", nome: "Mestrado", anos: 2, custo: 25000, icone: "📚" },
    { k: "doutorado", nome: "Doutorado", anos: 4, custo: 15000, icone: "🎖️" },
    { k: "oab", nome: "Exame da OAB", anos: 1, custo: 4000, exige: "direito", icone: "⚖️" },
    { k: "crm", nome: "Registro no CRM", anos: 1, custo: 6000, exige: "medicina", icone: "🩺" },
    { k: "concurso", nome: "Curso para concurso público", anos: 2, custo: 12000, icone: "📝" }
  ]
};

/* edu exigida: 0 = nenhum, 1 = ensino médio, 2 = técnico, 3 = faculdade, 4 = pós/especialização */
DATA.carreiras = [
  /* ---------------- Sem diploma ---------------- */
  { k: "repositor", nome: "Repositor de loja", icone: "📦", cat: "Serviços", edu: 0, sal: [1600, 2400], req: { health: 35 }, niveis: ["Ajudante", "Repositor", "Encarregado de setor", "Gerente de loja"], w: 4 },
  { k: "caixa", nome: "Operador de caixa", icone: "🧾", cat: "Serviços", edu: 0, sal: [1600, 2600], req: {}, niveis: ["Caixa", "Caixa sênior", "Supervisor de frente", "Gerente de loja"], w: 4 },
  { k: "garcom", nome: "Garçom", icone: "🍽️", cat: "Serviços", edu: 0, sal: [1700, 3400], req: { health: 30 }, niveis: ["Garçom", "Chefe de fila", "Maître", "Gerente de restaurante"], w: 4 },
  { k: "entregador", nome: "Entregador", icone: "🛵", cat: "Serviços", edu: 0, sal: [1800, 4200], req: { health: 45 }, niveis: ["Entregador", "Rota VIP", "Líder de equipe", "Dono de frota"], w: 4, risco: 0.05 },
  { k: "motorista", nome: "Motorista de aplicativo", icone: "🚗", cat: "Serviços", edu: 0, sal: [2200, 5200], req: { health: 35 }, niveis: ["Motorista", "Motorista top", "Frota própria", "Sócio de locadora"], w: 4, precisa: "carteira" },
  { k: "seguranca", nome: "Segurança", icone: "🛡️", cat: "Serviços", edu: 0, sal: [2100, 3800], req: { health: 60 }, niveis: ["Vigilante", "Segurança pessoal", "Chefe de segurança", "Diretor de segurança"], w: 3 },
  { k: "pedreiro", nome: "Construtor", icone: "🧱", cat: "Ofícios", edu: 0, sal: [2000, 4600], req: { health: 55 }, niveis: ["Servente", "Pedreiro", "Mestre de obras", "Empreiteiro"], w: 3 },
  { k: "mecanico", nome: "Mecânico", icone: "🔧", cat: "Ofícios", edu: 0, sal: [2000, 5000], req: { smarts: 35, health: 40 }, niveis: ["Aprendiz", "Mecânico", "Mestre", "Dono de oficina"], w: 3 },
  { k: "cabeleireiro", nome: "Cabeleireiro(a)", icone: "💇", cat: "Ofícios", edu: 0, sal: [1800, 6000], req: { looks: 50 }, niveis: ["Assistente", "Profissional", "Estilista", "Dono de salão"], w: 3 },
  { k: "recepcionista", nome: "Recepcionista", icone: "🛎️", cat: "Serviços", edu: 0, sal: [1700, 3000], req: {}, niveis: ["Recepcionista", "Recepção executiva", "Supervisora", "Gerente administrativa"], w: 4 },
  { k: "vendedor", nome: "Vendedor", icone: "🤝", cat: "Comércio", edu: 0, sal: [1800, 7000], req: {}, niveis: ["Vendedor", "Consultor", "Gerente de vendas", "Diretor comercial"], w: 4, comissao: 0.4 },
  { k: "cozinheiro", nome: "Cozinheiro(a)", icone: "🍳", cat: "Serviços", edu: 0, sal: [1900, 5500], req: { health: 35 }, niveis: ["Auxiliar de cozinha", "Cozinheiro(a)", "Chef", "Chef executivo"], w: 3 },
  { k: "agricultor", nome: "Agricultor", icone: "🌾", cat: "Campo", edu: 0, sal: [1600, 5000], req: { health: 50 }, niveis: ["Boia-fria", "Produtor", "Capataz", "Fazendeiro(a)"], w: 3 },

  /* ---------------- Técnico ---------------- */
  { k: "tec-ti", nome: "Suporte de TI", icone: "🖥️", cat: "Tecnologia", edu: 2, sal: [2600, 6500], req: { smarts: 45 }, niveis: ["Analista de suporte", "Analista pleno", "Coordenador", "Gerente de infra"], w: 3 },
  { k: "tec-enfermagem", nome: "Técnico de enfermagem", icone: "🩹", cat: "Serviços", edu: 2, sal: [2500, 5200], req: { smarts: 40, health: 45 }, niveis: ["Técnico", "Técnico sênior", "Supervisor de equipe", "Coordenador assistencial"], w: 3 },
  { k: "tec-eletronica", nome: "Técnico eletrônico", icone: "🔌", cat: "Ofícios", edu: 2, sal: [2700, 6000], req: { smarts: 48 }, niveis: ["Técnico", "Técnico especialista", "Supervisor", "Gerente de manutenção"], w: 3 },
  { k: "tec-seg", nome: "Técnico de segurança do trabalho", icone: "🦺", cat: "Serviços", edu: 2, sal: [2600, 5800], req: { smarts: 40 }, niveis: ["Técnico", "Analista de SST", "Coordenador", "Gerente de SST"], w: 2 },
  { k: "desenhista", nome: "Desenhista projetista", icone: "📐", cat: "Ofícios", edu: 2, sal: [2800, 7000], req: { smarts: 50 }, niveis: ["Desenhista", "Projetista", "Coordenador de projeto", "Gerente de engenharia"], w: 2 },

  /* ---------------- Faculdade ---------------- */
  { k: "programador", nome: "Desenvolvedor(a)", icone: "💻", cat: "Tecnologia", edu: 3, curso: ["computacao", "tec-ti", "engenharia"], sal: [5500, 30000], req: { smarts: 60 }, niveis: ["Dev júnior", "Dev pleno", "Tech lead", "Engenheiro(a) de software staff", "CTO"], w: 4 },
  { k: "contador", nome: "Contador(a)", icone: "🧮", cat: "Negócios", edu: 3, curso: ["administracao", "economia"], sal: [4200, 16000], req: { smarts: 55 }, niveis: ["Auxiliar contábil", "Contador(a)", "Gerente contábil", "Diretor financeiro"], w: 3 },
  { k: "professor", nome: "Professor(a)", icone: "🍎", cat: "Educação", edu: 3, curso: ["pedagogia", "ciencias"], sal: [3600, 12000], req: { smarts: 52 }, niveis: ["Professor(a)", "Coordenador(a) pedagógico", "Diretor(a) de escola", "Secretário(a) de educação"], w: 4 },
  { k: "enfermeiro", nome: "Enfermeiro(a)", icone: "💉", cat: "Serviços", edu: 3, curso: ["enfermagem"], sal: [4500, 14000], req: { smarts: 52, health: 45 }, niveis: ["Enfermeiro(a)", "Enfermeiro(a) chefe", "Coordenador(a)", "Diretor(a) assistencial"], w: 3 },
  { k: "psicologo", nome: "Psicólogo(a)", icone: "🧠", cat: "Serviços", edu: 3, curso: ["psicologia"], sal: [4000, 18000], req: { smarts: 55 }, niveis: ["Psicólogo(a)", "Clínica particular", "Coordenador(a) de RH", "Dono(a) de clínica"], w: 3 },
  { k: "advogado", nome: "Advogado(a)", icone: "⚖️", cat: "Direito", edu: 3, curso: ["direito"], sal: [5000, 45000], req: { smarts: 65 }, niveis: ["Advogado júnior", "Advogado(a)", "Sócio(a) de banca", "Advogado(a) criminalista renomado(a)"], w: 3, extra: "oab" },
  { k: "engenheiro", nome: "Engenheiro(a)", icone: "⚙️", cat: "Engenharia", edu: 3, curso: ["engenharia", "arquitetura"], sal: [7000, 42000], req: { smarts: 68 }, niveis: ["Engenheiro(a) júnior", "Engenheiro(a)", "Gerente de obras", "Diretor(a) de engenharia", "VP de operações"], w: 3 },
  { k: "arquiteto", nome: "Arquiteto(a)", icone: "🏛️", cat: "Engenharia", edu: 3, curso: ["arquitetura", "design"], sal: [5500, 30000], req: { smarts: 60 }, niveis: ["Arquiteto(a) júnior", "Arquiteto(a)", "Escritório próprio", "Arquiteto(a) de renome"], w: 2 },
  { k: "medico", nome: "Médico(a)", icone: "🩺", cat: "Serviços", edu: 3, curso: ["medicina"], sal: [12000, 90000], req: { smarts: 78 }, niveis: ["Residente", "Médico(a) atendendo", "Chefe de setor", "Diretor(a) clínico(a)", "Referência nacional"], w: 2, extra: "crm" },
  { k: "dentista", nome: "Dentista", icone: "🦷", cat: "Serviços", edu: 3, sal: [6000, 28000], req: { smarts: 58 }, niveis: ["Dentista", "Clínico próprio", "Especialista em ortodontia", "Rede de clínicas"], w: 2 },
  { k: "veterinario", nome: "Veterinário(a)", icone: "🐾", cat: "Serviços", edu: 3, curso: ["veterinaria"], sal: [4500, 20000], req: { smarts: 55 }, niveis: ["Veterinário(a)", "Clínica própria", "Especialista", "Rede de hospitais veterinários"], w: 2 },
  { k: "economista", nome: "Economista", icone: "💹", cat: "Negócios", edu: 3, curso: ["economia", "administracao"], sal: [7000, 48000], req: { smarts: 68 }, niveis: ["Analista econômico", "Economista", "Head de mercado", "Diretor(a) de investimentos"], w: 2 },
  { k: "jornalista", nome: "Jornalista", icone: "📰", cat: "Mídia", edu: 3, curso: ["comunicacao"], sal: [3800, 22000], req: { smarts: 55 }, niveis: ["Repórter", "Editor(a)", "Editor-chefe", "Diretor(a) de redação"], w: 3 },
  { k: "publicidade", nome: "Publicitário(a)", icone: "📣", cat: "Mídia", edu: 3, curso: ["comunicacao", "design"], sal: [4200, 35000], req: { smarts: 52 }, niveis: ["Atendimento", "Diretor(a) de criação", "VP de marketing", "CEO de agência"], w: 3 },
  { k: "designer", nome: "Designer", icone: "🎨", cat: "Criativo", edu: 3, curso: ["design", "comunicacao"], sal: [4000, 24000], req: { smarts: 50, looks: 40 }, niveis: ["Designer júnior", "Designer", "Head de design", "Diretor criativo"], w: 3 },
  { k: "policial", nome: "Policial", icone: "🚓", cat: "Serviço público", edu: 3, sal: [5000, 16000], req: { health: 65, smarts: 45 }, niveis: ["Soldado", "Sargento", "Inspetor(a)", "Delegado(a)", "Comandante"], w: 3, risco: 0.05, extra: "concurso" },
  { k: "bombeiro", nome: "Bombeiro(a) militar", icone: "🚒", cat: "Serviço público", edu: 3, sal: [5200, 15000], req: { health: 75 }, niveis: ["Soldado bombeiro", "Sargento", "Capitão", "Coronel"], w: 2, risco: 0.07, extra: "concurso" },
  { k: "piloto", nome: "Piloto de avião", icone: "✈️", cat: "Transporte", edu: 3, sal: [14000, 95000], req: { health: 70, smarts: 62 }, niveis: ["Instrutor", "Copiloto", "Comandante", "Capitão de frota", "Chefe de operações"], w: 2, risco: 0.02, precisa: "anac" },
  { k: "cientista", nome: "Cientista", icone: "🔬", cat: "Educação", edu: 4, curso: ["ciencias", "computacao", "medicina"], sal: [7000, 35000], req: { smarts: 80 }, niveis: ["Pesquisador(a)", "Pesquisador sênior", "Coordenador de laboratório", "Diretor(a) de instituto"], w: 2 },
  { k: "funcionario", nome: "Servidor público", icone: "🏛️", cat: "Serviço público", edu: 3, sal: [4500, 22000], req: { smarts: 55 }, niveis: ["Analista", "Analista sênior", "Assessor especial", "Secretário(a) de estado"], w: 3, extra: "concurso" },
  { k: "gerente", nome: "Gerente corporativo", icone: "🗄️", cat: "Negócios", edu: 3, curso: ["administracao", "economia"], sal: [8000, 40000], req: { smarts: 60 }, niveis: ["Analista", "Gerente", "Superintendente", "Diretor(a)"], w: 3 },
  { k: "nutri", nome: "Nutricionista", icone: "🥗", cat: "Serviços", edu: 3, curso: ["nutricao"], sal: [3800, 14000], req: { smarts: 50 }, niveis: ["Nutricionista", "Consultório próprio", "Head de nutrição", "Referência nacional"], w: 2 },

  /* ---------------- Pós / topo ---------------- */
  { k: "cirurgiao", nome: "Cirurgião(ã) plástico(a)", icone: "💉", cat: "Serviços", edu: 4, sal: [35000, 250000], req: { smarts: 88 }, niveis: ["Cirurgião residente", "Cirurgião", "Cirurgião renomado", "Dono de clínica de elite"], w: 1 },
  { k: "juiz", nome: "Juiz(a)", icone: "👨‍⚖️", cat: "Direito", edu: 4, sal: [30000, 60000], req: { smarts: 82 }, niveis: ["Juiz substituto", "Juiz(a)", "Desembargador(a)", "Ministro(a) de tribunal"], w: 1, extra: "concurso" },
  { k: "prof-universitario", nome: "Professor(a) universitário(a)", icone: "🎓", cat: "Educação", edu: 4, sal: [9000, 32000], req: { smarts: 78 }, niveis: ["Professor assistente", "Professor titular", "Coordenador de curso", "Reitor(a)"], w: 2 },
  { k: "ceo", nome: "Executivo(a) de empresa", icone: "🏢", cat: "Negócios", edu: 4, sal: [40000, 400000], req: { smarts: 82 }, niveis: ["Gerente geral", "Diretor(a) executivo", "VP", "CEO"], w: 1 },
  { k: "astronauta", nome: "Astronauta", icone: "🚀", cat: "Serviço público", edu: 4, sal: [25000, 90000], req: { smarts: 90, health: 90 }, niveis: ["Recruta da agência", "Especialista de missão", "Comandante", "Veterano orbital"], w: 1, risco: 0.08, anoMin: 1960 },

  /* ---------------- Carreiras sem diploma (talento) ---------------- */
  { k: "atleta", nome: "Atleta profissional", icone: "⚽", cat: "Esporte", edu: 0, sal: [2500, 300000], req: { health: 80 }, niveis: ["Base do clube", "Profissional", "Titular", "Craque da seleção", "Lenda do esporte"], w: 2, talento: "health", risco: 0.03 },
  { k: "musico", nome: "Músico", icone: "🎸", cat: "Arte", edu: 0, sal: [1500, 200000], req: {}, niveis: ["Bandas de bar", "Artista independente", "Abertura de show", "Turnê nacional", "Estrela mundial"], w: 2, talento: "smarts" },
  { k: "ator", nome: "Ator / Atriz", icone: "🎬", cat: "Arte", edu: 0, sal: [2000, 250000], req: { looks: 60 }, niveis: ["Teatro amador", "Figurante", "Elenco de apoio", "Protagonista", "Astro de cinema"], w: 2, talento: "looks" },
  { k: "modelo", nome: "Modelo", icone: "📸", cat: "Arte", edu: 0, sal: [2500, 180000], req: { looks: 82 }, niveis: ["Ensaios locais", "Agência", "Campnha nacional", "Top model", "Ícone da moda"], w: 2, talento: "looks" },
  { k: "influencer", nome: "Criador de conteúdo", icone: "📱", cat: "Arte", edu: 0, sal: [800, 300000], req: {}, niveis: ["Anônimo na internet", "Nano criador", "Micro influenciador", "Criador famoso", "Império digital"], w: 3, talento: "looks", anoMin: 2005 },
  { k: "escritor", nome: "Escritor(a)", icone: "✍️", cat: "Arte", edu: 0, sal: [1200, 90000], req: { smarts: 60 }, niveis: ["Contos na internet", "Livro independente", "Autor publicado", "Best-seller", "Imortal da academia"], w: 2, talento: "smarts" },
  { k: "chef", nome: "Chef de cozinha", icone: "👨‍🍳", cat: "Serviços", edu: 0, sal: [3000, 60000], req: { health: 45 }, niveis: ["Cozinheiro", "Sous chef", "Chef", "Restaurante próprio", "Estrela gastronômica"], w: 2, talento: "smarts" },
  { k: "empreendedor", nome: "Empreendedor(a)", icone: "🚀", cat: "Negócios", edu: 0, sal: [0, 250000], req: {}, niveis: ["Bico informal", "MEI", "Pequeno negócio", "Startup", "Império"], w: 2, talento: "smarts", variavel: true },
  { k: "criminoso", nome: "Criminoso", icone: "🕶️", cat: "Crime", edu: 0, sal: [0, 120000], req: {}, niveis: ["Pequeno golpe", "Quadrilha", " Traficante médio", "Cabeça do esquema", "Chefão intocável"], w: 1, ilegal: true, risco: 0.12 },

  /* ---------------- Carreiras que só existiram em certas épocas ---------------- */
  { k: "telefonista", nome: "Telefonista", icone: "☎️", cat: "Serviços", edu: 0, sal: [400, 6000], req: {}, niveis: ["Central de bairro", "Operadora sênior", "Supervisora de central"], w: 2, talento: "smarts", anoMin: 1910, anoMax: 1995 },
  { k: "datilografa", nome: "Datilógrafa", icone: "⌨️", cat: "Serviços", edu: 0, sal: [350, 4500], req: {}, niveis: ["Escritório de bairro", "Secretária executiva", "Chefe de protocolo"], w: 2, talento: "smarts", anoMin: 1900, anoMax: 1995 },
  { k: "radioperador", nome: "Radioperador(a)", icone: "📻", cat: "Serviços", edu: 0, sal: [600, 9000], req: {}, niveis: ["Operador de rádio", "Locutor oficial", "Programador da emissora", "Chefe de operação"], w: 2, anoMin: 1925, anoMax: 1975 },
  { k: "dev-jogos", nome: "Desenvolvedor(a) de jogos", icone: "🎮", cat: "Tecnologia", edu: 2, sal: [2000, 120000], req: { smarts: 65 }, niveis: ["Modder", "Dev indie", "Estúdio médio", "Estúdio AAA", "Dono de estúdio"], w: 2, talento: "smarts", anoMin: 1975 },
  { k: "gestor-redes", nome: "Gestor(a) de redes sociais", icone: "📣", cat: "Negócios", edu: 1, sal: [1200, 60000], req: {}, niveis: ["Estagiário de agência", "Analista", "Coordenador", "Diretor de contas"], w: 3, anoMin: 2005 },
  { k: "streamer", nome: "Streamer", icone: "🎥", cat: "Arte", edu: 0, sal: [0, 200000], req: {}, niveis: ["Quarto com webcam", "Canal pequeno", "Parcerias", "Marca própria", "Lenda da internet"], w: 2, anoMin: 2015 }
];

DATA.catsCarreira = ["Serviços", "Ofícios", "Comércio", "Campo", "Tecnologia", "Negócios", "Educação", "Engenharia", "Direito", "Mídia", "Criativo", "Arte", "Serviço público", "Transporte", "Crime"];

DATA.patrominios = [
  { k: "moto", nome: "Moto popular", preco: 14000, depreciacao: 0.08, icone: "🛵", min: 16 },
  { k: "carro-pop", nome: "Carro popular usado", preco: 32000, depreciacao: 0.1, icone: "🚗", min: 18 },
  { k: "carro", nome: "Carro sedan", preco: 85000, depreciacao: 0.09, icone: "🚙", min: 22 },
  { k: "suv", nome: "SUV", preco: 190000, depreciacao: 0.08, icone: "🚐", min: 26 },
  { k: "esportivo", nome: "Carro esportivo", preco: 640000, depreciacao: 0.05, icone: "🏎️", min: 30 },
  { k: "luxo", nome: "Supercarro", preco: 3200000, depreciacao: 0.02, icone: "🏁", min: 35 },
  { k: "apto-1q", nome: "Apartamento 1 quarto", preco: 210000, appreciation: 0.035, icone: "🏢", min: 20, aluguel: 1300 },
  { k: "apto-2q", nome: "Apartamento 2 quartos", preco: 380000, appreciation: 0.035, icone: "🏬", min: 24, aluguel: 2200 },
  { k: "casa", nome: "Casa em condomínio", preco: 750000, appreciation: 0.04, icone: "🏡", min: 28, aluguel: 3800 },
  { k: "casa-campo", nome: "Casa de campo", preco: 1400000, appreciation: 0.045, icone: "🌳", min: 35, aluguel: 6000 },
  { k: "cobertura", nome: "Cobertura de luxo", preco: 4500000, appreciation: 0.05, icone: "🌇", min: 40, aluguel: 18000 },
  { k: "sitio", nome: "Sítio / chácara", preco: 900000, appreciation: 0.05, icone: "🐄", min: 32, aluguel: 3500 },
  { k: "ilota", nome: "Ilha privativa", preco: 22000000, appreciation: 0.07, icone: "🏝️", min: 45, aluguel: 120000 },
  { k: "iata", nome: "Iate", preco: 2800000, appreciation: 0.01, icone: "🛥️", min: 40 },
  { k: "jato", nome: "Jato particular", preco: 12000000, appreciation: 0.005, icone: "🛩️", min: 40 }
];

DATA.bolsas = [
  { k: "integracao", nome: "Bolsa de integração (estágio)", valor: 1200, tipo: "mes" },
  { k: "mérito", nome: "Bolsa por mérito", valor: 0.5, tipo: "desconto" },
  { k: "integral", nome: "Bolsa integral", valor: 1, tipo: "desconto" }
];
