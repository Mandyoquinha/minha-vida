/* ============================================================
   9b. Saúde mental, substâncias, identidade (conteúdo 18+)
   Temas pesados com responsabilidade. Sem doença física.
   Crise: sem detalhe de método — ajuda sempre na mesa (188/CVV).
   ============================================================ */

/* ---------------- depressão ---------------- */
EV({ id: "depressao-inicio", min: 13, max: 34, w: 5, once: true, icone: "🌧️", titulo: "Um peso sem nome",
  texto: "Nada te faz feliz há semanas. Acordar cansa, comer sem fome, rir sem graça. Você não sabe explicar — e ninguém perguntou.",
  opts: [
    { t: "Contar para alguém de confiança", i: "🗣️", fx: () => { const alv = pick(S.rels.filter(r => r.vivo && ["mae", "pai", "par", "amigo"].includes(r.kind))) || null; if (alv) { alv.rel = clamp(alv.rel + 8, 0, 100); log(`🌧️ Você contou a <b>${esc(alv.nome.split(" ")[0])}</b>. A pessoa ouviu sem julgar e te ofereceu o ombro dela. Não curou — mas aliviou.`, "love"); return { ...S_(10), flags: { depressao: true, abriuJogo: true } }; } log("🌧️ Você não achou com quem falar e guardou tudo para si. O peso ficou.", "bad"); return { ...S_(-8), flags: { depressao: true } }; } },
    { t: "Marcar com um psicólogo", i: "🛋️", s: "Terapia semanal, custa por sessão", fx: () => { pay(Math.round(300 * S.custos) * 8); log("🛋️ Você começou a terapia. A primeira sessão foi só você chorando sem entender por quê. A psicóloga disse: 'isso tem nome, e tem tratamento'.", "good"); return { ...S_(14, 4), flags: { depressao: true, emTerapia: true } }; } },
    { t: "Engolir o choro e seguir", i: "😶", fx: () => { log("🌧️ Você sorriu no trabalho, na escola, em casa. Por dentro, o peso só cresceu. Ninguém viu — inclusive você.", "bad"); return { ...S_(-12), flags: { depressao: true, escondeu: true } }; } }
  ] });

EV({ id: "depressao-tratar", min: 14, max: 70, w: 6, cond: (s) => s.flags.depressao && !s.flags.emTerapia, icone: "🛋️", titulo: "A psicóloga insistiu",
  texto: "A profissional te atendeu de graça no posto: 'Depressão não é frescura. Quer tentar?' Você estava em casa há três dias sem tirar o pijama.",
  opts: [
    { t: "Aceitar o tratamento", i: "✅", fx: () => { log("🛋️ O posto te encaminhou. Terapia gratuita + remédio recebido na hora. Começou difícil, mas você voltou a sentir gosto em alguma coisa.", "good"); return { ...S_(16, 6), flags: { depressao: false, emTerapia: true, tratouDepressao: true } }; } },
    { t: "Recusar: 'eu me viro sozinho'", i: "🙅", fx: () => { log("🙅 Você fechou a porta. Sozinho contra a própria cabeça é a batalha mais pesada que existe.", "bad"); return { ...S_(-10), flags: { recusouTratamento: true } }; } }
  ] });

EV({ id: "depressao-recaida", min: 15, max: 80, w: 4, cond: (s) => s.flags.tratouDepressao && s.stats.happy < 35, icone: "🌗", titulo: "O escuro voltou",
  texto: "Depois de meses claro, a névoa desce de novo. Você até pensou que era frescura sua — e aí vem a culpa por pensar isso.",
  opts: [
    { t: "Voltar ao psicólogo sem culpa", i: "🔁", fx: () => { pay(Math.round(300 * S.custos) * 4); log("🔁 Recaída faz parte do caminho. Ajustaste a dose, voltaste às sessões e a névoa levantou devagar.", "good"); return { ...S_(8), flags: { emTerapia: true } }; } },
    { t: "Deixar passar mais uma vez", i: "🕳️", fx: () => { log("🕳️ Você aguentou calado. Aguentou muito. Mas aguentar todo dia é um jeito de se afundar.", "bad"); return { ...S_(-14), flags: { depressao: true } }; } }
  ] });

