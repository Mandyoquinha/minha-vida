/* ============================================================
   9. Painel de atividades
   ============================================================ */
const ATIVIDADES = [
  /* --- primeiro ano: só olhares, sono e descobertas --- */
  { k: "bebe-observar", i: "👀", t: "Observar tudo", s: "Rostos, luz e som: o cérebro trabalha sem parar", min: 0, max: 1, custo: 0, fx: () => { addStat("smarts", ri(2, 6)); addStat("happy", ri(1, 4)); log("👀 Você passou o ano estudando rostos, sombras e o teto do quarto. Ninguém achou que aquilo era pesquisa — era.", "school"); } },
  { k: "bebe-dormir", i: "😴", t: "Dormir quando puder", s: "Crescer parado é crescer certo", min: 0, max: 1, custo: 0, fx: () => { addStat("health", ri(3, 8)); log("😴 Você dormiu nos braços... nos braços certos: os de quem te embalava. Cresceu forte e tranquilo.", "good"); } },
  { k: "bebe-pe", i: "🦶", t: "Descobrir o próprio pé", s: "O grande mistério do primeiro ano", min: 0, max: 1, custo: 0, fx: () => { addStat("happy", ri(3, 7)); addStat("smarts", ri(1, 3)); log("🦶 Você descobriu o pé, colocou na boca e testou todas as teorias possíveis. A família assistiu como em um documentário premiado.", "good"); } },
  /* --- primeira infância --- */
  { k: "parque", i: "🛝", t: "Brincar no parque", s: "Escorrega, areia e joelho ralado", min: 2, max: 12, custo: 0, fx: () => { addStat("happy", ri(4, 9)); addStat("health", ri(1, 4)); log("🛝 Você passou a tarde no parquinho. Voltou suado e feliz.", "good"); } },
  { k: "ursa", i: "🧸", t: "Brincar em casa", s: "Blocos, massinha, imaginação", min: 1, max: 9, custo: 0, fx: () => { addStat("happy", ri(3, 7)); addStat("smarts", ri(1, 3)); log("🧸 Você construiu uma cidade inteira de blocos.", "good"); } },
  { k: "pets", i: "🐶", t: "Adotar um animal", s: "Companhia diária, custo anual", min: 5, max: 90, custo: 1200, fx: () => {
    const especie = pick(["cachorro vira-lata caramelo", "gato cinza", "hamster", "papagaio", "tartaruga", "coelho"]);
    const nomePet = pick(["Pipoca", "Thor", "Amendoim", "Frajola", "Bidu", "Nina", "Lisa", "Rex", "Mimi", "Toby"]);
    const pet = mk("pet", "Pet 🐾", nomePet, ri(1, 4), 60 + ri(0, 30), "outro");
    pet.especie = especie;
    S.rels.push(pet);
    flag("temPet", true);
    addStat("happy", 12);
    log(`🐾 Você adotou um(a) <b>${especie}</b> e batizou de <b>${nomePet}</b>. Agora tem contato na aba Relações — com regras próprias: com pet não se conversa, se passeia, se treina e se cuida.`, "love");
  } },
  { k: "musica", i: "🎻", t: "Aula de música no bairro", s: "Professor do bairro, preço de vizinho; +Inteligência", min: 6, max: 70, custo: 850, fx: () => { const g = hasTrait("criativo") ? 2 : 1; addStat("smarts", ri(2, 5) * g); addStat("happy", ri(2, 6)); S.flags.music = (S.flags.music || 0) + 1; log(S.flags.music > 6 ? "🎹 Você já toca de ouvido. Pessoal pede música nas festas." : "🎻 Você arranha as primeiras notas.", "school"); } },
  { k: "conservatorio", i: "🎼", t: "Conservatório de música", s: "Alta qualidade: professores de verdade e recital no fim do ano", min: 6, max: 70, custo: 4600, fx: () => { const g = hasTrait("criativo") ? 2 : 1; addStat("smarts", ri(4, 8) * g); addStat("happy", ri(4, 9)); S.flags.music = (S.flags.music || 0) + 2; flag("conservatorio", true); log("🎼 O conservatório cobra caro e entrega: seu toque amadureceu e o recital de dezembro foi lotado.", "school"); } },
  { k: "natacao", i: "🏊", t: "Aula de natação", s: "Segurança na água e corpo leve", min: 4, max: 95, custo: 650, fx: () => { addStat("health", ri(4, 9)); addStat("happy", ri(2, 6)); flag("nada", true); log(pick(["🏊 Você passou a nadar sem afogar — a professora bat palmas na borda da piscina.", "🏊 Três meses de aula e a medo da água virou brincadeira.", "🏊 Você aprendeu a respirar certinho e ganha fôlego no resto."]), "good"); } },
  { k: "natacao2", i: "🏅", t: "Natação de alto rendimento", s: "Treino de verdade, prova e projeto — caro, mas transforma", min: 8, max: 60, custo: 2600, fx: () => { addStat("health", ri(8, 14)); addStat("looks", ri(1, 5)); addStat("happy", ri(3, 7)); flag("nadador", true); if (S.stats.health > 70 && chance(0.25)) { log("🏅 Um técnico te viu treinar e te ofereceu vaga no projeto do clube.", "fame"); flag("olheiro", true); S.fame = clamp(S.fame + 4, 0, 100); } else log("🏅 Horários de treino, prova no fim do ano e medalha na geladeira.", "good"); } },
  { k: "idiomas", i: "🗣️", t: "Curso de idiomas", s: "Inglês ou espanhol: abre portas o ano inteiro", min: 8, max: 95, custo: 1400, fx: () => { const l = pick(["inglês", "espanhol", "francês"]); addStat("smarts", ri(3, 7)); flag("idiomas", true); log(`🗣️ Você estudou <b>${l}</b> o ano todo. Agora entende mais do que fala — mas fala melhor do que entendia.`, "school"); } },
  { k: "time", i: "⚽", t: "Entrar para o time do bairro", s: "+Saúde, chance de destaque", min: 7, max: 40, custo: 300, fx: () => { addStat("health", ri(4, 9)); addStat("happy", ri(2, 8)); if (S.stats.health > 70 && chance(0.25)) { log("🥇 Um olheiro te viu no campeonato de várzea.", "fame"); flag("olheiro", true); S.fame = clamp(S.fame + 4, 0, 100); } else log("⚽ Você foi o capitão do time no campeonato de bairro.", "good"); } },
  { k: "karate", i: "🥋", t: "Treino de artes marciais", s: "Faixas: branca → preta", min: 8, max: 70, custo: 900, fx: () => { S.faixa = (S.faixa || 0) + 1; const nomes = ["branca", "cinza", "azul", "roxa", "marrom", "preta"]; addStat("health", ri(4, 8)); addStat("smarts", 2); log(`🥋 Você conquistou a faixa <b>${nomes[Math.min(5, S.faixa - 1)]}</b>.`, "good"); flag("luta", true); } },
  { k: "desenho", i: "🎨", t: "Aula de desenho", s: "Exercita o olhar", min: 6, max: 95, custo: 950, fx: () => { addStat("happy", ri(3, 7)); addStat("looks", 1); S.flags.art = (S.flags.art || 0) + 1; log("🎨 Seus desenhos ganharam a geladeira da casa inteira.", "good"); } },
  /* --- escola / adolescente --- */
  { k: "biblioteca", i: "📚", t: "Ir à biblioteca", s: "+Inteligência, ler um livro inteiro", min: 6, max: 95, custo: 0, fx: () => { const n = ri(1, 5); addStat("smarts", n + (hasTrait("timido") ? 2 : 0)); addStat("happy", 1); S.edu.notas = clamp(S.edu.notas + ri(0, 2), 0, 100); log(`📚 Você leu <b>${n} livro(s)</b> este ano.`, "school"); } },
  { k: "academia", i: "🏋️", t: "Matricular na academia", s: "+Saúde, +Aparência", min: 13, max: 85, custo: 1500, fx: () => { addStat("health", ri(5, 11)); addStat("looks", ri(2, 6)); S.flags.gymStreak = (S.flags.gymStreak || 0) + 1; log(S.flags.gymStreak > 3 ? "🏋️ Shape visível. As pessoas notam quando você entra." : "🏋️ Você terminou o primeiro mês de treino.", "good"); } },
  { k: "meditar", i: "🧘", t: "Meditar", s: "+Felicidade, clareza mental", min: 10, max: 100, custo: 0, fx: () => { addStat("happy", ri(3, 8)); addStat("smarts", ri(0, 2)); if (S.stats.happy < 40) addStat("happy", 4); log("🧘 Você criou o hábito de respirar dez minutos por dia.", "good"); } },
  { k: "visual", i: "💇", t: "Cuidar da aparência", s: "Corte, barba, skin care", min: 12, max: 100, custo: 220, fx: () => { addStat("looks", ri(3, 8)); addStat("happy", ri(1, 4)); log("💇 Você saiu do salão se sentindo outra pessoa.", "good"); } },
  { k: "festa", i: "🎉", t: "Ir a uma festa", s: "+Felicidade, risco de confusão", min: 14, max: 45, custo: 120, fx: () => {
    if (chance(0.22)) { log("🍺 A festa saiu do controle. Você acordou com dor de cabeça e um boletim de ocorrência.", "bad"); addStat("happy", -6); addStat("health", -5); S.karma = clamp(S.karma - 4, 0, 100); }
    else { addStat("happy", ri(6, 14)); if (chance(0.3)) { const a = novoAmigo(); S.rels.push(a); log(`🎉 Você conheceu <b>${esc(a.nome.split(" ")[0])}</b> na festa e ficaram amigos.`, "love"); } log("🎉 Você dançou até o sol raiar.", "good"); } } },
  { k: "cursoonline", i: "💻", t: "Curso online", s: "+Inteligência, currículo", min: 15, max: 90, custo: 900, fx: () => { addStat("smarts", ri(3, 7)); log("💻 Você terminou um curso online de madrugada. Contou.", "school"); } },
  { k: "rede", i: "📱", t: "Cultivar redes sociais", s: "Pode render fama", min: 13, max: 90, custo: 0, fx: () => {
    const viral = chance(0.14 + S.stats.looks / 900 + (hasTrait("carisma") ? 0.05 : 0));
    if (viral) { const g = ri(3, 14); S.fame = clamp(S.fame + g, 0, 100); log(`📈 Um vídeo seu viralizou! <b>+${g} pontos de fama.</b>`, "fame"); addStat("happy", 9); flag("viral", true); }
    else { addStat("happy", ri(-2, 4)); log("📱 Você postou todo dia. Crescimento tímido, mas constante.", ""); } } },
  { k: "caminhada", i: "🚶", t: "Caminhada diária", s: "Barato, constante", min: 8, max: 100, custo: 0, fx: () => { addStat("health", ri(2, 6)); addStat("happy", ri(1, 4)); log("🚶 Você fez 8 mil passos por dia o ano inteiro.", "good"); } },
  /* --- adulto --- */
  { k: "viagem", i: "✈️", t: "Viajar", s: "Grandes doses de felicidade", min: 16, max: 95, custo: 5200, fx: () => {
    const d = pick([{ n: "litoral nordestino", e: "🏖️" }, { n: "serra gaúcha", e: "⛰️" }, { n: "Buenos Aires", e: "🇦🇷" }, { n: "Lisboa", e: "🇵🇹" }, { n: "Patagônia", e: "🧊" }, { n: "Tokyo", e: "🗼" }, { n: "interior de Minas", e: "🏞️" }, { n: "Cusco", e: "🦙" }]);
    addStat("happy", hasTrait("sonhador") ? ri(14, 22) : ri(8, 16)); addStat("health", ri(0, 4)); S.viagens = (S.viagens || 0) + 1;
    log(`${d.e} Você passou duas semanas em <b>${d.n}</b>. Voltou outro.`);
    if (chance(0.18) && S.idade >= 18 && !S.rels.some(r => r.vivo && r.kind === "par")) { const p = pretendente(); S.rels.push(p); log(`❤️ No embarque de volta você trocou contato com <b>${esc(p.nome.split(" ")[0])}</b>.`, "love"); } } },
  { k: "estetica", i: "💉", t: "Procedimento estético", s: "+Aparência, risco de ficar estranho", min: 21, max: 80, custo: 9800, fx: () => {
    if (chance(0.16)) { addStat("looks", -ri(5, 18)); addStat("happy", -10); log("💉 O procedimento não deu certo. Você evita fotos por meses.", "bad"); }
    else { addStat("looks", ri(6, 16)); addStat("happy", ri(2, 8)); log("💉 Resultado natural e satisfatório. As pessoas elogiam sem saber por quê.", "good"); } } },
  { k: "cirurgia", i: "🔪", t: "Cirurgia plástica", s: "Caro, mudança grande", min: 25, max: 70, custo: 38000, fx: () => {
    if (chance(0.12)) { addStat("health", -ri(8, 22)); addStat("looks", ri(-8, 4)); addStat("happy", -14); log("🔪 Complicou a recuperação. Você se arrepende amargamente.", "bad"); }
    else { addStat("looks", ri(10, 26)); addStat("happy", ri(4, 12)); log("🔪 Você recuperou o nariz/o rosto e o tempo. Ficou irreconhecível (para melhor).", "good"); } } },
  { k: "casino", i: "🎰", t: "Cassino", s: "A casa sempre ganha", min: 21, max: 95, custo: 0, fx: () => {
    const aposta = Math.min(Math.max(500, Math.round(Math.max(S.money, 0) * 0.25)), 90000);
    const win = chance(0.42 + (S.stats.smarts - 60) / 500);
    const g = win ? Math.round(aposta * rf(0.4, 2.6)) : aposta;
    addMoney(win ? g - aposta : -aposta);
    if (win) { log(`🎰 Mesa quente! Você saiu com <b>+${money(g - aposta)}</b>.`, "money"); addStat("happy", 10); }
    else { log(`🎰 A roleta levou <b>${money(aposta)}</b>.`, "bad"); addStat("happy", -8); }
    S.jogoCount = (S.jogoCount || 0) + 1;
    if (S.jogoCount >= 4 && chance(0.3)) { flag("vicioJogo", true); log("🎰 Você percebeu que está indo para saldar dívidas, não por diversão.", "bad"); addStat("happy", -8); } } },
  { k: "loteria", i: "🎟️", t: "Jogar na loteria", s: "Praticamente impossível", min: 18, max: 100, custo: 40, fx: () => {
    const r = rnd();
    if (r < 0.004) { const p = ri(3, 60) * 1000000; addMoney(p); log(`🏆 <b>MEGA SENA!</b> Você acertou seis dezenas e ganhou <b>${money(p)}</b>.`, "money"); addStat("happy", 45); S.fame = clamp(S.fame + 40, 0, 100); flag("megasena", true); }
    else if (r < 0.09) { const p = ri(200, 8000); addMoney(p); log(`🎟️ Você recuperou um pouco: <b>${money(p)}</b> na quadra.`, "money"); }
    else { log("🎟️ Nenhuma dezena. Como sempre.", "warn"); addStat("happy", -1); } } },
  { k: "doar", i: "🤲", t: "Doar para quem precisa", s: "+Karma, +Felicidade", min: 16, max: 100, custo: 0, fx: () => {
    const v = Math.max(200, Math.round(Math.max(S.money, 0) * 0.04));
    if (!canAfford(v)) return UI.toast("Sem sobra para doar.");
    pay(v); addStat("happy", ri(4, 9)); S.karma = clamp(S.karma + 8, 0, 100);
    log(`🤲 Você doou <b>${money(v)}</b> para uma cozinha comunitária do bairro.`, "good"); } },
  { k: "curso", i: "🎓", t: "Curso profissionalizante livre", s: "Destrava ofícios", min: 17, max: 85, custo: 2800, fx: () => { addStat("smarts", ri(3, 8)); flag("cursolivre", true); log("🎓 Certificado novo na parede. Currículo atualizado.", "school"); } },
  { k: "caminhada2", i: "🏃", t: "Treinar para uma corrida de rua", s: "+Saúde forte", min: 16, max: 75, custo: 700, fx: () => { addStat("health", ri(6, 13)); addStat("looks", ri(1, 5)); addStat("happy", 4); S.flags.run = true; log(chance(0.4) ? "🏃 Você completou 10 km sem parar. Medalha na geladeira." : "🏃 Você melhorou muito o pace.", "good"); } },
  { k: "terapia", i: "🛋️", t: "Sessões de autoconhecimento", s: "+Felicidade consistente", min: 14, max: 100, custo: 3400, fx: () => { addStat("happy", ri(8, 16)); addStat("smarts", ri(0, 3)); flag("terapia", true); log("🛋️ Você aprendeu a colocar limites. Leu um tempo, mas ajudou.", "good"); } },
  { k: "negocio", i: "🚀", t: "Abrir um negócio próprio", s: "Pode explodir ou quebrar", min: 20, max: 65, custo: 45000, fx: () => {
    const sorte = chance(0.34 + S.stats.smarts / 320 + (S.flags.contatos ? 0.1 : 0) - (S.negocios || 0) * 0.05);
    S.negocios = (S.negocios || 0) + 1;
    if (sorte) { const v = ri(60000, 900000); S.bens.push({ nome: "Pequena empresa", value: v, icone: "🏪", appreciation: 0.06, manut: 2200, empresa: true }); log(`🚀 Seu negócio <b>decolou!</b> Avaliação de ${money(v)}.`, "money"); addStat("happy", 18); flag("empresario", true); }
    else { log("📉 Em 14 meses o caixa secou. Você perdeu o investimento e a esperança de ficar rico CLT.", "bad"); addStat("happy", -14); } } },
  { k: "investir", i: "📊", t: "Investir na bolsa", s: "Volátil, longo prazo", min: 18, max: 90, custo: 0, fx: () => { const v = Math.min(Math.max(S.money, 0), 500000); if (v < 1000) return UI.toast("Você não tem R$ 1.000 para aportar."); pay(v); S.acoes += v; log(`📊 Você colocou <b>${money(v)}</b> em ações. Total em papel: ${money(S.acoes)}.`, "money"); } },
  { k: "saque", i: "💵", t: "Resgatar investimentos", s: "Volta para a conta", min: 18, max: 100, custo: 0, fx: () => { if (!S.acoes) return UI.toast("Nada investido."); addMoney(S.acoes); log(`💵 Você resgatou <b>${money(S.acoes)}</b> da bolsa.`, "money"); S.acoes = 0; } },
  { k: "horta", i: "🌱", t: "Cultivar horta/jardim", s: "Pra quem tem imóvel", min: 25, max: 100, custo: 800, fx: () => { addStat("happy", ri(5, 11)); addStat("health", ri(1, 4)); log("🌱 Colheita de tomate-cereja, manjericão e paz.", "good"); } },
  { k: "carteira", i: "🚗", t: "Tirar a carteira de motorista", s: "Exigida por várias vagas", min: 18, max: 75, custo: 3200, fx: () => { flag("carteira", true); log("🚗 <b>Habilitação na mão.</b> Agora vagas de motorista e corretor abrem.", "good"); addStat("smarts", 1); } },
  { k: "anac", i: "✈️", t: "Curso de pilotagem", s: "Caríssimo, porta para piloto", min: 18, max: 55, custo: 190000, fx: () => { flag("lic_anac", true); addStat("smarts", 4); log("✈️ Você acumulou horas de voo e tirou a licença de piloto privado.", "good"); } },
  { k: "transplante", i: "🧬", t: "Ajuste genético de performance", s: "Futuro, ética e custo", min: 25, max: 60, custo: 120000, fx: () => { addStat("health", ri(8, 20)); addStat("smarts", ri(2, 8)); log("🧬 Um tratamento caro te deu mais energia e foco. Cobraram caro pela silhueta nova.", "good"); } },
  /* --- pedir aos pais --- */
  { k: "pedirPais", i: "🙏", t: "Pedir dinheiro aos pais", s: "A partir dos 6 anos: o valor depende da idade e da situação da família", min: 6, max: 17, custo: 0, fx: () => {
    const fam = DATA.familias.find(f => f.k === S.familia) || { riqueza: 0.4 };
    const pais = S.rels.filter(r => r.vivo && ["mae", "pai"].includes(r.kind));
    if (!pais.length) return UI.toast("Seus pais não estão na sua vida.");
    const quem = pick(pais);
    const relPais = Math.max(...pais.map(r => r.rel));
    const ok = chance(clamp(0.55 + relPais / 250 + Math.min(fam.riqueza, 6) * 0.03 + (hasTrait("gentil") ? 0.1 : 0) - (hasTrait("rebelde") ? 0.1 : 0), 0.25, 0.96));
    const faixa = S.idade < 10 ? [3, 12] : S.idade < 13 ? [8, 25] : S.idade < 16 ? [15, 50] : [30, 120];
    const coef = 0.4 + Math.min(fam.riqueza, 6) * 0.9;
    const v = Math.max(1, Math.round(ri(faixa[0], faixa[1]) * coef));
    if (ok) {
      addMoney(v); addStat("happy", ri(3, 8));
      log(`🙏 Você pediu <b>${money(v)}</b> para ${quem.rotulo.toLowerCase()}. ${quem.rotulo} respondeu: "<b>${pick(["Tá, mas estuda também.", "Só dessa vez, hein.", "Aqui está — guarda direitinho.", "Gasta com o que importa.", "Seu pai vai querer saber onde foi isso."])}</b>"`, "money");
    } else {
      addStat("happy", -4); quem.rel = clamp(quem.rel - 3, 0, 100);
      log(`🙏 ${esc(quem.nome.split(" ")[0])} negou: "<b>${pick(["Agora não dá, filho(a).", "Você já pediu esse mês.", "Dinheiro não cresce em árvore.", "Semana que vem a gente conversa."])}</b>"`, "bad");
    }
  } },
  /* --- pets: interação própria, diferente de gente --- */
  { k: "pet-passear", i: "🦮", t: "Passear com o pet", s: "Ar, ritmo e cumplicidade — sem conversa, com presença", min: 5, max: 100, custo: 0, exige: "temPet", rep: true, fx: (n) => {
    const pet = S.rels.find(r => r.kind === "pet");
    if (!pet) return;
    const d = Math.max(2, Math.round(ri(5, 10) / (1 + 0.5 * ((n || 1) - 1))));
    pet.rel = clamp(pet.rel + d, 0, 100);
    addStat("happy", ri(3, 7)); addStat("health", ri(1, 4));
    log(`🦮 Você pegou a guia e <b>${pet.nome.split(" ")[0]}</b> pegou o mundo: ${pick(["cirandas na praça", "parada oficial em todo cachorro", "corrida até o parque", "rolo na grama como se fosse a primeira vez"])}. ${pet.especie.includes("gato") ? "O gato acompanhou de longe, aprovou e foi deitar." : "Voltou em casa com a língua de fora e a bolsa cheia de pelos."}`, "love");
  } },
  { k: "pet-treinar", i: "🎾", t: "Treinar o pet", s: "Truques, ordem e paciência", min: 6, max: 100, custo: 0, exige: "temPet", rep: true, fx: (n) => {
    const pet = S.rels.find(r => r.kind === "pet");
    if (!pet) return;
    const d = Math.max(2, Math.round(ri(4, 8) / (1 + 0.5 * ((n || 1) - 1))));
    pet.rel = clamp(pet.rel + d, 0, 100);
    addStat("smarts", ri(1, 3)); addStat("happy", ri(2, 5));
    if (chance(0.5)) flag("petTruque" + (S.flags["petTruques"] || 0), true), S.flags["petTruques"] = (S.flags["petTruques"] || 0) + 1;
    log(`🎾 Treino do dia com <b>${pet.nome.split(" ")[0]}</b>: ${pick(["sentar de verdade", "dar a pata sem usar a mão", "ficar quieto quando a campainha toca", "pegar a bolinha no primeiro intento"])}. ${chance(0.5) ? "Novo truque na casa — e no celular de toda a família." : "Demorou, mas veio. Pet aprende no seu tempo."}`, "good");
  } },
  { k: "pet-vet", i: "🏥", t: "Levar o pet ao veterinário", s: "Check-up, vacina e um carinho à prova", min: 5, max: 100, custo: 900, exige: "temPet", fx: () => {
    const pet = S.rels.find(r => r.kind === "pet");
    if (!pet) return;
    pet.rel = clamp(pet.rel + ri(4, 9), 0, 100);
    addStat("happy", ri(2, 5));
    log(`🏥 Consulta do <b>${pet.nome.split(" ")[0]}</b>: ${pick(["vacina em dia", "peso ideal", "dente limpo", "um susto na balança e um agrado na saída"])}. O veterinário disse que ele(a) está saudável — e você, responsável.`, "good");
  } },
  /* --- sair por aí: conhecer gente (repetível, com retorno decrescente) --- */
  { k: "sair-gente", i: "🚶", t: "Sair para conhecer gente", s: "Praça, bar ou evento da cidade — alguém novo sempre aparece", min: 12, max: 100, custo: 0, rep: true, fx: (n) => {
    const mult = 1 / (1 + 0.6 * ((n || 1) - 1));
    addStat("happy", Math.max(1, Math.round(ri(2, 6) * mult)));
    const rolar = chance(0.75 * mult + 0.1);
    if (!rolar) { log(`🚶 Você saiu para ver a vida da ${S.cidade ? esc(S.cidade.nome) : "cidade"} passar. Ninguém novo desta vez — mas a rua cumpriu o que promete.`, "good"); return; }
    if (chance(0.12)) {
      const inim = novoAmigo();
      inim.kind = "inimigo"; inim.rotulo = "Inimigo";
      inim.rel = 65 + ri(0, 20);
      S.rels.push(inim);
      log(`😒 Em ${pick(["uma fila", "um bar", "um evento na cidade"])} você esbarrou nas ideias de <b>${esc(inim.nome.split(" ")[0])}</b>. Saiu discussão de ego — e a pessoa entrou na sua lista como inimiga.`, "bad");
      return;
    }
    if (chance(0.35)) {
      const p = novaPessoa("encontro");
      S.pessoas = S.pessoas || [];
      S.pessoas.push(p);
      log(`👋 Você conversou com <b>${esc(p.nome.split(" ")[0])}</b> (${p.prof}) em ${pick(["uma fila de café", "um evento na cidade", "o ponto de ônibus", "uma festa"])} — do tipo de gente que a vida cruza de novo. Essa pessoa vai lembrar de você.`, "good");
      return;
    }
    const f = novoAmigo();
    f.rel = 30 + ri(0, 35);
    S.rels.push(f);
    log(`🎉 Sair de casa funcionou: você puxou assunto com <b>${esc(f.nome.split(" ")[0])}</b> e pegou amizade. ${pick(["Trocaram números no escuro do bar.", "Combinaram de se ver no próximo evento.", "Descobriram que moram a três ruas de distância."])}`, "love");
  } },
  { k: "cafeteria", i: "☕", t: "Ir à cafeteria do bairro", s: "Trabalhar, ler ou ver gente — repetível", min: 14, max: 100, custo: 60, rep: true, fx: (n) => {
    const mult = 1 / (1 + 0.5 * ((n || 1) - 1));
    addStat("happy", Math.max(1, Math.round(ri(3, 6) * mult)));
    if (chance(0.4 * mult + 0.08) && S.idade >= 14) {
      const f = novoAmigo();
      f.rel = 25 + ri(0, 30);
      S.rels.push(f);
      log(`☕ Na cafeteria, <b>${esc(f.nome.split(" ")[0])}</b> sentou na mesa vizinha e os olhos se cruzaram pelo terceiro café do dia. Virou conversa — e depois contato.`, "love");
    } else {
      log(`☕ Você trabalhou/leu na cafeteria com um café e ${pick(["um pão de queijo", "um brownie", "uma conversa alheia de fundo"])}. O bairro tem dessas: bom e barato.`, "good");
    }
  } },
  { k: "voluntariado", i: "🤝", t: "Voluntariado", s: "Cozinha, ONG ou mutirão do bairro", min: 12, max: 100, custo: 0, rep: true, fx: (n) => {
    const mult = 1 / (1 + 0.5 * ((n || 1) - 1));
    S.karma = clamp(S.karma + Math.max(1, Math.round(ri(3, 7) * mult)), 0, 100);
    addStat("happy", Math.max(1, Math.round(ri(3, 8) * mult)));
    if (chance(0.45)) {
      const f = novoAmigo();
      f.rel = 35 + ri(0, 30);
      S.rels.push(f);
      log(`🤝 No voluntariado você conheceu <b>${esc(f.nome.split(" ")[0])}</b>, que trabalha com a mesma causa. Amizade que nasce servindo os outros costuma durar.`, "love");
    } else {
      log(`🤝 Você doou ${pick(["um sábado", "duas tardes", "uma semana inteira"])} a uma causa do bairro. Ninguém aplaude — mas algo dentro fica mais leve.`, "good");
    }
  } }
];

