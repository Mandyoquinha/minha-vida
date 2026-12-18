/* ============================================================
   9. Painel de atividades
   ============================================================ */
const ATIVIDADES = [
  /* --- primeira infância --- */
  { k: "parque", i: "🛝", t: "Brincar no parque", s: "Escorrega, areia e joelho ralado", min: 2, max: 12, custo: 0, fx: () => { addStat("happy", ri(4, 9)); addStat("health", ri(1, 4)); log("🛝 Você passou a tarde no parquinho. Voltou suado e feliz.", "good"); } },
  { k: "ursa", i: "🧸", t: "Brincar em casa", s: "Blocos, massinha,imaginação", min: 1, max: 9, custo: 0, fx: () => { addStat("happy", ri(3, 7)); addStat("smarts", ri(1, 3)); log("🧸 Você construiu uma cidade inteira de blocos.", "good"); } },
  { k: "pets", i: "🐶", t: "Adotar um animal", s: "Companhia diária, custo anual", min: 5, max: 90, custo: 1800, fx: () => { const n = pick(["vira-lata caramelo", "gato cinza", "hamster", "papagaio", "pequena tartaruga"]); flag("pet", n); log(`🐾 Você adotou um(a) ${n} e batizou de <b>${pick(["Pipoca", "Thor", "Amendoim", "Frajola", "Bidu", "Nina"])}</b>.`, "love"); addStat("happy", 12); } },
  { k: "musica", i: "🎻", t: "Aula de música", s: "+Inteligência, +Felicidade", min: 6, max: 70, custo: 4200, fx: () => { const g = hasTrait("criativo") ? 2 : 1; addStat("smarts", ri(2, 5) * g); addStat("happy", ri(2, 6)); S.flags.music = (S.flags.music || 0) + 1; log(S.flags.music > 6 ? "🎹 Você já toca de ouvido. Pessoal pede música nas festas." : "🎻 Você arranha as primeiras notas.", "school"); } },
  { k: "time", i: "⚽", t: "Entrar para o time do bairro", s: "+Saúde, chance de destaque", min: 7, max: 40, custo: 300, fx: () => { addStat("health", ri(4, 9)); addStat("happy", ri(2, 8)); if (S.stats.health > 70 && chance(0.25)) { log("🥇 Um olheiro te viu no campeonato de várzea.", "fame"); flag("olheiro", true); S.fame = clamp(S.fame + 4, 0, 100); } else log("⚽ Você foi o capitão do time no campeonato de bairro.", "good"); } },
  { k: "karate", i: "🥋", t: "Treino de artes marciais", s: "Faixas: branca → preta", min: 8, max: 70, custo: 1200, fx: () => { S.faixa = (S.faixa || 0) + 1; const nomes = ["branca", "cinza", "azul", "roxa", "marrom", "preta"]; addStat("health", ri(4, 8)); addStat("smarts", 2); log(`🥋 Você conquistou a faixa <b>${nomes[Math.min(5, S.faixa - 1)]}</b>.`, "good"); flag("luta", true); } },
  { k: "desenho", i: "🎨", t: "Aula de desenho", s: "Exercita o olhar", min: 6, max: 80, custo: 2400, fx: () => { addStat("happy", ri(3, 7)); addStat("looks", 1); S.flags.art = (S.flags.art || 0) + 1; log("🎨 Seus desenhos ganharam a geladeira da casa inteira.", "good"); } },
  /* --- escola / adolescente --- */
  { k: "biblioteca", i: "📚", t: "Ir à biblioteca", s: "+Inteligência, ler um livro inteiro", min: 6, max: 95, custo: 0, fx: () => { const n = ri(1, 5); addStat("smarts", n + (hasTrait("timido") ? 2 : 0)); addStat("happy", 1); S.edu.notas = clamp(S.edu.notas + ri(0, 2), 0, 100); log(`📚 Você leu <b>${n} livro(s)</b> este ano.`, "school"); } },
  { k: "academia", i: "🏋️", t: "Matricular na academia", s: "+Saúde, +Aparência", min: 13, max: 85, custo: 3600, fx: () => { addStat("health", ri(5, 11)); addStat("looks", ri(2, 6)); S.flags.gymStreak = (S.flags.gymStreak || 0) + 1; log(S.flags.gymStreak > 3 ? "🏋️ Shape visível. As pessoas notam quando você entra." : "🏋️ Você terminou o primeiro mês de treino.", "good"); } },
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
  { k: "viagem", i: "✈️", t: "Viajar", s: "Grandes doses de felicidade", min: 16, max: 95, custo: 9000, fx: () => {
    const d = pick([{ n: "litoral nordestino", e: "🏖️" }, { n: "serra gaúcha", e: "⛰️" }, { n: "Buenos Aires", e: "🇦🇷" }, { n: "Lisboa", e: "🇵🇹" }, { n: "Patagônia", e: "🧊" }, { n: "Tokyo", e: "🗼" }, { n: "interior de Minas", e: "🏞️" }, { n: "Cusco", e: "🦙" }]);
    addStat("happy", hasTrait("sonhador") ? ri(14, 22) : ri(8, 16)); addStat("health", ri(0, 4)); S.viagens = (S.viagens || 0) + 1;
    log(`${d.e} Você passou duas semanas em <b>${d.n}</b>. Voltou outro.`);
    if (chance(0.18) && S.idade >= 18 && !S.rels.some(r => r.vivo && r.kind === "par")) { const p = pretendente(); S.rels.push(p); log(`❤️ No embarque de volta você trocou contato com <b>${esc(p.nome.split(" ")[0])}</b>.`, "love"); } } },
  { k: "estetica", i: "💉", t: "Procedimento estético", s: "+Aparência, risco de ficar estranho", min: 21, max: 80, custo: 14000, fx: () => {
    if (chance(0.16)) { addStat("looks", -ri(5, 18)); addStat("happy", -10); log("💉 O procedimento não deu certo. Você evita fotos por meses.", "bad"); }
    else { addStat("looks", ri(6, 16)); addStat("happy", ri(2, 8)); log("💉 Resultado natural e satisfatório. As pessoas elogiam sem saber por quê.", "good"); } } },
  { k: "cirurgia", i: "🔪", t: "Cirurgia plástica", s: "Caro, mudança grande", min: 25, max: 70, custo: 62000, fx: () => {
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
  { k: "curso", i: "🎓", t: "Curso profissionalizante livre", s: "Destrava ofícios", min: 17, max: 85, custo: 5200, fx: () => { addStat("smarts", ri(3, 8)); flag("cursolivre", true); log("🎓 Certificado novo na parede. Currículo atualizado.", "school"); } },
  { k: "caminhada2", i: "🏃", t: "Treinar para uma corrida de rua", s: "+Saúde forte", min: 16, max: 75, custo: 700, fx: () => { addStat("health", ri(6, 13)); addStat("looks", ri(1, 5)); addStat("happy", 4); S.flags.run = true; log(chance(0.4) ? "🏃 Você completou 10 km sem parar. Medalha na geladeira." : "🏃 Você melhorou muito o pace.", "good"); } },
  { k: "terapia", i: "🛋️", t: "Sessões de autoconhecimento", s: "+Felicidade consistente", min: 14, max: 100, custo: 6800, fx: () => { addStat("happy", ri(8, 16)); addStat("smarts", ri(0, 3)); flag("terapia", true); log("🛋️ Você aprendeu a colocar limites. Leu um tempo, mas ajudou.", "good"); } },
  { k: "negocio", i: "🚀", t: "Abrir um negócio próprio", s: "Pode explodir ou quebrar", min: 20, max: 65, custo: 45000, fx: () => {
    const sorte = chance(0.34 + S.stats.smarts / 320 + (S.flags.contatos ? 0.1 : 0) - (S.negocios || 0) * 0.05);
    S.negocios = (S.negocios || 0) + 1;
    if (sorte) { const v = ri(60000, 900000); S.bens.push({ nome: "Pequena empresa", value: v, icone: "🏪", appreciation: 0.06, manut: 2200, empresa: true }); log(`🚀 Seu negócio <b>decolou!</b> Avaliação de ${money(v)}.`, "money"); addStat("happy", 18); flag("empresario", true); }
    else { log("📉 Em 14 meses o caixa secou. Você perdeu o investimento e a esperança de ficar rico CLT.", "bad"); addStat("happy", -14); } } },
  { k: "investir", i: "📊", t: "Investir na bolsa", s: "Volátil, longo prazo", min: 18, max: 90, custo: 0, fx: () => { const v = Math.min(Math.max(S.money, 0), 500000); if (v < 1000) return UI.toast("Você não tem R$ 1.000 para aportar."); pay(v); S.acoes += v; log(`📊 Você colocou <b>${money(v)}</b> em ações. Total em papel: ${money(S.acoes)}.`, "money"); } },
  { k: "saque", i: "💵", t: "Resgatar investimentos", s: "Volta para a conta", min: 18, max: 100, custo: 0, fx: () => { if (!S.acoes) return UI.toast("Nada investido."); addMoney(S.acoes); log(`💵 Você resgatou <b>${money(S.acoes)}</b> da bolsa.`, "money"); S.acoes = 0; } },
  { k: "horta", i: "🌱", t: "Cultivar horta/jardim", s: "Pra quem tem imóvel", min: 25, max: 100, custo: 800, fx: () => { addStat("happy", ri(5, 11)); addStat("health", ri(1, 4)); log("🌱 Colheita de tomate-cereja, manjericão e paz.", "good"); } },
  { k: "carteira", i: "🚗", t: "Tirar a carteira de motorista", s: "Exigida por várias vagas", min: 18, max: 75, custo: 3200, fx: () => { flag("carteira", true); log("🚗 <b>Habilitação na mão.</b> Agora vagas de motorista e corretor abrem.", "good"); addStat("smarts", 1); } },
  { k: "anac", i: "✈️", t: "Curso de pilotagem", s: "Caríssimo, porta para piloto", min: 18, max: 55, custo: 260000, fx: () => { flag("lic_anac", true); addStat("smarts", 4); log("✈️ Você acumulou horas de voo e tirou a licença de piloto privado.", "good"); } },
  { k: "transplante", i: "🧬", t: "Ajuste genético de performance", s: "Futuro, ética e custo", min: 25, max: 60, custo: 180000, fx: () => { addStat("health", ri(8, 20)); addStat("smarts", ri(2, 8)); log("🧬 Um tratamento caro te deu mais energia e foco. Cobraram caro pela silhueta nova.", "good"); } }
];

PANELS.act = function () {
  const itens = [];
  const kids = ATIVIDADES.filter(a => S.idade >= (a.min || 0) && S.idade <= (a.max || 99) && !(a.exige && !flag(a.exige)));
  for (const a of kids) {
    const custo = Math.round(a.custo * S.custos);
    const usado = ago(a.k);
    itens.push({
      i: a.i, t: a.t, s: a.s,
      r: custo ? money(custo) : "grátis",
      rk: custo ? (S.money >= custo ? "" : "no") : "ok",
      disabled: usado || (custo && S.money < custo),
      on: () => {
        if (custo) { if (!pay(custo)) return UI.toast("Saldo insuficiente."); }
        spend(a.k); a.fx(); UI.refresh(); UI.renderAll(); persist();
      }
    });
  }
  if (!itens.length) itens.push({ hint: `Você tem ${S.idade} ano(s): as primeiras atividades aparecem no próximo ano de vida.` });
  return { titulo: "🎯 Atividades", sub: "Uma vez por ano, cada atividade", itens };
};

/* ---------------- CRIME ---------------- */
DATA.crimes = [
  { k: "furtar", t: "Furtar em uma loja", i: "🛒", ganho: [300, 2500], risco: 0.30, mindc: 42 },
  { k: "carteira", t: "Roubar carteira na rua", i: "👝", ganho: [200, 1800], risco: 0.34, mindc: 40 },
  { k: "invasao", t: "Invadir uma casa", i: "🏚️", ganho: [3000, 45000], risco: 0.42, mindc: 55 },
  { k: "carro", t: "Roubar um carro", i: "🚗", ganho: [12000, 120000], risco: 0.5, mindc: 62 },
  { k: "golpe", t: "Aplicar golpe financeiro", i: "💳", ganho: [20000, 350000], risco: 0.45, mindc: 74 },
  { k: "banco", t: "Assaltar um banco", i: "🏦", ganho: [80000, 1400000], risco: 0.66, mindc: 82 }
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
  itens.push({ sec: "Bicos ilegais" }, { hint: "Quanto mais grave o golpe, mais tempo de cadeia se der errado. Repetir o mesmo crime fica mais difícil." });
  for (const c of DATA.crimes) {
    const vezes = (S.crimesFeitos || {})[c.k] || 0;
    const chanceOk = clamp(0.9 - c.risco - vezes * 0.06 + (S.stats.smarts - c.mindc) / 180, 0.06, 0.92);
    itens.push({
      i: c.i, t: c.t, s: `Tentativas: ${vezes} · cada repetição fica mais difícil`,
      r: pct(chanceOk * 100), rk: chanceOk > 0.6 ? "ok" : chanceOk > 0.35 ? "" : "no",
      disabled: S.idade < 15,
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
          crimePego();
        }
        UI.closeSheet(); UI.renderAll(); persist();
      }
    });
  }
  if (flag("criminoso")) itens.push({ i: "🕴️", t: "Entrar para uma facção", s: "Você vira sócio, mas a organização cobra o dela", disabled: !!flag("faccao"), on: () => {
    flag("faccao", true); addMoney(80000); S.karma = clamp(S.karma - 15, 0, 100);
    log("🕴️ Você foi apresentado ao pessoal do bairro. Regra clara: nada é dito fora da sala.", "crime");
    UI.closeSheet(); } });
  return { titulo: "🕶️ Vida criminosa", sub: "Risco de prisão, ficha suja e carreira bloqueada", itens };
};