/* ---------------- ansiedade ---------------- */
EV({ id: "ansiedade-social", min: 10, max: 30, w: 4, icone: "😰", titulo: "O coração acelera antes de falar",
  texto: "Apresentação na escola, reunião, festa: tudo vira palco. Você ensaia frases na cabeça e transpira antes de abrir a boca.",
  opts: [
    { t: "Encarar de propósito", i: "🎤", chance: 0.5 + 0.1, attr: "happy", dc: 50, drama: (ok) => ok ? "🎤 Você fez a apresentação tremendo — e terminou. Alguém aplaudiu. Você sobreviveu ao pior cenário." : "😰 Você travou no meio da frase e saiu da sala. Mas no dia seguinte voltou e falou baixinho, e falou.", fx: () => ({ ...S_(8, 2), flags: { encarouMedo: true } }), fail: () => ({ ...S_(-6), flags: { ansiedade: true } }) },
    { t: "Buscar ajuda (TCC funciona)", i: "🧠", fx: () => { pay(Math.round(280 * S.custos) * 6); log("🧠 A terapia cognitivo-comportamental te ensinou a desmontar o pensamento ansioso em pedacinhos. Levou meses, mas o palco virou só uma sala.", "good"); return { ...S_(12, 4), flags: { tratouAnsiedade: true } }; } },
    { t: "Sumir de tudo e de todos", i: "🫥", fx: () => { log("🫥 Você se isolou. A ansiedade te convenceu de que ficar em casa era segurança — e a solidão virou mais um peso.", "bad"); return { ...S_(-12), flags: { ansiedade: true, isolado: true } }; } }
  ] });

/* ---------------- psicose / episódios ---------------- */
EV({ id: "psicose-episodio", min: 16, max: 60, w: 2, cond: (s) => s.stats.happy < 20 || s.flags.depressao, icone: "🌀", titulo: "A realidade ficou estranha",
  texto: "Semanas de sono ruim transformaram o mundo em cenário de filme: sons de aviso, coincidências demais, a sensação de que alguém controla seus pensamentos.",
  opts: [
    { t: "Ir ao psiquiatra hoje", i: "🏥", fx: () => { pay(Math.round(400 * S.custos) * 3); log("🏥 O psiquiatra examinou, mandou exames e iniciou medicação. 'Isso tem nome e tratamento' — e tinha mesmo. Você voltou a pisar no chão.", "good"); return { ...S_(10, 6), flags: { tratouPsicose: true, depressao: false, psicose: false } }; } },
    { t: "Achar que é só falta de café", i: "☕", fx: () => { log("☕ Você tomou três cafés e ignorou os sinais. O episódio se prolongou, e você perdeu dias que não voltam.", "bad"); return { ...S_(-16), flags: { psicose: true } }; } }
  ] });

/* ---------------- álcool ---------------- */
EV({ id: "alcool-rotina", min: 21, max: 65, w: 4, cond: (s) => s.stats.happy < 40 || hasTrait("rebelde"), icone: "🍺", titulo: "A garrafa virou rotina",
  texto: "Primeiro era só no fim de semana. Depois foi o copo da noite para 'dormir'. Agora o dia só começa com ela — e ninguém comentou.",
  opts: [
    { t: "Cortar de vez", i: "🚱", chance: 0.4, attr: "health", dc: 55, drama: (ok) => ok ? "🚱 Você secou sozinho, com água com gás e teimosia. O corpo reclamou uma semana; a cabeça agradeceu o resto da vida." : "🍺 A abstinência te venceu na terceira noite. Você voltou — e agora sabe que não foi frescura.", fx: () => ({ ...S_(10, 8), flags: { seco: true } }), fail: () => ({ ...S_(-8), flags: { alcoolatra: true } }) },
    { t: "Procurar um AA (gratuito)", i: "🪑", fx: () => { log("🪑 A sala de reunião te acolheu: gente comum, copo de café e a frase 'eu também bebia por motivo diferente'. Você não é o único. Nunca foi.", "good"); return { ...S_(14, 6), flags: { emAA: true, alcoolatra: false, seco: true } }; } },
    { t: "Aceitar que é assim mesmo", i: "🫗", fx: () => { log("🫗 Você justificou: 'desestressa', 'ajuda a dormir'. O corpo começou a cobrar a conta — fígado inflamado, sono picotado, dinheiro escorrendo.", "bad"); return { ...S_(-14, -10), flags: { alcoolatra: true } }; } }
  ] });