/* Menor de idade sem emprego: atividades pagas viram pedido aos pais */
function pedirAosPais(a, custo) {
  const fam = DATA.familias.find(f => f.k === S.familia) || { riqueza: 0.4 };
  const pais = S.rels.filter(r => r.vivo && ["mae", "pai"].includes(r.kind));
  if (!pais.length) return UI.toast("Seus pais não estão na sua vida.");
  const quem = pick(pais);
  const relPais = Math.max(...pais.map(r => r.rel));
  const caro = custo > 4000 * S.custos;
  const ok = chance(clamp(0.3 + Math.min(fam.riqueza, 6) * 0.09 + relPais / 240 + (hasTrait("gentil") ? 0.1 : 0) - (hasTrait("rebelde") ? 0.12 : 0) - (caro ? 0.18 : 0), 0.08, 0.94));
  if (ok) {
    spend(a.k); a.fx();
    quem.rel = clamp(quem.rel + 2, 0, 100);
    log(`💳 <b>${esc(quem.nome.split(" ")[0])}</b> (${quem.rotulo.toLowerCase()}) pagou <b>${money(custo)}</b> pelas aulas de "${esc(a.t)}": "<b>${pick(["Estudar é o que não falta nesta casa.", "Vou ver de perto o seu progresso.", "Aqui está — e sem reclamação.", "Faz valer, hein.", "É meu investimento em você."])}</b>"`, "money");
  } else {
    spend("negou" + a.k);
    addStat("happy", -3);
    log(`🚫 <b>${esc(quem.nome.split(" ")[0])}</b> disse que ${money(custo)} não cabe no orçamento deste ano: "<b>${pick(["Ano que vem a gente conversa.", "Agora não dá, filho(a).", "Primeiro termina o que já começou.", "Isso está caro demais para nós."])}</b>"`, "bad");
  }
  UI.closeSheet(); UI.renderAll(); persist();
}

