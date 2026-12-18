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