EV({ id: "alcool-internacao", min: 25, max: 75, w: 5, cond: (s) => s.flags.alcoolatra, icone: "🏥", titulo: "O corpo mandou parar",
  texto: "Você acordou com tremor, suor e um medo sem explicação. O médico do pronto-socorro foi direto: 'abstinência grave. Isso não é frescura, é doença — e tem tratamento'.",
  opts: [
    { t: "Internação de 30 dias", i: "🛏️", fx: () => { pay(Math.round(6000 * S.custos)); log("🛏️ Trinta dias de desintoxicação e acompanhamento. Você saiu magro, trêmulo de alívio e sóbrio — e a família aprendeu a te amar de novo sem a garrafa no meio.", "good"); return { ...S_(18, 14), flags: { alcoolatra: false, seco: true, tratouAlcool: true } }; } },
    { t: "Voltar para casa e 'controlar'", i: "🏠", fx: () => { log("🏠 Você controlou por duas semanas. Depois o corpo decidiu por você: mais uma crise, mais um pronto-socorro, mais medo.", "bad"); return { ...S_(-10, -8), flags: { recaiAlcool: true } }; } }
  ] });

/* ---------------- drogas ---------------- */
EV({ id: "festa-drogas", min: 18, max: 38, w: 4, cond: (s) => s.stats.happy < 55 || hasTrait("atrevido"), icone: "🎉", titulo: "Algo na mesa do amigo",
  texto: "A festa está boa, a música alta e o amigo empurra um ecstasy e diz: 'só uma vez, ninguém vê'. A balada de quem quer sentir alguma coisa diferente.",
  opts: [
    { t: "Tomar, uma única vez", i: "💊", chance: 0.45, attr: "happy", dc: 50, drama: (ok) => ok ? "💊 A noite foi eufórica e você acordou com a sensação de que escapou de algo sem saber o que era. Por enquanto." : "😵‍💫 A 'uma vez' te custou dois dias de ânsia, mandíbula travada e um pensamento estranho: 'quero de novo'.", fx: () => ({ ...S_(12, -6), flags: { experimentouDroga: true } }), fail: () => ({ ...S_(-10, -8), flags: { experimentouDroga: true, curiosidadeDroga: true } }) },
    { t: "Recusar com jeitinho", i: "🙅", fx: () => { log("🙅 'Hoje eu dirijo.' A festa continuou sem você na mesma frequência — e você foi embora com a cabeça sua.", "good"); return { ...S_(4), karma: 2 }; } },
    { t: "Aceitar e experimentar outra coisa também", i: "🌀", chance: 0.3, attr: "happy", dc: 45, drama: (ok) => ok ? "🌀 Você passou a noite testando tudo e acordou sem memória de parte dela. A palavra 'dependência' passou pela sua cabeça e você mandou ela embora." : "🚑 Você passou mal na casa de um estranho e acordou no hospital, devolvendo o favor a quem te achou desmaiado.", fx: () => ({ ...S_(-6, -10), flags: { vicioDrogas: true } }), fail: () => ({ ...S_(-24, -20), money: -ri(2000, 15000), flags: { vicioDrogas: true, vexame: true } }) }
  ] });