PANELS.act = function () {
  const itens = [];
  const kids = ATIVIDADES.filter(a => S.idade >= (a.min || 0) && S.idade <= (a.max || 99) && !(a.exige && !flag(a.exige)));
  const menor = S.idade >= 6 && S.idade < 18 && !S.job;
  for (const a of kids) {
    const custo = Math.round(a.custo * S.custos);
    const nRep = a.rep ? (S.repAno[a.k] || 0) : 0;
    const usado = a.rep ? nRep >= 4 : ago(a.k);
    if (custo && menor && a.k !== "pedirPais" && !a.rep) {
      const negado = !!ago("negou" + a.k);
      itens.push({
        i: a.i, t: a.t, s: a.s + (negado ? " · seus pais disseram não este ano" : " · peça: são seus pais que pagam"),
        r: negado ? "negado" : "pedir", rk: negado ? "no" : "ok",
        disabled: usado || negado,
        on: () => pedirAosPais(a, custo)
      });
      continue;
    }
    itens.push({
      i: a.i, t: a.t,
      s: a.s + (a.rep ? (nRep ? ` · repetiu ${nRep}x este ano${nRep >= 3 ? " (rendeu menos a cada vez)" : ""}` : " · pode repetir até 4x/ano") : ""),
      r: custo ? money(custo) : "grátis",
      rk: custo ? (S.money >= custo ? "" : "no") : "ok",
      disabled: usado || (custo && S.money < custo),
      on: () => {
        if (custo) { if (!pay(custo)) return UI.toast("Saldo insuficiente."); }
        if (a.rep) S.repAno[a.k] = nRep + 1; else spend(a.k);
        if (a.rep) a.fx(nRep + 1); else a.fx();
        UI.refresh(); UI.renderAll(); persist();
      }
    });
  }
  if (!itens.length) itens.push({ hint: `Você tem ${S.idade} ano(s): as primeiras atividades aparecem no próximo ano de vida.` });
  return { titulo: "🎯 Atividades", sub: "Grande maioria 1x/ano — sociais podem repetir (até 4x)", itens };
};