EV({ id: "oferta-revenda", min: 18, max: 45, w: 3, cond: (s) => s.money < 30000 * S.custos || hasTrait("rebelde"), icone: "💼", titulo: "A proposta do conhecido",
  texto: "O conhecido apareceu no bar: 'trabalho rápido, sem esforço, paga bem. Você só guarda e entrega às vezes. Ninguém se machuca'. A frase ensaiada de sempre.",
  opts: [
    { t: "Aceitar e faturar", i: "🤑", chance: 0.4, attr: "happy", dc: 50, karmaHelps: true, drama: (ok) => ok ? "💼 Você entregou sem se identificar. O dinheiro entrou limpo... para o seu bolso, não para a sua consciência." : "🚨 A polícia monitorava o ponto. Você foi pego na terceira entrega — e a lei não faz diferença para quem já tem ficha.", fx: () => ({ money: ri(8000, 60000), karma: -25, flags: { vendeuDrogas: true } }), fail: () => ({ money: -ri(1000, 8000), karma: -20, flags: { presaLeve: true } }) },
    { t: "Recusar e denunciar anônimo", i: "📞", fx: () => { log("📞 Você recusou e fez denúncia anônima. A rua ficou sem o ponto — e sem você. Nem todo herói usa capa; alguns usam vergonha na cara.", "good"); return { ...S_(4), karma: 15 }; } },
    { t: "Recusar e sumir do bar", i: "🚪", fx: () => { log("🚪 Você pagou sua rodada e foi embora sem olhar para trás. O conhecido entendeu. A rua lembra.", "warn"); return { ...S_(2), karma: 5 }; } }
  ] });

/* ---------------- vícios: a porta de entrada ---------------- */
EV({ id: "primeiro-copo-social", min: 14, max: 19, w: 5, icone: "🍹", titulo: "O copo que todos esperam",
  texto: "Reunião na casa de um amigo: copo colorido com cheiro de álcool e a turma olhando para você. 'É só para experimentar', dizem todos — e ninguém explica o quanto pesa o 'só'.",
  opts: [
    { t: "Beber para não se destacar", i: "🥤", chance: 0.5, attr: "happy", dc: 50, drama: (ok) => ok ? "🥤 Você gostou, riu alto e o copo colorido entrou na rotina dos encontros sem pedir licença." : "🥤 Você passou mal na frente de todos e jurou nunca mais — mas o próximo convite já chegou.", fx: () => ({ ...S_(6, -4), flags: { bebeSocial: true } }), fail: () => ({ ...S_(-8), flags: { bebeSocial: true, vexame: true } }) },
    { t: "Pedir refrigerante e seguir a noite", i: "🧃", fx: () => { log("🧃 Você levantou seu copo de refrigerante com a turma e ninguém morreu por isso. Também dá para ser da festa sem álcool.", "good"); return { ...S_(4), karma: 1 }; } },
    { t: "Ir embora cedo", i: "🚪", fx: () => { log("🚪 Você foi embora antes da madrugada. Cada noite que você não vive é uma noite que não te cobra depois.", "warn"); return { ...S_(-2, 5) }; } }
  ] });

EV({ id: "oferta-droga-teen", min: 14, max: 17, w: 3, icone: "💊", titulo: "Algo embrulhado no guardanapo",
  cond: (s) => s.stats.happy < 50 || hasTrait("rebelde") || hasTrait("atrevido"),
  texto: "Num intervalo, um mais velho abre um guardanapo e oferece: 'Experimenta, tira o tédio da sala. Ninguém da sua idade resiste.' A curiosidade pesa mais que o medo — por um segundo.",
  opts: [
    { t: "Aceitar 'só uma vez'", i: "🫥", chance: 0.35, attr: "smarts", dc: 55, drama: (ok) => ok ? "🫥 Você sentiu pouco e guardou a lição: a curiosidade foi saciada sem virar rotina. Por enquanto." : "🫥 Você passou mal, acordou assustado e entendeu na carne por que 'só uma vez' é a frase mais cara que existe.", fx: () => ({ ...S_(-4), flags: { experimentouDroga: true } }), fail: () => ({ ...S_(-14, -10), flags: { experimentouDroga: true, curiosidadeDroga: true } }) },
    { t: "Recusar e sair de perto", i: "🙅", fx: () => { log("🙅 'Não é meu negócio.' Você saiu de perto sem drama — e o respeito da sala veio junto, do jeito silencioso.", "good"); return { ...S_(4), karma: 2, flags: { soubeRecusar: true } }; } },
    { t: "Contar para um adulto de confiança", i: "🧑‍🏫", fx: () => { log("🧑‍🏫 Você contou para a coordenação. A oferta acabou — e quem ofereceu perdeu o direito de te oferecer qualquer coisa de novo.", "good"); return { ...S_(6), karma: 3 }; } }
  ] });

EV({ id: "reabilitacao", min: 18, max: 60, w: 5, cond: (s) => s.flags.vicioDrogas || s.flags.alcoolatra, icone: "🔄", titulo: "A conta chegou",
  texto: "Trabalho, família, dinheiro, saúde: tudo pegou fogo ao mesmo tempo. O espelho pergunta 'até quando?', e você não tem resposta honesta.",
  opts: [
    { t: "Internação em clínica (90 dias)", i: "🏥", fx: () => { pay(Math.round(12000 * S.custos)); log("🏥 Noventa dias de rotina: detox, terapia coletiva, grupo de familiares. Saiu limpo há sete meses — e a recaída ainda bate à porta, mas você aprendeu a abrir a porta contrária.", "good"); return { ...S_(20, 16), flags: { vicioDrogas: false, alcoolatra: false, limpo: true } }; } },
    { t: "Tratamento ambulatorial", i: "🗓️", fx: () => { pay(Math.round(1500 * S.custos) * 6); log("🗓️ Você foi e voltou todas as semanas. Devagar, com CAPS e grupo, você aprendeu que dependência se trata como doença — não como fraqueza.", "good"); return { ...S_(12, 8), flags: { vicioDrogas: false, alcoolatra: false, limpo: true } }; } },
    { t: "'Eu controlo', mente a dependência", i: "🎭", fx: () => { log("🎭 Você jurou controlar. O corpo desmentiu em público: tremedeira numa reunião, dinheiro sumindo, amigos afastando-se. O fundo do poço não é dramático — ele é silencioso.", "bad"); return { ...S_(-20, -16), flags: { fundoDoPoco: true } }; } }
  ] });