/* ---------------- CRIME (por faixa de idade: o golpe cresce com você) ---------------- */
DATA.crimes = [
  { k: "doce", t: "Pegar doce do mercado e comer antes de pagar", i: "🍬", ganho: [3, 30], risco: 0.10, mindc: 20, min: 10, max: 13, tier: 1 },
  { k: "correspondencia", t: "Abrir correspondência dos vizinhos", i: "✉️", ganho: [0, 40], risco: 0.14, mindc: 25, min: 10, max: 13, tier: 1 },
  { k: "brinquedo", t: "Esconder um brinquedo na mochila e sair andando", i: "🧸", ganho: [20, 120], risco: 0.18, mindc: 30, min: 10, max: 13, tier: 1 },
  { k: "bicicleta", t: "Roubar uma bicicleta encostada", i: "🚲", ganho: [150, 900], risco: 0.25, mindc: 35, min: 12, max: 15, tier: 1 },
  { k: "furtar", t: "Furtar em uma loja", i: "🛒", ganho: [300, 2500], risco: 0.30, mindc: 42, min: 14, max: 17, tier: 2 },
  { k: "carteira", t: "Roubar carteira na rua", i: "👝", ganho: [200, 1800], risco: 0.34, mindc: 40, min: 14, tier: 2 },
  { k: "invasao", t: "Invadir uma casa", i: "🏚️", ganho: [3000, 45000], risco: 0.42, mindc: 55, min: 16, tier: 2 },
  { k: "carro", t: "Roubar um carro", i: "🚗", ganho: [12000, 120000], risco: 0.5, mindc: 62, min: 18, tier: 3 },
  { k: "golpe", t: "Aplicar golpe financeiro", i: "💳", ganho: [20000, 350000], risco: 0.45, mindc: 74, min: 18, tier: 3 },
  { k: "banco", t: "Assaltar um banco", i: "🏦", ganho: [80000, 1400000], risco: 0.66, mindc: 82, min: 18, tier: 3 }
];