/* ---------------- crise (tema sensível, sem detalhe de método) ---------------- */
EV({ id: "crise-suicida", min: 14, max: 90, w: 2, repeat: true, rep: 2, icone: "🆘",
  note: "Conteúdo sensível. Na vida real: CVV 188, 24h, gratuito.",
  cond: (s) => s.flags.depressao || s.flags.bipolar || s.stats.happy < 25 || s.flags.fundoDoPoco,
  texto: "Tem noites em que o cansaço vira algo maior que você: a cabeça diz que o mundo seria melhor sem você nele. Isso não é fraqueza, não é frescura e não é verdade — é sintoma. E sintoma tem tratamento.",
  opts: [
    { t: "Ligar no 188 (CVV)", i: "📞", fx: () => { log("📞 A voz do outro lado não te apressou. Ficaram no telefone até a sua respiração acalmar. 'Você não está sozinho nessa' — e por hoje, era verdade.", "good"); return { ...S_(16, 4), flags: { pediuAjuda: true, criseSuperada: true, depressao: true } }; } },
    { t: "Ir ao pronto-socorro agora", i: "🏥", fx: () => { pay(Math.round(200 * S.custos)); log("🏥 A avaliação foi rápida e sem julgamento. Te deram acolhimento, encaminhamento e remédio para as noites. Você saiu de lá vivo — e isso já é vitória.", "good"); return { ...S_(14, 6), flags: { pediuAjuda: true, criseSuperada: true } }; } },
    { t: "Ligar para quem te ama", i: "🤝", fx: () => { const alv = S.rels.find(r => r.vivo && ["mae", "pai", "par", "amigo"].includes(r.kind)); if (alv) { alv.rel = clamp(alv.rel + 12, 0, 100); log(`🤝 Você ligou e disse a verdade para <b>${esc(alv.nome.split(" ")[0])}</b>. A pessoa veio te buscar. Vocês choraram junto e assistiram uma bobagem até o sono chegar.`, "love"); return { ...S_(18), flags: { pediuAjuda: true, criseSuperada: true } }; } log("🤝 Você ligou para um número que atendia rápido e ficou ouvindo a voz até dormir.", "warn"); return { ...S_(8), flags: { pediuAjuda: true } }; } },
    { t: "Não procurar ajuda e aguentar sozinho", i: "🌑", chance: 0.75, attr: "happy", dc: 30,
      drama: (ok) => ok ? "🌑 A noite foi longa — e você acordou. O corpo doeu, a casa acordou junto, e nada mais foi como antes." : "🌑 Aquela noite foi a última que você tentou sozinho. A casa acordou tarde demais.",
      fx: () => {
        addStat("health", -ri(15, 25));
        flag("sequela", true);
        flag("tentouSozinho", true);
        const maisPerto = S.rels.filter(r => r.vivo && ["mae", "pai", "par", "irma", "irmao", "amigo"].includes(r.kind)).sort((a, b) => b.rel - a.rel)[0];
        const pn = maisPerto ? maisPerto.nome.split(" ")[0] : "alguém da casa";
        const reacoes = [
          () => { if (maisPerto) maisPerto.rel = clamp(maisPerto.rel + 14, 0, 100); addStat("happy", 8); return `🤍 ${esc(pn)} cuidou de você sem dizer 'eu avisei' — trouxera comida, remédio e silêncio bom. A casa virou posto de recuperação.`; },
          () => { if (maisPerto) maisPerto.rel = clamp(maisPerto.rel - 6, 0, 100); addStat("happy", -6); return `🚪 A casa ficou em silêncio por semanas. Ninguém comentou, ninguém tocou no assunto — e o silêncio pesava mais que qualquer bronca.`; },
          () => { addStat("happy", -10); return `😤 Uma frase dura cortou a sala: 'você faz isso com a gente?'. Doeu porque vinha de quem te ama — e amor com raiva ainda é amor, só que ferido.`; },
          () => { addStat("happy", -8); return `🕯️ A culpa virou móvel da casa: todos pisavam devagar, comiam juntos sem conversar e olhavam você como quem espera a próxima queda.`; },
          () => { const amigo = S.rels.find(r => r.vivo && r.kind === "amigo"); if (amigo) amigo.rel = clamp(amigo.rel + 10, 0, 100); addStat("happy", 10); return `🤝 ${amigo ? esc(amigo.nome.split(" ")[0]) + " passou a ser sombra" : "Um amigo de longa data"}: apareceu sem ser chamado, dividiu a cama de fora e te lembrou, dia após dia, que você não é uma tarefa — é gente.`; }
        ];
        const texto = pick(reacoes)();
        return { stats: { happy: -4 }, flags: { sequela: true, tentouSozinho: true }, text: `🌑 Você não aguentou sozinho — e acordou. Ficou a sequela, a conta do corpo e a casa reagindo do jeito de cada um. ${texto}`, k: "bad" };
      },
      fail: () => ({ death: true, causa: "crise", deathText: "🌑 Aquela noite foi a última. Se você está passando por isso na vida real, ligue 188 (CVV) — gratuito, 24h. Você importa." }) }
  ] });

/* ---------------- sexualidade ---------------- */
EV({ id: "sexualidade-descoberta", min: 12, max: 24, w: 4, once: true, cond: (s) => !s.flags.descobertaSex, icone: "💭", titulo: "O espelho e o coração",
  texto: "Você reparou: seu coração acelera com pessoas que 'não deveriam'. Não é crime, não é doença, não é fase — é você. E agora a pergunta grande: o que fazer com isso?",
  opts: [
    { t: "Aceitar com calma e no seu tempo", i: "🌈", fx: () => { const o = pick(["bi", "homem", "mulher"]); S.sexualidade = o; flag("descobertaSex", true); log("🌈 Você se deu permissão. No seu tempo, sem rótulo apressado: você sabe quem você ama — e isso não muda quem você é.", "love"); return S_(10); } },
    { t: "Guardar tudo só para si", i: "🤐", chance: 0.55, attr: "happy", dc: 50, drama: (ok) => ok ? "🤐 Você guardou. Anos depois, olhando para trás, entendeu que guardar também é uma forma de se proteger — e que a verdade continua verdadeira." : "🤐 O segredo pesou tanto que vazou num impulso. A casa inteira soube e você não soube o que fazer com o assusto.", fx: () => ({ ...S_(-8), flags: { segredoPesado: true } }), fail: () => { const o = pick(["bi", "homem", "mulher"]); S.sexualidade = o; return { ...S_(-14), flags: { vazouSegredo: true } }; } },
    { t: "Buscar um psicólogo que respeite", i: "🛋️", fx: () => { pay(Math.round(300 * S.custos) * 5); log("🛋️ O psicólogo foi claro: não há nada a 'curar' em quem você ama — há liberdade a organizar. Você saiu da sala mais leve do que em anos.", "good"); return { ...S_(14), flags: { descobertaSex: true, sexualidadeLivre: true } }; } }
  ] });

EV({ id: "coming-out", min: 14, max: 40, w: 4, once: true, cond: (s) => (s.sexualidade && s.sexualidade !== "hetero") && !s.flags.saiuArmario, icone: "🏳️‍🌈", titulo: "A hora da verdade",
  texto: "Chegou o dia de dizer em voz alta quem você ama. A mesa está posta, a família está reunida e o coração bate na garganta.",
  opts: [
    { t: "Contar para a família", i: "🗣️", chance: () => clamp(0.45 + S.rels.filter(r => r.vivo && ["mae", "pai"].includes(r.kind)).reduce((a, r) => a + r.rel, 0) / 400 + (hasTrait("carisma") ? 0.1 : 0) - (hasTrait("rebelde") ? 0.05 : 0), 0.15, 0.95), attr: "happy", dc: 55, drama: (ok) => ok ? "🏳️‍🌈 Você disse. Houve silêncio, suspiros — e um abraço que valia todos os silêncios. Sua família aprendeu; você continuou inteiro." : "🏳️‍🌈 Você disse. A reação foi dura: portas bateram, frases antigas voltaram. Você ficou de pé mesmo assim — e não precisa do aval deles para ser você.", fx: () => ({ ...S_(12), flags: { saiuArmario: true, familiaApoiou: true } }), fail: () => { S.rels.forEach(r => { if (["mae", "pai"].includes(r.kind)) r.rel = clamp(r.rel - 15, 0, 100); }); return { ...S_(-10), flags: { saiuArmario: true, familiaRejeitou: true } }; } },
    { t: "Contar só para um pessoa segura", i: "🤝", fx: () => { const alv = S.rels.find(r => r.vivo && ["irma", "irmao", "amigo"].includes(r.kind)) || null; if (alv) { alv.rel = clamp(alv.rel + 15, 0, 100); log(`🤝 Você contou primeiro para <b>${esc(alv.nome.split(" ")[0])}</b>, que ouviu com naturalidade: "desde quando você já sabe?". O peso saiu pela metade.`, "love"); return { ...S_(10), flags: { aliadoSecreto: true, saiuArmario: true } }; } log("🤝 Você não achou aliado e adioul. O segredo continua seu — e a verdade continua verdadeira.", "warn"); return { ...S_(-4), flags: { segredoPesado: true } }; } },
    { t: "Viver no seu tempo", i: "⏳", fx: () => { log("⏳ Você escolheu seu ritmo. Ninguém precisa saber tudo agora — e você não deve explicação a ninguém que não te respeita.", "warn"); return { ...S_(4), flags: { noSeuTempo: true } }; } }
  ] });