PANELS.crime = function () {
  const itens = [{ sec: "Vida no crime" }];
  const ilegais = DATA.carreiras.filter(c => c.ilegal);
  for (const c of ilegais) {
    if (S.blacklist && S.blacklist.includes(c.k)) { itens.push({ i: c.icone, t: c.nome, s: "você queimou essa praça", r: "bloqueado", rk: "no", disabled: true }); continue; }
    itens.push({
      i: c.icone, t: c.nome, s: `Sem horário, sem contrato: ${money(c.sal[0])}–${money(c.sal[1])} por mês em dinheiro vivo`,
      r: "assumir", disabled: S.idade < 16 || (c.edu || 0) > S.edu.diploma,
      on: () => UI.confirm("Entrar de vez em " + c.nome + "?", "Renda alta e constante, risco real de prisão a cada ano. Se te pegarem, a ficha fica suja para sempre.", () => applyJob(c))
    });
  }
  itens.push({ sec: "Bicos ilegais" }, { hint: "A partir dos 10 anos dá para começar com as pequenas travessuras — e os golpes ficam mais pesados conforme você cresce. Repetir o mesmo crime fica mais difícil. Criança pega: os pais são chamados. Menor: medida socioeducativa. Adulto: cadeia de verdade." });
  const secoes = [
    { tier: 1, titulo: "🍬 Travessuras (10–13 anos)" },
    { tier: 2, titulo: "🛒 Golpes de adolescente (14–17)" },
    { tier: 3, titulo: "💼 Crime de adulto (18+)" }
  ];
  for (const s of secoes) {
    const grupo = DATA.crimes.filter(c => c.tier === s.tier);
    if (!grupo.length) continue;
    itens.push({ sec: s.titulo });
    for (const c of grupo) {
      const vezes = (S.crimesFeitos || {})[c.k] || 0;
      const fora = S.idade < c.min || (c.max != null && S.idade > c.max);
      const chanceOk = clamp(0.9 - c.risco - vezes * 0.06 + (S.stats.smarts - c.mindc) / 180 + (hasTrait("rebelde") ? 0.05 : 0), 0.06, 0.92);
      itens.push({
        i: c.i, t: c.t,
        s: fora
          ? (S.idade < c.min ? `disponível a partir dos ${c.min} anos` : `essa fase já passou (até os ${c.max})`)
          : `Tentativas: ${vezes} · cada repetição fica mais difícil`,
        r: fora ? "🔒" : pct(chanceOk * 100), rk: fora ? "no" : chanceOk > 0.6 ? "ok" : chanceOk > 0.35 ? "" : "no",
        disabled: fora,
        on: () => {
          S.crimesFeitos = S.crimesFeitos || {}; S.crimesFeitos[c.k] = vezes + 1;
          if (chance(chanceOk)) {
            const g = ri(c.ganho[0], c.ganho[1]);
            addMoney(g); addStat("happy", ri(2, 8)); S.karma = clamp(S.karma - 8, 0, 100);
            flag("criminoso", true);
            log(`${c.i} Deu certo. Você colocou <b>${money(g)}</b> sem trabalhar um dia.`, "crime");
            if (chance(0.2)) log("👀 Alguém te viu mais do que deveria.", "warn");
          } else {
            log(`${c.i} Algo deu errado. As sirenes chegaram rápido.`, "bad");
            crimePego(c.t);
          }
          UI.closeSheet(); UI.renderAll(); persist();
        }
      });
    }
  }
  if (S.mafia) {
    itens.push({ sec: "🕴️ Sua organização" });
    itens.push({ i: "🕴️", t: "Painel da família", s: `${DATA.mafia.niveis[S.mafia.nivel]} · ${S.mafia.feitos} feito(s) no caderno`, r: "abrir", on: () => UI.go("mafia") });
  } else if (S.idade >= 18 && (flag("criminoso") || S.registro)) {
    itens.push({ sec: "🕴️ A família" });
    itens.push({ i: "🕴️", t: "Aceitar o convite da organização", s: "Dinheiro, proteção e cargos — a rua cobra lealdade em troca", r: "só uma vez", rk: "no", disabled: !!flag("faccao"), on: () => UI.confirm("Entrar para a família?", "Daqui em diante os pedidos chegam sozinhos: obedecer, recusar ou denunciar — e toda escolha tem dono. Recusar duas vezes cobra a falta.", () => { flag("faccao", true); entrarMafia(); UI.closeSheet(); }) });
  }
  if (S.idade >= 18 && (flag("criminoso") || S.registro || S.mafia)) {
    itens.push({ sec: "🩸 Sangue e encomenda" });
    const inimigosVivos = (S.rels || []).filter(r => r.vivo && r.kind === "inimigo");
    if (inimigosVivos.length) {
      for (const a of inimigosVivos) itens.push({ i: "🔪", t: "Resolver com " + a.nome.split(" ")[0], s: "Ele te feriu fundo — a rua espera uma resposta", r: "perigo real", rk: "no", on: () => UI.confirm("Resolver as contas?", "Contratar, fazer pessoalmente ou deixar para lá. Só uma das portas não volta.", () => resolverContas(a)) });
    }
    itens.push({ i: "🩸", t: "Aceitar uma encomenda", s: "Paga adiantado, paga no fim — ninguém pergunta nada", r: "crime gravíssimo", rk: "no", on: () => UI.confirm("Aceitar a encomenda?", "Um nome na foto, um envelope na mesa. O dinheiro é alto e a lembrança, permanente.", () => aceitarEncomenda()) });
  }
  return { titulo: "🕶️ Vida criminosa", sub: "Risco de prisão, ficha suja e carreira bloqueada", itens };
};