/* ---------------- identidade de gênero ---------------- */
EV({ id: "genero-identidade", min: 11, max: 30, w: 2, once: true, icone: "🪞", titulo: "A pessoa do espelho",
  texto: "Você se olha e algo não bate: o reflexo não combina com quem você sabe que é. Não é fase e não é frescura — é uma pergunta antiga que agora pede resposta.",
  opts: [
    { t: "Explorar com terapia de apoio", i: "🌈", fx: () => { pay(Math.round(300 * S.custos) * 6); flag("generoTrans", true); const novoNome = chance(0.5) ? pick(["Alex", "Bia", "Caio", "Dandara", "Elisa", "Rafael", "Val"]) : null; if (novoNome) { S.nome = novoNome + " " + (S.nome.split(" ")[1] || ""); } log("🌈 O psicólogo te acolheu sem pressa: nome novo nos testes, pronome novo no espelho, corpo e história sendo os seus. Você descobriu quem sempre foi — e isso não se inventa, se reconhece.", "love"); return { ...S_(18, 4), flags: { nomeEscolhido: novoNome || "" } }; } },
    { t: "Viver a dúvida em silêncio", i: "🌗", fx: () => { log("🌗 Você guardou a pergunta. Ela não foi embora — só sentou do seu lado, calada, esperando você estar pronto. E tudo bem não estar pronto hoje.", "warn"); return { ...S_(-6), flags: { duvidaGenero: true } }; } },
    { t: "Encarar de frente e decidir", i: "💪", chance: 0.5, attr: "happy", dc: 55, drama: (ok) => ok ? "💪 Você decidiu. Cortou o cabelo como queria, trocou a roupa, apresentou-se como é. O mundo se ajustou — ou te ensinou a não depender do olhar dele." : "😞 A tentativa assustou quem por perto, e você recuou para decidir em paz. A decisão não caducou: ela espera.", fx: () => { flag("generoTrans", true); return { ...S_(14), flags: { assumiuGenero: true } }; }, fail: () => ({ ...S_(-8), flags: { duvidaGenero: true } }) }
  ] });

/* ---------------- mania / bipolaridade ---------------- */
EV({ id: "bipolar-episodio", min: 15, max: 55, w: 2, cond: (s) => s.stats.happy > 75 || s.flags.depressao, icone: "⚡", titulo: "Os extremos",
  texto: "Primeiro veio o mês em que você achava que podia tudo: dormia pouco, falava alto, gastava sem ver. Depois veio o chão. Alguém te chamou de 'difícil' — e você sabia que não era isso.",
  opts: [
    { t: "Procurar psiquiatra", i: "🧠", fx: () => { pay(Math.round(450 * S.custos) * 4); log("🧠 O diagnóstico veio com nome e plano: estabilizador, sono regular, terapia. Você aprendeu a identificar os sinais e a pedir ajuda antes do desequilíbrio — e a vida ficou plana, do jeito bom.", "good"); return { ...S_(14, 6), flags: { tratouBipolar: true, depressao: false } }; } },
    { t: "Achar que 'alta energia' é dom", i: "🚀", fx: () => { log("🚀 Você abraçou a montanha-russa. Teve o melhor mês da vida e o pior mês do ano — e nenhum dos dois foi você inteiro.", "bad"); return { ...S_(-12, -6), flags: { bipolar: true } }; } }
  ] });