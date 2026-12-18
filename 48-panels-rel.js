/* ============================================================
   10. Painéis: relações, bens, mundo
   ============================================================ */
function relBar(r) {
  const cor = r.rel > 70 ? "linear-gradient(90deg,#12c97e,#2fe79a)" : r.rel > 40 ? "linear-gradient(90deg,#e0980a,#ffc42e)" : "linear-gradient(90deg,#e0294a,#ff6b7d)";
  return `<span style="display:inline-block;width:70px;height:6px;border-radius:99px;background:rgba(0,0,0,.4);vertical-align:middle;overflow:hidden;margin-right:6px"><span style="display:block;height:100%;width:${clamp(r.rel, 0, 100)}%;background:${cor}"></span></span>`;
}

PANELS.rel = function () {
  const itens = [];
  const grupo = (titulo, filtro) => {
    const arr = S.rels.filter(filtro);
    if (!arr.length) return;
    itens.push({ sec: titulo });
    for (const r of arr) {
      itens.push({
        i: r.vivo ? (r.kind === "par" ? "❤️" : r.kind === "filho" ? "🧒" : r.kind === "amigo" || r.kind === "ex" ? "🙂" : "👪") : "🕯️",
        t: esc(r.nome.split(" ")[0]) + (r.rotulo ? ` · ${r.rotulo}` : ""),
        s: relBar(r) + (r.vivo ? `${r.idade} anos` : `falecido(a) · ${r.idade} anos ao morrer`),
        r: Math.round(r.rel) + "%", rk: r.rel > 60 ? "ok" : r.rel > 30 ? "" : "no",
        on: () => UI.go("pessoa", r.key)
      });
    }
  };
  const par = S.rels.find(r => r.kind === "par" && r.vivo);
  if (par) itens.push({ sec: "❤️ Vida a dois" }, { i: par.meta.casado ? "💍" : "💑", t: esc(par.nome.split(" ")[0]) + (par.meta.casado ? " (cônjuge)" : " (namorando)"), s: relBar(par) + `${par.idade} anos · ${par.meta.casado ? "casados há " + (S.idade - (par.meta.casouAos || S.idade)) + " anos" : "juntos há " + (S.idade - (par.meta.juntosAos || S.idade)) + " anos"}`, r: Math.round(par.rel) + "%", rk: par.rel > 60 ? "ok" : "", on: () => UI.go("pessoa", par.key) });
  grupo("👪 Família", r => ["mae", "pai", "irma", "irmao", "avó", "avô", "filho", "neto", "tio"].includes(r.kind) && r !== par);
  grupo("🙂 Amigos", r => r.kind === "amigo" && r.vivo);
  grupo("🕯️ Passados", r => !r.vivo || r.kind === "ex");

  if (S.idade >= 15) {
    itens.push({ sec: "💘 Conhecer alguém" });
    if (par) itens.push({ hint: "Você já está comprometido. Trair resolve algo e quebra tudo." });
    itens.push({ i: "📱", t: "Aplicativo de namoro", s: `Sua aparência ${S.stats.looks} pesa na seleção`, r: "match", disabled: !!ago("app"), on: () => { spend("app"); appNamoro(); UI.refresh(); } });
    itens.push({ i: "🍸", t: "Paquerar em um bar", s: "Depende de coragem e aparência", r: "sorte", disabled: !!ago("bar"), on: () => { spend("bar"); barPaquera(); UI.refresh(); } });
    itens.push({ i: "🎭", t: "Ir a um evento social", s: "Network e romance no mesmo lugar", r: S.money > 900 ? money(900) : "sem saldo", disabled: !!ago("evento") || S.money < 900, on: () => { spend("evento"); pay(900); eventoSocial(); UI.refresh(); } });
  }
  if (S.rels.some(r => r.kind === "ex" && r.vivo)) itens.push({ i: "🔁", t: "Reatar com um ex", on: () => UI.go("ex") });
  if (!itens.length) itens.push({ hint: "Ninguém por aqui ainda." });
  return { titulo: "Relações", sub: `Karma: ${karmaLabel()} · ${S.rels.filter(r => r.vivo).length} pessoas vivas na sua vida`, itens };
};

function appNamoro() {
  const base = 0.2 + S.stats.looks / 160 + S.fame / 400 + (S.money > 300000 ? 0.1 : 0)
    - (hasTrait("timido") ? 0.08 : 0) + (hasTrait("carisma") ? 0.06 : 0);
  if (chance(clamp(base, 0.08, 0.9))) {
    const p = pretendente();
    p.rel = 40 + ri(0, 30); p.meta.juntosAos = S.idade; p.meta.app = true;
    S.rels.push(p);
    log(`💘 Você deu match com <b>${esc(p.nome.split(" ")[0])}</b>, ${p.idade} anos. Primeiro jantar marcado.`, "love");
    addStat("happy", 9);
  } else {
    log("📱 Nenhuma conversa passou de \"oi, tudo bem?\". Seu perfil está sem tração.", "warn");
    addStat("happy", -3);
  }
}
function barPaquera() {
  const audacioso = hasTrait("atrevido") || hasTrait("carisma");
  if (chance(clamp(0.26 + S.stats.looks / 220 + (audacioso ? 0.15 : hasTrait("timido") ? -0.12 : -0.05), 0.05, 0.85))) {
    const p = pretendente(); p.meta.juntosAos = S.idade; S.rels.push(p);
    log(`🍸 Você conversou com <b>${esc(p.nome.split(" ")[0])}</b> a noite toda e saiu acompanhado.`, "love"); addStat("happy", 11);
  } else if (chance(0.3)) {
    log("🥃 Você passou do ponto na cantada. Saiu mais cedo e mais triste.", "bad"); addStat("happy", -7);
  } else { log("🍸 Você foi e voltou sozinho. Pelo menos o chope estava bom.", "warn"); addStat("happy", 2); }
}
function eventoSocial() {
  const c = novoAmigo(); c.rel = 35 + ri(0, 25); S.rels.push(c);
  log(`🎭 Você conheceu <b>${esc(c.nome.split(" ")[0])}</b> num evento. Contatos trocados.`, "good");
  flag("contatos", true); addStat("happy", 5);
  if (chance(0.25)) { S.fame = clamp(S.fame + ri(2, 8), 0, 100); log("📸 Uma foto sua no evento correu os stories.", "fame"); }
}

/* ---------------- conversas detalhadas ----------------
   O jogo costura a conversa com a sua idade, trabalho, família,
   personalidade e situação — cada ligação rende um registro diferente. */
function conversaDetalhada(r, tempo) {
  const primeiro = esc(r.nome.split(" ")[0]);
  const quem = r.rotulo ? r.rotulo.toLowerCase() : "amigo(a)";
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const nivel = r.rel < 35 ? 0 : r.rel < 70 ? 1 : 2;
  const ehFamilia = ["mae", "pai", "avó", "avô", "irma", "irmao"].includes(r.kind);
  const ehPar = r.kind === "par";
  const ehFilho = r.kind === "filho";

  let inicio;
  if (tempo) {
    inicio = ehFamilia ? pick([`Você passou o dia com ${primeiro}.`, `Vocês saíram juntos: ${pick(["ao mercado", "pra praça", "pra comer pizza", "dar uma volta no bairro"])}.`, `${cap(quem)} te chamou para ajudar em casa e a coisa tomou o dia todo.`])
      : ehPar ? pick([`Vocês passaram o dia junto: ${pick(["série e pipoca", "caminhada no parque", "cozinhar juntos", "visita à família"])}.`, `Um dia inteiro só vocês dois, sem celular no meio.`])
        : ehFilho ? pick([`Você levou ${primeiro} para ${pick(["brincar na praça", "fazer um lanche especial", "ver um filme", "montar um quebra-cabeça"])}.`, `O dia foi todo dedicado a ${primeiro}, que escolheu tudo: do lanche ao desenho.`])
          : pick([`Vocês se encontraram e foram ${pick(["pra rua", "casa de alguém", "pra praça", "jogar conversa fora"])} o dia todo.`, `Um domingo inteiro com ${primeiro}, sem pressa nenhuma.`]);
  } else {
    inicio = ehFamilia ? pick([`Você ligou para ${primeiro}.`, `A conversa de sempre com ${primeiro} começou.`, `${cap(quem)} mandou mensagem do nada e a conversa pegou fogo.`])
      : ehPar ? pick([`Você ligou para ${primeiro} à noite.`, `A ligação com ${primeiro} pegou vocês dois no meio da rotina.`])
        : ehFilho ? pick([`Você ligou para ${primeiro}.`, `A chamada de vídeo com ${primeiro} durou menos do que você queria.`])
          : pick([`Você ligou para ${primeiro}.`, `Vocês se cruzaram por acaso e pararam para conversar.`]);
  }

  const topicos = [];
  if (ehFamilia && S.idade < 18) topicos.push(pick([`"${pick(["Na escola está acontecendo alguma coisa?", "Como anda a escola?", "Já fez a lição de hoje?"])}"`, `"${pick(["Não esqueça de respeitar os mais novos.", "Estude que o futuro é nosso.", "Na nossa época isso não existia.", "Aqui em casa a regra é uma só."])}"`]));
  if (ehFamilia && S.idade >= 18 && !S.job) topicos.push(`"${pick(["E o trabalho? Está procurando?", "Talvez seja hora de dar um jeito.", "Dinheiro em casa não cresce, filho(a)."])}"`);
  if (S.job) topicos.push(`"${pick(["E o trabalho? Está pesado?", "Seu chefe está satisfeito com você?", "Dá para guardar alguma coisa esse mês?"])}"`);
  if (ehPar) topicos.push(`"${pick(["Vamos marcar algo só nós dois essa semana?", "Você lembra de quando a gente se conheceu?", "O que a gente quer daqui a dez anos?"])}"`);
  if (ehFilho) topicos.push(`"${pick(["Como está a escola?", "Está dormindo direito?", "Quer que eu te busque mais cedo?"])}"`);
  if (ehFamilia && S.familia === "pobre") topicos.push(`"${pick(["Aqui está tudo apertado, mas dá conta.", "Não peça mais coisas esse mês, tá?", "O que faltar, a gente resolve."] )}"`);
  if (hasTrait("rebelde")) topicos.push(`"${pick(["Você sempre faz o contrário, não é?", "Eu só queria te ver bem.", "Um dia você entende o que a gente fez por você."])}"`);
  if (flag("desafioVencido")) topicos.push(`"${pick(["Contaram aqui que você venceu o desafio. Orgulho é pouco.", "Sua vida virou assunto na família inteira."])}"`);
  if (!topicos.length) topicos.push(pick([`"${pick(["Conte uma novidade sua.", "Aqui está tudo igual: trabalho, conta e sono.", "Vi uma coisa e lembrei de você na hora."])}"`, `"${pick(["E a saúde? Está se cuidando?", "Sumiu das notícias.", "Me conta qualquer coisa."])}"`]));

  let reacao;
  if (hasTrait("carisma") && chance(0.5)) reacao = pick([`Você contou uma história engraçada e ${ehFamilia ? quem : primeiro} riu tanto que precisou de um copo d'água.`, `Sua piada rendeu ${pick(["um minuto de silêncio", "brasa geral", "replay no grupo da família"])}.`]);
  else if (hasTrait("timido")) reacao = pick([`Você falou pouco e ${primeiro} conduziu a conversa com paciência até você se soltar.`, `${cap(quem)} fez as perguntas e você foi respondendo baixinho — mas respondeu.`]);
  else if (nivel === 2) reacao = pick([`${cap(quem)} ouviu com atenção de verdade — do tipo que a gente guarda.`, `A conversa rendeu risada alta e uma promessa de se ver em breve.`, `Vocês combinaram ${pick(["o próximo almoço", "a viagem curtinha", "a ligação de domingo"])} antes mesmo de se despedir.`]);
  else if (nivel === 1) reacao = pick([`Falaram de tudo e de nada. Bom demais.`, `${cap(primeiro)} riu da sua história e pediu a mesma de novo, com detalhes.`]);
  else reacao = pick([`${primeiro} encerrou logo: "Se der certo, me conta."`, `A conversa foi curta e seca, mas você ligou — e isso já conta.`]);

  return `💬 ${inicio} ${topicos.join(" ")} ${reacao}`;
}

PANELS.pessoa = function () {
  const r = S.rels.find(x => x.key === UI.ctx);
  if (!r) return { titulo: "—", itens: [{ hint: "Essa pessoa saiu da sua vida." }] };
  const itens = [{ html: `<div class="card"><div class="row"><div class="avatar" style="width:40px;height:40px;flex:0 0 40px;font-size:19px">${r.kind === "pet" ? ({ cachorro: "🐕", gato: "🐈", coelho: "🐰", passaro: "🦜", peixe: "🐠", hamster: "🐹" }[r.especie] || "🐾") : r.sexo === "mulher" ? "👩" : "👨"}</div><div style="flex:1"><b>${esc(r.nome)}</b><div style="font-size:11.5px;color:var(--ink-3)">${r.rotulo || ""} · ${r.vivo ? r.idade + " anos" : "falecido(a)"}</div></div></div>
    <div style="margin-top:10px"><div class="bar"><i style="width:${clamp(r.rel, 0, 100)}%;background:linear-gradient(90deg,#e02f7f,#ff64ae);box-shadow:0 0 12px rgba(255,100,174,.6)"></i></div><div style="font-size:11px;color:var(--ink-2);margin-top:5px">${Math.round(r.rel)}% de proximidade${r.prof ? " · " + r.prof : ""}</div></div></div>` }];
  if (!r.vivo) return { titulo: esc(r.nome.split(" ")[0]), sub: "Só memórias", itens };

  const A = (k, t, s, ic, on, r2) => itens.push({ i: ic, t, s, r: r2 || "1x/ano", disabled: !!ago(k + r.key), on: () => { spend(k + r.key); on(); UI.refresh(); UI.renderAll(); persist(); } });
  /* ações sociais repetíveis: até 4x/ano com efeito decrescente */
  const repN = k => S.repAno["rel_" + k + r.key] || 0;
  const AR = (k, t, s, ic, fn) => {
    const n = repN(k);
    itens.push({ i: ic, t, s, r: n >= 4 ? "limite do ano" : `${4 - n} restante(s)`, disabled: n >= 4, on: () => { S.repAno["rel_" + k + r.key] = n + 1; fn(n); UI.refresh(); UI.renderAll(); persist(); } });
  };
  const pnome = esc(r.nome.split(" ")[0]);
  const familia = ["mae", "pai", "avó", "avô", "irma", "irmao"].includes(r.kind);
  const a = S.idade;

  /* --------- PET: sem conversa, só cuidado e brincadeira --------- */
  if (r.kind === "pet") {
    itens.push({ sec: "🐾 Com o pet" });
    itens.push({ hint: `${esc(r.nome)} não entende palavras — entende tom, cheiro e rotina. Não dá para conversar, mas dá para construir um laço do jeito certo.` });
    A("pet-passear", "Passear", "Caminho, farejo e voltinha no parque", "🦮", () => {
      r.rel = clamp(r.rel + ri(5, 10), 0, 100); addStat("happy", ri(3, 6)); addStat("health", ri(1, 3));
      log(`🦮 Você paseou com ${esc(r.nome)}. ${pick(["Farejou todo poste do quarteirão", "Puxou a coleira para o lado que queria", "Voltou cobrindo o focinho de terra"])} — e dormiu a noite inteira como quem gastou a bateria.`, "good");
    });
    A("pet-brincar", "Brincar", "Bola, corda ou o brinquedo favorito", "🎾", () => {
      r.rel = clamp(r.rel + ri(6, 12), 0, 100); addStat("happy", ri(4, 8));
      log(`🎾 Você brincou de ${pick(["bola", "cabo de guerra", "esconde-esconde de rabo", "corredeira no corredor"])} com ${esc(r.nome)}. Sem palavras — e foi exatamente por isso que funcionou.`, "love");
    });
    A("pet-treinar", "Treinar um truque", "Petisco, paciência e repetição", "🎓", () => {
      const truques = (S.flags.petTruques || 0) + 1;
      if (chance(0.55 + r.rel / 250)) {
        S.flags.petTruques = truques;
        r.rel = clamp(r.rel + ri(3, 7), 0, 100); addStat("smarts", ri(1, 3));
        log(`🎓 ${esc(r.nome)} aprendeu ${pick(["a sentar no comando", "a dar a pata", "a pegar o brinquedo no chamado", "a girar duas vezes"])}! Petisco na hora e a casa inteira aplaudindo.`, "good");
      } else {
        addStat("happy", -2);
        log(`🎓 O treino de hoje virou ${esc(r.nome)} deitado(a) no meio da sala olhando para você com pena. Amanhã de novo — pets não desistem, e você também não devia.`, "warn");
      }
    });
    A("pet-alimentar", "Preparar a comida preferida", "Custa pouco e vale ouro", "🍖", () => {
      const v = Math.round(ri(20, 90) * S.custos);
      if (!pay(v)) return UI.toast("Sem saldo para a ração de hoje.");
      r.rel = clamp(r.rel + ri(4, 8), 0, 100);
      log(`🍖 ${esc(r.nome)} comeu em silêncio absoluto e depois te olhou como se você tivesse inventado o mundo. Melhor investimento de ${money(v)} do ano.`, "love");
    });
    A("pet-dormir", "Dormir junto", "Noite inteira de ronco e calor", "🛏️", () => {
      r.rel = clamp(r.rel + ri(3, 7), 0, 100); addStat("happy", ri(3, 6)); addStat("health", ri(0, 2));
      log(`🛏️ ${esc(r.nome)} dormiu de costas para você, quente e respirando forte. Acordar assim não tem preço.`, "love");
    });
    A("pet-vet", "Levar ao veterinário", "Consulta, vacina e check-up", "🏥", () => {
      const v = Math.round(900 * S.custos);
      if (!pay(v)) return UI.toast("Veterinário não sai de graça.");
      r.rel = clamp(r.rel + ri(2, 6), 0, 100);
      log(`🏥 Consulta de rotina: ${esc(r.nome)} está saudável, com vacinas em dia e uma cara de quem sabia que ia levar petisco depois.`, "good");
    });
    return { titulo: esc(r.nome.split(" ")[0]), sub: (r.especie ? r.especie + " · " : "") + "laço " + Math.round(r.rel) + "%", itens };
  }

  /* --------- INIMIGO: trégua, provocação ou corte --------- */
  if (r.kind === "inimigo") {
    itens.push({ sec: "😈 Com o inimigo" });
    itens.push({ hint: `${esc(r.nome)} não está com você na boa. Dá para reverter com humildade — ou afundar mais na rixa.` });
    A("ini-desculpas", "Pedir desculpas de verdade", "Pode desarmar — ou virar piada", "🙇", () => {
      if (chance(clamp(0.3 + S.karma / 200 + (hasTrait("gentil") ? 0.15 : 0), 0.08, 0.85))) {
        r.kind = "conhecido"; r.rotulo = "Conhecido(a)"; r.rel = clamp(r.rel + 15, 0, 100);
        addStat("happy", 3); S.karma = clamp(S.karma + 3, 0, 100);
        log(`🙇 Você pediu desculpas a ${pnome} sem desculpa esfarrapada. A pessoa ficou quieta, suspirou e aceitou. Inimizade desmontada.`, "good");
      } else {
        r.rel = clamp(r.rel - 5, 0, 100); addStat("happy", -ri(3, 6));
        log(`🙇 ${pnome} ouviu suas desculpas e riu: "isso não é desculpa, é roteiro". Você saiu de lá mais humilhado(a) do que entrou.`, "bad");
      }
    });
    A("ini-conversar", "Conversar baixo e sem público", "Tentar desarmar a bola dividida", "🗣️", () => {
      r.rel = clamp(r.rel + ri(3, 8), 0, 100);
      log(`🗣️ Vocês conversaram sem plateia sobre ${pick(["um trabalho", "uma piada antiga", "quem começou a rixa"])}. Nada resolvido — mas o ódio perdeu a força.`, "warn");
    });
    A("ini-provocar", "Provocar", "Catarse cara, rixa longa", "😤", () => {
      r.rel = clamp(r.rel - ri(8, 18), 0, 100); addStat("happy", ri(1, 5));
      log(`😤 Você provocou ${pnome}. A resposta veio rápido e doeu. Todo mundo aplaudiu — e alguém anotou seu nome na lista de quem quer resolver depois.`, "bad");
    });
    A("ini-ignorar", "Ignorar de vez", "Paz por ausência", "🙄", () => {
      addStat("happy", ri(1, 3));
      log(`🙄 Você decidiu que ${pnome} não merece seu tempo. A rixa morreu aos poucos — de fome.`, "good");
    });
    A("ini-cortar", "Cortar laço de vez", "Remove da sua vida", "✂️", () => UI.confirm("Cortar laço com " + pnome + "?", "Não tem volta.", () => {
      S.rels = S.rels.filter(x => x.key !== r.key);
      log(`✂️ Você cortou laço com ${pnome}. Fim — ou só até a próxima vez que a vida cruzar vocês.`, "warn");
      UI.closeSheet(); UI.renderAll();
    }));
    return { titulo: esc(r.nome.split(" ")[0]), sub: "Inimigo · laço " + Math.round(r.rel) + "%", itens };
  }

  /* --------- FILHO: ele pede, pergunta, briga e precisa de você --------- */
  if (r.kind === "filho" && r.vivo && S.idade >= 18) {
    const fi = r.idade;
    itens.push({ sec: "🧒 Com " + pnome });
    if (fi < 6) {
      itens.push({ hint: `${pnome} tem ${fi} ano(s): fala muito, entende pouco e precisa de você para tudo — inclusive para o nada.` });
      A("fil-brincar", "Brincar no chão", "Bloco, bolha e imaginação sem limite", "🧱", () => {
        r.rel = clamp(r.rel + ri(6, 12), 0, 100); addStat("happy", ri(3, 7));
        log(`🧱 Você brincou de ${pick(["faz-de-conta", "esconde-esconde", "dinossauro que come a casa"])} com ${pnome}. Ele(a) riu até a barriga doer — e mandou brincar de novo amanhã.`, "love");
      });
      A("fil-historia", "Ler uma história antes de dormir", "Voz baixa, cobertor até o queixo", "📖", () => {
        r.rel = clamp(r.rel + ri(5, 10), 0, 100); addStat("smarts", ri(1, 3));
        log(`📖 Você leu "${pick(["a tartaruga que queria ser pássaro", "o trem que perdeu a estação", "o monstro que tinha medo do escuro"])}" para ${pnome}. Ele(a) pediu "mais um" — e você leu mais três.`, "love");
      });
      A("fil-coloco", "Dar colo sem hora certa", "Cansaço vira abraço", "🤗", () => {
        r.rel = clamp(r.rel + ri(4, 9), 0, 100);
        log(`🤗 ${pnome} chorou sem motivo aparente e foi direto no seu colo. Depois de dez minutos, estava contando o dia inteiro em meia dúzia de palavras.`, "love");
      });
    } else if (fi < 12) {
      itens.push({ hint: `${pnome} tem ${fi} ano(s): descobre o mundo e quer você dentro dele — na escola, no parque e em todo pedido.` });
      A("fil-parque", "Levar ao parque", "Bicicleta, escorregador e suco", "🌳", () => {
        r.rel = clamp(r.rel + ri(6, 12), 0, 100); addStat("happy", ri(4, 8));
        log(`🌳 Vocês passaram a tarde no parque. ${pnome} não quis sair até o sol sumir — e jurou que voltaria "só mais uma vez" todo dia.`, "love");
      });
      A("fil-licao", "Fazer a lição junto", "Paciência é o material de ensino", "✏️", () => {
        if (chance(0.7)) { r.rel = clamp(r.rel + ri(4, 9), 0, 100); addStat("smarts", ri(2, 4)); addStat("happy", 2); log(`✏️ Você sentou com ${pnome} para a lição. Demorou, você teve que repetir duas vezes — mas ele(a) entendeu. "Você é o melhor professor", disse.`, "good"); }
        else { r.rel = clamp(r.rel - ri(2, 6), 0, 100); addStat("happy", -ri(3, 6)); log(`✏️ A lição virou briga: ${pnome} chorou, você levantou a voz. No fim todos estão cansados — e a matemática continua lá, esperando.`, "bad"); }
      });
      A("fil-mesada", "Dar mesada e ensinar a guardar", "Dinheiro pequeno, lição grande", "🪙", () => {
        const v = Math.round(ri(20, 100) * S.custos);
        if (!pay(v)) return UI.toast("Sem saldo para a mesada deste mês.");
        r.rel = clamp(r.rel + ri(3, 7), 0, 100);
        log(`🪙 Você deu ${money(v)} de mesada para ${pnome} e combinaram: gastar metade, guardar a outra. Ele(a) contou o dinheiro três vezes e não conseguiu dormir tranquilo de tanto querer comprar ${pick(["um figurinha", "um carrinho", "um chiclete gigante"])}.`, "good");
      });
      A("fil-cinema", "Levar ao cinema", "Pipoca divide — a fila não", "🎬", () => {
        const v = Math.round(ri(60, 200) * S.custos);
        if (!pay(v)) return UI.toast("O cinema custa " + money(v) + ".");
        r.rel = clamp(r.rel + ri(7, 13), 0, 100); addStat("happy", ri(4, 8));
        log(`🎬 Você levou ${pnome} ao cinema para ${pick(["um filme de robô", "uma animação de bichinho", "um herói de capa"])} por ${money(v)}. Ele(a) escolheu o trailer e jurou que o filme melhor era só o comercial.`, "love");
      });
    } else if (fi < 18) {
      itens.push({ hint: `${pnome} tem ${fi} ano(s): opinião própria, música alta e uma necessidade enorme de ser levado(a) a sério — mesmo quando não é.` });
      A("fil-conversa", "Conversar de igual", "Sem sermão, sem celular na mão", "💬", () => {
        r.rel = clamp(r.rel + ri(5, 11), 0, 100); addStat("happy", ri(2, 6));
        log(`💬 Você conversou com ${pnome} sobre ${pick(["a escola e as brigas", "música e o que ele(a) escuta", "amizade e quem traiu quem", "o futuro — ou o nada dele"])}. Ele(a) te ouviu de verdade — pela primeira vez em meses, talvez.`, "love");
      });
      A("fil-conselho", "Dar um conselho (sem exigir que sigam)", "A palavra fica, a escolha é dele(a)", "🧭", () => {
        r.rel = clamp(r.rel + ri(4, 9), 0, 100);
        log(`🧭 Você contou a ${pnome} ${pick(["uma história de quando você tinha a idade dele(a)", "o erro que você mais se arrepende", "como se tomar uma decisão difícil"])}. Ele(a) ficou quieto(a) — e depois disse "obrigado por não gritar".`, "good");
      });
      A("fil-rolê", "Levar para comer fora", "Você paga, ele(a) escolhe o lugar", "🍔", () => {
        const v = Math.round(ri(80, 400) * S.custos);
        if (!pay(v)) return UI.toast("O lanche custa " + money(v) + ".");
        r.rel = clamp(r.rel + ri(6, 12), 0, 100); addStat("happy", ri(3, 7));
        log(`🍔 Você levou ${pnome} para ${pick(["hambúrguer", "pizza", "açaí", "pastel da feira"])} (${money(v)}). Ele(a) filmou tudo, postou e disse que "foi legal, mas nem tanto" — na frente dos amigos. Em casa, agradeceu duas vezes.`, "love");
      });
      A("fil-liberdade", "Confiar: deixar ir à festa sem você", "Medo x confiança", "🎉", () => {
        if (chance(clamp(0.55 + r.rel / 250, 0.2, 0.9))) {
          r.rel = clamp(r.rel + ri(8, 14), 0, 100);
          log(`🎉 ${pnome} pediu para ir à festa sem você. Você deixou — com regras e retorno combinado. Voltou cedo, e te contou tudo. Confiança dada é confiança que volta.`, "good");
        } else {
          r.rel = clamp(r.rel - ri(4, 10), 0, 100); addStat("happy", -ri(3, 7));
          log(`🎉 Você deixou ${pnome} ir à festa... e passou a noite olhando o telefone. Deu tudo bem — mas a relação sentiu a sua cara de preocupado(a).`, "warn");
        }
      });
    } else {
      itens.push({ hint: `${pnome} tem ${fi} ano(s) e já é adulto(a): a relação agora é de gente com gente — com a vantagem de que filho(a) perdoa mais rápido do que qualquer um.` });
      A("fil-adulto", "Almoço de família", "Sem cobrança, sem pressa", "🍲", () => {
        r.rel = clamp(r.rel + ri(5, 10), 0, 100); addStat("happy", ri(2, 5));
        log(`🍲 Você almou com ${pnome}. A conversa foi de adulto para adulto — e no fim, ele(a) te pediu um conselho de verdade. Você deu.`, "love");
      });
      A("fil-ajuda", "Oferecer uma ajuda", "Empréstimo, mudança ou só presença", "🤝", () => {
        r.rel = clamp(r.rel + ri(4, 9), 0, 100);
        log(`🤝 ${pnome} estava com ${pick(["a mudança difícil", "o dinheiro curto", "a dúvida grande"])} e você ofereceu o ombro. Ele(a) aceitou — e guardou isso para sempre.`, "good");
      });
    }
    return { titulo: esc(pnome), sub: `${fi} ano(s) · laço ${Math.round(r.rel)}%`, itens };
  }

  if (a <= 1) {
    /* Bebê: sem palavras, sem telefone — só olhares, balbucios e colo */
    if (familia) {
      A("balbuciar", "Balbuciar", "Tentar conversar do jeito que dá", "👶", () => {
        if (chance(0.65)) {
          r.rel = clamp(r.rel + ri(4, 9), 0, 100); addStat("happy", 4);
          log(`👶 Você balbuciou "ba... ba... dá..." para <b>${pnome}</b>. A pessoa congelou, olhou em volta e fez cara de bobo de volta — até você rir sem dente nenhum.`, "love");
        } else {
          r.rel = clamp(r.rel + 2, 0, 100);
          log(`👶 Você balbuciou, mas ${pnome} estava distraída(o) e não ouviu. Você repetiu mais alto e mais esquisito — e dessa vez prendeu a atenção.`, "warn");
        }
      });
      A("sorriso", "Sorrir quando ela chega", "O melhor cumprimento do mundo", "😊", () => {
        r.rel = clamp(r.rel + ri(5, 10), 0, 100); addStat("happy", 5);
        log(`😊 ${pnome} entrou no quarto e você sorriu. A pessoa pegou você no colo e girou devagar — a casa inteira pediu para repetir o giro.`, "love");
      });
      A("dedo", "Segurar o dedo dela", "Aperto fraco, laço grande", "🤏", () => {
        r.rel = clamp(r.rel + ri(3, 8), 0, 100); addStat("health", ri(1, 4));
        log(`🤏 Você fechou a mãozinha no dedo de ${pnome}. Ficou quieto(a) um bom tempo só para não te mexer — e o coração dela, com certeza, acelerou também.`, "good");
      });
      A("choro", "Chorar até ser embalado(a)", "Atenção garantida, colo também", "😭", () => {
        if (chance(0.75)) {
          r.rel = clamp(r.rel + ri(2, 6), 0, 100);
          log(`😭 Você chorou alto e ${pnome} chegou correndo com o colo, o balancinho e a música repetida três vezes. O mundo voltou ao tamanho do seu braço.`, "warn");
        } else {
          log(`😭 Você chorou e ${pnome} demorou a chegar — estava ocupada(o) com as contas. O choro virou susto e a soneca veio tarde.`, "bad"); addStat("happy", -4);
        }
      });
    } else {
      itens.push({ hint: "👶 Você ainda não tem palavras nem memória de rosto. Com quem não cuida de você, só existe o olhar perdido no meio da sala — e o sono." });
    }
  } else if (a <= 5) {
    /* Primeira infância: palavras novas, brincadeira no chão, desenho e abraço */
    A("palavra", "Dizer a palavra do dia", "Falas novas saem da sua boca", "🗣️", () => {
      const w = pick(["água", "cachorro", "bola", "mãe", "fogo", "gato", "não", "mais"]);
      if (chance(0.7)) {
        r.rel = clamp(r.rel + ri(4, 9), 0, 100); addStat("smarts", ri(1, 4));
        log(`🗣️ Você olhou para <b>${pnome}</b> e disse com todas as forças: "<b>${w}</b>!". A pessoa repetiu a palavra dez vezes seguidas, só para te ouvir dizer de novo.`, "love");
      } else {
        log(`🗣️ Você tentou dizer "<b>${w}</b>", mas saiu "guça" — e riu tanto da própria palavra que ${pnome} teve que sentar.`, "warn"); addStat("happy", 3);
      }
    });
    A("brincar", "Brincar no chão ao lado", "Torre de blocos e imaginação", "🧱", () => {
      const d = ri(5, 12) + (hasTrait("gentil") ? 2 : 0); r.rel = clamp(r.rel + d, 0, 100); addStat("happy", ri(4, 8));
      log(`🧱 Vocês montaram uma torre de blocos do tamanho da casa e derrubaram no fim — do jeito certo, com um "tcha-bããã". ${pnome} disse que foi o melhor jogo do dia.`, "love");
    });
    A("abraco", "Abraço de urso", "Curto, apertado e sem hora", "🤗", () => {
      r.rel = clamp(r.rel + ri(5, 11), 0, 100); addStat("happy", 4);
      log(`🤗 Você abraçou as pernas de ${pnome} e segurou com força. A pessoa se abaixou para ficar do seu tamanho — e ficou ali, assim, até você soltar.`, "love");
    });
    A("desenho", "Fazer um desenho e entregar", "Presente de papel e crayola", "🖍️", () => {
      r.rel = clamp(r.rel + ri(4, 9), 0, 100); S.flags.art = (S.flags.art || 0) + 1;
      log(`🖍️ Você desenhou ${pick(["um sol quadrado com cara", "a família toda de palitos", "um dinossauro de aniversário"])} e entregou para ${pnome} com as duas mãos. O desenho foi direto para a geladeira — e depois para a carteira da escola.`, "good");
    });
    A("porque", 'Perguntar "por quê?" até cansar', "Curiosidade rende inteligência", "❓", () => {
      addStat("smarts", ri(2, 5));
      if (chance(0.55)) {
        r.rel = clamp(r.rel + ri(1, 5), 0, 100);
        log(`❓ Você perguntou "por quê?" ${ri(7, 20)} vezes seguidas. ${pnome} respondeu todas — e jurou depois que aprendeu mais com você do que você com ela.`, "good");
      } else {
        log(`❓ Você perguntou "por quê?" até ${pnome} rir de cansaço e te colocar no colo no meio da frase. A pergunta continua sendo a melhor do mundo.`, "warn"); addStat("happy", 3);
      }
    });
    if (familia)
      A("amo", 'Dizer "eu te amo" pela primeira vez', "Frase grande para boca pequena", "💛", () => {
        r.rel = clamp(r.rel + ri(6, 12), 0, 100); addStat("happy", 6);
        log(`💛 Você olhou nos olhos de ${pnome} e disse a frase inteira, sem errar nenhuma letra. A pessoa ficou quieta, depois chamou alguém só para repetir — e no fim, chorou um pouquinho.`, "love");
      });
  } else if (a <= 11) {
    /* Criança: conversa simples, brincadeira juntos, presente de mesada */
    A("talk", "Conversar", "Contar o dia e ouvir a resposta", "💬", () => {
      const d = ri(3, 8) + (hasTrait("gentil") ? 3 : 0); r.rel = clamp(r.rel + d, 0, 100);
      log(conversaDetalhada(r, false), "love"); addStat("happy", ri(2, 5));
    });
    A("time", "Passar tempo junto", "Jogar, correr, escolher o filme", "🫂", () => {
      const d = ri(7, 16) + (hasTrait("gentil") ? 3 : 0); r.rel = clamp(r.rel + d, 0, 100);
      log(conversaDetalhada(r, true), "love"); addStat("happy", ri(5, 9));
    });
    A("comp", "Elogiar", "Palavra boa a essa idade vale ouro", "💬", () => {
      r.rel = clamp(r.rel + ri(4, 10), 0, 100);
      log(`💬 Você disse a ${pnome} que ${pick(["ela desenha melhor que todo mundo", "o riso dela é contagioso", "ela é a melhor do bairro"])} . A pessoa te tratou como se você tivesse uns dez anos a mais de maturidade.`, "good");
    });
    A("presente", "Dar um presente simples", "Mesada e uma escolha caprichada", "🎁", () => {
      const v = Math.round(ri(5, 60) * S.custos);
      if (!pay(v)) return UI.toast("Sem mesada suficiente.");
      r.rel = clamp(r.rel + ri(5, 12), 0, 100);
      log(`🎁 Você gastou a mesada (${money(v)}) em ${pick(["um chocolate e um cartão feito em casa", "um gibi raro", "um presente de pano"])} para ${pnome}. A embalagem valeu mais que o conteúdo — ela guardou as duas coisas.`, "love"); addStat("happy", 4);
    });
    if (a >= 10)
      A("briga", "Brigar", "Discutir gasta energia — e magoa", "🤬", () => {
        r.rel = clamp(r.rel - ri(8, 20), 0, 100); addStat("happy", ri(-6, 3));
        log(`🤬 Vocês brigaram feio: ${pick(["grito por causa de um brinquedo", "porta batida com força", "segredo usado como arma"])}. Palavras que não voltam — mesmo com dez anos.`, "bad");
      });
  } else {
    /* 12 em diante: o jogo completo — sociais repetíveis (até 4x/ano, efeito cai) */
    AR("talk", "Conversar", "+Proximidade · repete até 4x/ano", "☎️", n => {
      const d = Math.max(1, Math.round((ri(3, 8) + (hasTrait("gentil") ? 3 : 0) + (S.idade < 18 ? 1 : 0)) / (1 + 0.5 * n)));
      r.rel = clamp(r.rel + d, 0, 100);
      log(conversaDetalhada(r, false), "love"); addStat("happy", Math.max(1, Math.round(ri(2, 5) / (1 + 0.4 * n))));
    });
    AR("time", "Passar tempo junto", "Melhor forma de manter alguém · repete até 4x/ano", "🫂", n => {
      const d = Math.max(2, Math.round((ri(7, 16) + (hasTrait("gentil") ? 3 : 0)) / (1 + 0.5 * n)));
      r.rel = clamp(r.rel + d, 0, 100);
      log(conversaDetalhada(r, true), "love"); addStat("happy", Math.max(1, Math.round(ri(5, 9) / (1 + 0.4 * n))));
    });
    AR("comp", "Elogiar de coração", "Funciona demais · repete até 4x/ano", "💬", n => {
      const d = Math.max(1, Math.round(ri(4, 12) / (1 + 0.4 * n)));
      r.rel = clamp(r.rel + d, 0, 100); log(`💬 Você disse exatamente o que <b>${pnome}</b> precisava ouvir.`, "good");
    });
    A("presente", "Dar um presente", "Custa dinheiro, sobe proximidade", "🎁", () => {
      const v = Math.round(clamp(S.money * 0.03, 250, 12000));
      if (!pay(v)) return UI.toast("Sem saldo.");
      r.rel = clamp(r.rel + ri(8, 18), 0, 100);
      log(`🎁 Você deu um presente de <b>${money(v)}</b> para ${pnome}.`, "love"); addStat("happy", 4);
    });
    if (familia && S.money < 200000)
      A("pedir", "Pedir dinheiro emprestado", "Pode azedar a relação", "🙏", () => {
        const ok = chance(r.rel / 130 + (S.ger - 0.5) * 0.4);
        if (ok) { const v = ri(2000, 60000) * (DATA.familias.find(f => f.k === S.familia).riqueza); addMoney(v); r.rel = clamp(r.rel - 8, 0, 100); log(`🙏 <b>${pnome}</b> te emprestou ${money(v)} e pediu para não esquecer.`, "money"); }
        else { r.rel = clamp(r.rel - 12, 0, 100); addStat("happy", -6); log(`🙏 ${pnome} negou. "Você não mudou em nada."`, "bad"); }
      });
    A("briga", "Brigar", "Catarse cara", "🤬", () => {
      r.rel = clamp(r.rel - ri(10, 26), 0, 100); addStat("happy", ri(-8, 3));
      log(`🤬 Vocês brigaram feio. Palavras que não voltam.`, "bad");
    });
    if (S.idade >= 18 && r.kind === "amigo")
      A("confianca", "Contar um segredo", "Aproxima ou vira fofoca", "🤫", () => {
        if (chance(0.7)) { r.rel = clamp(r.rel + ri(10, 20), 0, 100); log("🤫 Você abriu o jogo. A amizade deu um salto.", "love"); }
        else { r.rel = clamp(r.rel - 18, 0, 100); log(`🤫 ${pnome} comentou com mais duas pessoas.`, "bad"); addStat("happy", -8); }
      });
  }

  const par = S.rels.find(x => x.kind === "par" && x.vivo);
  if (r.kind === "par") {
    itens.push({ sec: "💘 Vocês dois" });
    if (S.idade >= 18) itens.push({ i: "🔥", t: "Intimidade", s: "A noite é de vocês — proteção faz parte da escolha", r: "abrir", disabled: !!ago("intim" + r.key), on: () => { spend("intim" + r.key); abrirEncontroIntimo(r); } });
    itens.push({ i: "🎁", t: "Dar um presente", s: "Você conhece o gosto da pessoa — escolha com cuidado", r: "abrir", disabled: S.idade < 5 || !!ago("presente" + r.key), on: () => abrirPresente(r) });
    if (!r.meta.casado && r.rel > 55 && S.idade >= 19 && casamentoIgualPossivel(r))
      itens.push({ i: "💍", t: "Propor casamento", s: `Anel custa ${money(Math.round(clamp(S.money * 0.05, 4000, 200000)))}`, r: pct(clamp(r.rel - 10, 5, 95)) + "%", disabled: !!ago("prop") || !!S.casamento, on: () => {
        spend("prop"); const custo = Math.round(clamp(S.money * 0.05, 4000, 200000)); pay(custo);
        if (chance(clamp(r.rel / 105, 0.05, 0.95))) {
          S.casamento = { parKey: r.key, local: null, cor: null, roupa: null, convid: null };
          log(`💍 <b>Sim!</b> ${esc(r.nome.split(" ")[0])} aceitou — o anel valeu cada centavo. Agora é planejar a festa: na aba 💒 Casamento, local, cores, roupa e convidados são todos seus.`, "love");
          addStat("happy", 20);
        } else { r.rel = clamp(r.rel - 30, 0, 100); log(`💔 ${esc(r.nome.split(" ")[0])} disse não. A plateia fingiu que não viu.`, "bad"); addStat("happy", -22); }
        UI.refresh(); UI.renderAll(); persist();
      } });
    else if (!r.meta.casado && r.rel > 55 && S.idade >= 19 && mesmoSexoPar(r))
      itens.push({ hint: `⚖️ <b>A lei da época barra:</b> em ${S.paisNome}, em ${S.ano}, o casamento entre pessoas do mesmo sexo não é reconhecido${anoCasamentoIgual() ? " — no jogo, vale a partir de <b>" + anoCasamentoIgual() + "</b>" : ""}. Vocês continuam juntos; o cartório, não.` });
    if (S.casamento && S.casamento.parKey === r.key) itens.push({ i: "💒", t: "Planejar o casamento", s: "Local, cores, roupa e convidados — do seu jeito", r: "abrir", on: () => UI.go("casamento") });
    if (r.meta.casado) {
      itens.push({ i: "📜", t: "Assinar acordo pré-nupcial", s: "Protege patrimônio se acabar", r: money(9000), disabled: !!ago("prenup") || r.meta.prenup, on: () => { spend("prenup"); pay(9000); r.meta.prenup = true; log("📜 Acordo assinado. Romântico, mas prudente.", "money"); UI.refresh(); } });
      itens.push({ i: "🧒", t: "Ter um filho", s: r.sexo === (S.genero === "m" ? "homem" : "mulher") ? "Adoção ou doação — o caminho de vocês" : "Vira sua vida de cabeça para baixo", r: pct(clamp((0.85 - Math.abs(S.idade - 32) / 28) * (S.fertilidade || 1), 0.05, 0.96)) + "%", disabled: !!ago("filho") || S.idade > 52, on: () => {
        spend("filho");
        const p = DATA.paises.find(x => x.k === S.pais);
        const fertil = clamp((0.85 - Math.abs(S.idade - 32) / 28) * (S.fertilidade || 1), 0.05, 0.96);
        const mesmoSexo = r.sexo === (S.genero === "m" ? "homem" : "mulher");
        if (mesmoSexo) {
          const via = chance(0.55) ? "adoção" : chance(0.6) ? "fertilização in vitro" : "doação de gameta";
          if (chance(0.78)) {
            const f = mk("filho", chance(0.5) ? "Filho" : "Filha", pick(p.m.concat(p.f)) + " " + S.nome.split(" ")[1], ri(0, 6), 80 + ri(0, 18), chance(0.5) ? "mulher" : "homem");
            S.rels.push(f); r.meta.filhos = (r.meta.filhos || 0) + 1;
            log(`🍼 <b>Chegou ${esc(f.nome.split(" ")[0])}!</b> A ${via === "adoção" ? "adoção saiu em poucos meses: criança de " + f.idade + " ano(s), olhos grandes e sorriso de quem já sabia que era bem-vindo(a)" : via === "fertilização in vitro" ? "fertilização in vitro: o procedimento custou " + money(Math.round(clamp(S.money * 0.04, 8000, 90000))) + " e valeu cada centavo" : "doação de gameta e o caminho até o útero"} — ${esc(f.nome.split(" ")[0])} tem ${f.idade} ano(s) e a casa inteira é de vocês dois.`, "love");
            addStat("happy", 24); addStat("health", -4);
          } else { log(`🤍 A ${via} não rolou dessa vez. A papelada parou, a fila andou devagar. Vocês respiram e recomeçam.`, "warn"); addStat("happy", -6); }
          UI.refresh(); UI.renderAll(); persist();
          return;
        }
        if (chance(fertil)) {
          const sexo = chance(0.5) ? "mulher" : "homem";
          const f = mk("filho", sexo === "mulher" ? "Filha" : "Filho", pick((sexo === "mulher" ? p.f : p.m) || p.m) + " " + S.nome.split(" ")[1], 0, 80 + ri(0, 18), sexo);
          S.rels.push(f); r.meta.filhos = (r.meta.filhos || 0) + 1;
          log(`🍼 <b>Nasceu ${esc(f.nome.split(" ")[0])}!</b> ${sexo === "mulher" ? "Uma menina" : "Um menino"} com ${ri(2800, 4300)} gramas.`, "love");
          addStat("happy", 24); addStat("health", -6);
        } else {
          const fert = S.fertilidade || 1;
          log(fert < 0.8
            ? `🩺 O exame veio: fertilidade baixa, do lado ${chance(0.5) ? "seu" : "de " + esc(r.nome.split(" ")[0])}. "Dá para tentar com acompanhamento", disse o médico. Ainda não dessa vez.`
            : `🤍 Ainda não dessa vez. Vocês respiram e tentam de novo.`, "warn");
          if (fert < 0.8 && chance(0.4)) { addStat("happy", -8); flag("tentandoFilho", true); }
          else addStat("happy", -5);
        }
        UI.refresh(); UI.renderAll(); persist();
      } });
      itens.push({ i: "⚖️", t: "Pedir divórcio", s: "Divide o patrimônio", r: "Irreversível", on: () => UI.confirm("Encerrar o casamento?", "Você perde cerca de metade do que tem (menos com pré-nupcial).", () => { divorce(r); UI.closeSheet(); UI.renderAll(); }) });
    }
    if (!r.meta.casado && r.rel < 45) itens.push({ i: "🥀", t: "Terminar o namoro", s: "Faz doer agora e alivia depois", on: () => UI.confirm("Terminar?", `${esc(r.nome.split(" ")[0])} vai sofrer. Você também.`, () => { r.kind = "ex"; addStat("happy", -14); log(`🥀 Você terminou com ${esc(r.nome.split(" ")[0])}.`, "bad"); UI.closeSheet(); }) });
    if (par === r && S.idade >= 20) itens.push({ i: "👀", t: "Trair", s: "Se descobrirem, não tem volta", r: "Risco alto", disabled: !!ago("trair"), on: () => {
      spend("trair");
      const descoberto = chance(0.42);
      S.karma = clamp(S.karma - 20, 0, 100);
      if (descoberto) { log("👀 Chegou até seu parceiro. A confiança quebrou no ato.", "bad"); if (r.meta.casado) divorce(r); else { r.kind = "ex"; addStat("happy", -24); } }
      else { addStat("happy", 6); log("🤐 Ninguém descobriu. Você carrega isso em silêncio.", "warn"); r.rel = clamp(r.rel - 8, 0, 100); }
      UI.refresh(); UI.renderAll(); persist();
    } });
  }
  return { titulo: esc(r.nome.split(" ")[0]), sub: (r.rotulo || "") + (r.prof ? " · " + r.prof : ""), itens };
};

PANELS.ex = function () {
  const exs = S.rels.filter(r => r.kind === "ex" && r.vivo);
  return { titulo: "🔁 Ex", sub: "Reatar raramente é boa ideia", itens: exs.map(e => ({ i: "💔", t: esc(e.nome.split(" ")[0]), s: `Relação ${Math.round(e.rel)}%`, r: "reatar", on: () => {
    if (chance(clamp(e.rel / 130 + S.stats.looks / 400, 0.05, 0.8))) { e.kind = "par"; e.meta.juntosAos = S.idade; e.rotulo = "Namorado(a)"; log(`🔁 Vocês voltaram. promessas novas, os mesmos defeitos.`, "love"); addStat("happy", 12); }
    else { e.rel = clamp(e.rel - 15, 0, 100); log(`🔁 ${esc(e.nome.split(" ")[0])} disse que era melhor assim.`, "bad"); addStat("happy", -8); }
    UI.closeSheet(); UI.renderAll(); persist();
  } })) };
};

/* ---------------- BENS ---------------- */
PANELS.asset = function () {
  const itens = [];
  itens.push({ i: "🧮", t: "Patrimônio líquido", s: `Dinheiro ${money(S.money)}${S.acoes ? " · Ações " + money(S.acoes) : ""}${S.emprestimo ? " · Dívida " + money(-S.emprestimo.valor) : ""}`, r: money(netWorth()), rk: netWorth() >= 0 ? "ok" : "no", disabled: true });
  if (S.bens.length) {
    itens.push({ sec: "🏦 Suas posses" });
    for (const b of S.bens) itens.push({ i: b.icone || "📦", t: b.nome, s: `${b.debt ? "Financiado · falta " + money(b.debt) : b.aluguel ? "Renderiza " + money(b.aluguel) + "/mês" : "Quitado"} · ${b.appreciation ? "valoriza" : "desvaloriza"}`, r: money(b.value), disabled: true, on: () => { } });
    itens.push({ i: "🏷️", t: "Vender um item", s: "Dinheiro na hora, desconto de revenda", r: "ver", on: () => UI.go("vender") });
  } else itens.push({ hint: "Você não possui nada além do que carrega no bolso." });

  itens.push({ sec: "🛒 Comprar" });
  for (const p of DATA.patrominios) {
    if (S.idade < p.min) continue;
    const preco = Math.round(p.preco * S.custos);
    const tem = S.bens.some(b => b.nome === p.nome);
    itens.push({
      i: p.icone, t: p.nome + (tem ? " (você tem 1)" : ""), s: p.aluguel ? `Renderiza ${money(p.aluguel)}/mês · valoriza ${pct(p.appreciation * 100)}/ano` : `Deprecia ${pct((p.depreciacao || 0) * 100)}/ano`,
      r: money(preco), rk: S.money >= preco ? "ok" : "no", disabled: S.money < preco || tem,
      on: () => {
        const entrada = Math.round(preco * 0.4);
        if (!canAfford(entrada)) return UI.toast("Sem entrada.");
        pay(entrada);
        S.bens.push({ nome: p.nome, value: preco, icone: p.icone, appreciation: p.appreciation, depreciacao: p.depreciacao, aluguel: p.aluguel ? Math.round(p.aluguel * S.custos) : 0, manut: Math.round(preco * 0.012 / 12), debt: preco - entrada, anosRestantes: 15 });
        log(`${p.icone} Você comprou um(a) <b>${p.nome}</b> por ${money(preco)} (entrada de ${money(entrada)}).`, "money");
        addStat("happy", p.aluguel ? 10 : 7);
        UI.renderAll(); persist();
      }
    });
  }
  itens.push({ sec: "🏦 Crédito" });
  if (S.emprestimo) itens.push({ i: "🧾", t: "Empréstimo ativo", s: `${money(S.emprestimo.valor)} restantes · juros ${pct(S.emprestimo.juros * 100)}/ano`, r: "quitar", disabled: true });
  else itens.push({ i: "💳", t: "Pedir empréstimo", s: "Crédito pessoal, juros altos", r: "simular", disabled: S.idade < 18, on: () => UI.go("emprestimo") });
  return { titulo: "Bens", sub: "Imóveis valorizam, veículos derretem", itens };
};

PANELS.vender = function () {
  return { titulo: "🏷️ Vender", sub: "Revenda sai abaixo do preço de tabela", itens: S.bens.map(b => ({ i: b.icone || "📦", t: b.nome, s: `Compra: ${money(b.preco || b.value)} · mercado: ${money(b.value)}`, r: money(Math.round(b.value * 0.86)) + " agora", rk: "ok", on: () => UI.confirm("Vender " + b.nome + "?", "Você recebe 86% do valor de mercado.", () => {
    const v = Math.round(b.value * 0.86) - (b.debt || 0); addMoney(Math.max(0, v)); S.bens = S.bens.filter(x => x !== b);
    log(`🏷️ Você vendeu <b>${b.nome}</b> por ${money(Math.max(0, v))}.`, "money"); UI.sheet("asset");
  }) })) };
};

PANELS.emprestimo = function () {
  const vals = [20000, 60000, 150000, 400000];
  return { titulo: "💳 Empréstimo", sub: "Parcelas caem todo ano automaticamente", itens: vals.map(v => ({ i: "🏦", t: "Pegar " + money(v), s: `Juros de ${pct((0.045 + (v > 150000 ? 0.03 : 0)) * 100)} ao ano sobre a parcela`, r: "assinar", disabled: !!S.emprestimo || S.idade < 18, on: () => UI.confirm("Assinar " + money(v) + "?", "Some às suas dívidas anuais. Se atrasar, os credores vêm atrás dos seus bens.", () => {
    S.emprestimo = { valor: v, juros: 0.05, anos: 8 }; addMoney(v); log(`🏦 Empréstimo de <b>${money(v)}</b> liberado na conta.`, "money"); UI.sheet("asset");
  }) })) };
};

/* ---------------- OUTROS ---------------- */
PANELS.more = function () {
  const itens = [];
  itens.push({ sec: "🧬 Você" });
  itens.push({ i: "🪪", t: `${S.nome}`, s: `Traços: ${S.tracos.map(t => DATA.traits.find(x => x.k === t).nome).join(", ")} · Karma: ${karmaLabel()}`, r: fameLevel(), disabled: true });
  itens.push({ i: "🪞", t: "Espelho", s: `Você está de ${((DATA.roupas.find(x => x.k === S.roupa) || {}).nome) || "casual"} · cabelo ${((DATA.cabelos.find(x => x.k === S.cabelo) || {}).nome) || "escuro"}`, r: "1x/ano", disabled: !!ago("espelho") || S.idade < 3, on: () => { spend("espelho"); addStat("happy", ri(1, 3)); addStat("looks", ri(0, 2)); log(`🪞 Você se olhou no espelho e se achou ${pick(["num dia bom", "do jeito certo", "assim dá pra encarar o mundo"])} de ${S.idade} anos.`, "good"); UI.refresh(); } });
  itens.push({ i: "👕", t: "Roupa e cabelo", s: "Trocar o estilo muda como o mundo te lê", r: "abrir", on: () => UI.go("vestuario") });
  itens.push({ i: "📊", t: "Prontuário da vida", s: "Idade, escola, trabalho e número de eventos", r: "abrir", on: () => UI.go("pront") });
  itens.push({ i: "🩺", t: "Saúde", s: "Doenças, consultas, exames e tratamentos", r: "abrir", on: () => UI.go("saude") });
  itens.push({ i: "🚫", t: "Vícios & Recuperação", s: "Álcool, drogas, jogo e nicotina — plano, tratamento e anos limpo", r: "abrir", on: () => UI.go("vicios") });
  if (S.idade >= 14) itens.push({ i: "🏳️‍🌈", t: "Identidade", s: "Sexualidade, gênero e como a sociedade te lê", r: "abrir", on: () => UI.go("identidade") });
  if (S.mafia) itens.push({ i: "🕴️", t: "Sua organização", s: DATA.mafia.niveis[S.mafia.nivel], r: "abrir", on: () => UI.go("mafia") });
  if (S.julgamento) itens.push({ i: "⚖️", t: "Julgamento", s: "A ata do seu processo", r: "abrir", on: () => UI.go("julgamento") });
  if (S.casamento) {
    const parCas = (S.rels.find(x => x.key === S.casamento.parKey) || { nome: "alguém" }).nome.split(" ")[0];
    itens.push({ i: "💒", t: "Planejar o casamento", s: "Com " + esc(parCas), r: "abrir", on: () => UI.go("casamento") });
  }
  itens.push({ sec: "🤖 Narrador" });
  itens.push({ i: "✨", t: "Momento especial", s: aiAtiva() ? "Escrito pela IA que você configurou (sua chave fica só no seu aparelho)" : "Narrador local sempre disponível · IA opcional nas configurações", r: "abrir", on: () => UI.go("ia") });
  itens.push({ sec: "🌍 No mundo" });
  itens.push({ i: "⚖️", t: "Leis do país", s: "Como a justiça funciona em " + S.paisNome, r: "ver", on: () => UI.go("leis") });
  itens.push({ i: "🧳", t: "Imigrar para outro país", s: "Recomeça renda e abre outras oportunidades", r: S.money > 40000 ? money(40000) : "sem saldo", disabled: S.idade < 18 || S.money < 40000, on: () => UI.go("migrar") });
  itens.push({ i: "📺", t: "Vida de celebridade", s: S.fame > 20 ? `${fameLevel()} — convites, paparazzi e proposta indecente` : "Sua fama é baixa demais", disabled: S.fame < 20, on: () => UI.go("fama") });
  itens.push({ i: "🗳️", t: "Entrar para a política", s: "Exige fama e dinheiro", disabled: S.fame < 25 || S.money < 100000, r: "candidatar", on: () => UI.go("politica") });
  itens.push({ i: "🚩", t: "Movimentos e revolução", s: `Influência ${S.influencia || 0}/100 · a base que muda (ou não) o país`, r: "abrir", on: () => UI.go("mov") });
  itens.push({ sec: "📖 Sua história" });
  itens.push({ i: "📖", t: "Livro da vida", s: "Os capítulos que a sua vida escreveu sozinha", r: "abrir", on: () => UI.go("livro") });
  itens.push({ i: "📸", t: "Álbum da vida", s: `${(S.fotos || []).length} foto(s) do seu mural de família`, r: "abrir", on: () => UI.go("album") });
  itens.push({ i: "🗓️", t: "Calendário da vida", s: `O mundo do seu tamanho: ${S.anoNascimento || "?"}–${S.ano}`, r: "abrir", on: () => UI.go("calendario") });
  if (S.idade >= 4) itens.push({ i: "🎨", t: "Arte", s: S.arte ? `Nível ${(S.arte.nivel || 0)}/100 em ${((arteInfo() || { nome: "arte" }).nome)}` : "Escolher uma companhia de longo prazo", r: "abrir", on: () => UI.go("arte") });
  if (S.idade >= 8) itens.push({ i: "🧘", t: "Rotinas e hábitos", s: `${(S.habitos || []).length}/3 hábitos · o que você repete, te repete`, r: "abrir", on: () => UI.go("rotinas") });
  itens.push({ i: "⏳", t: "Cápsulas do tempo", s: "Cartas para o futuro, para os descendentes e para quem você ama", r: "abrir", on: () => UI.go("cartas") });
  itens.push({ sec: "🏅 Progresso" });
  itens.push({ i: "🎗️", t: "Faixas conquistadas", s: `${(LEG.unlocked || []).length} de ${(DATA.faixas || []).length} nesta instalação`, r: "ver", on: () => UI.faixas() });
  itens.push({ i: "⚰️", t: "Vidas anteriores", s: `${LEG.lives.length} vida(s) registrada(s)`, r: "ver", on: () => UI.vidas() });
  itens.push({ i: "🎲", t: "Desafio da vida", s: S.desafio ? S.desafio.nome : "Sortear um modo de jogo", r: S.desafio ? "ativo" : "sortear", on: () => UI.go("desafios") });
  itens.push({ sec: "⚙️ Sistema" });
  itens.push({ i: "🎬", t: "Animação e ritmo", s: "Desligue se o celular travar", r: "ajustar", on: () => UI.go("ajustes") });
  itens.push({ i: "🗑️", t: "Apagar tudo", s: "Remove saves e faixas", r: "perigo", rk: "no", on: () => UI.confirm("Apagar todo o progresso?", "Vidas, faixas e config. Não tem volta.", () => { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(LEGACY_KEY); localStorage.removeItem(OPTS_KEY); S = null; location.reload(); }) });
  return { titulo: "🌐 Outros", sub: `${S.ano} · ${S.paisNome} ${S.bandeira}`, itens };
};

PANELS.vestuario = function () {
  const itens = [{ sec: "👕 Roupa" }, { hint: "O estilo que você veste muda como o mundo te lê. Trocar de look dá um empurrãozinho — mas cuidado com modismas repetidas demais." }];
  for (const rp of DATA.roupas) {
    const atual = S.roupa === rp.k;
    itens.push({
      i: rp.icone, t: rp.nome, s: rp.desc + (atual ? " · vestindo agora" : ""), r: atual ? "✓" : "trocar",
      rk: atual ? "ok" : "", disabled: atual || S.idade < 3,
      on: () => {
        const n = S.repAno["vestuario"] || 0;
        if (n >= 2) { UI.toast("Já trocou de look 2 vezes neste ano. O guarda-roupa pede descanso."); return; }
        S.repAno["vestuario"] = n + 1;
        S.roupa = rp.k;
        if (rp.fx) addStats(rp.fx);
        addStat("happy", Math.max(1, Math.round(ri(2, 5) / (1 + 0.5 * n))));
        log(`👕 Você vestiu <b>${rp.nome}</b> ${pick(["e se olhou no espelho duas vezes", "e saiu meio que inventando moda", "e recebeu elogio que ninguém esperava"])}.`, "good");
        UI.refresh(); UI.renderAll(); persist();
      }
    });
  }
  itens.push({ sec: "💇 Cabelo" });
  for (const cb of DATA.cabelos) {
    const atual = S.cabelo === cb.k;
    itens.push({
      i: cb.icone || "💇", t: cb.nome, s: (cb.desc || "") + (atual ? " · estilo atual" : ""), r: atual ? "✓" : "trocar",
      rk: atual ? "ok" : "", disabled: atual,
      on: () => {
        S.cabelo = cb.k;
        addStat("looks", ri(0, 2)); addStat("happy", ri(1, 4));
        log(`💇 Corte novo: <b>${cb.nome}</b>. O espelho aprovou — e o mundo também vai notar.`, "good");
        UI.refresh(); UI.renderAll(); persist();
      }
    });
  }
  return { titulo: "👕 Vestuário", sub: "Estilo é linguagem", itens };
};

PANELS.leis = function () {
  const leis = DATA.leisPorPais[S.pais] || { penaMul: 1, sonega: 0.1, notas: [] };
  const itens = [{
    html: `<div class="card">
      <div class="kv"><span>País</span><b>${S.bandeira} ${S.paisNome}</b></div>
      <div class="kv"><span>Dureza das penas</span><b>${leis.penaMul >= 1.4 ? "Muito severa" : leis.penaMul >= 1.1 ? "Severa" : leis.penaMul >= 0.95 ? "Padrão" : "Brandas"}</b></div>
      <div class="kv"><span>Chance de "resolver" na gaveta</span><b>${pct(leis.sonega * 100)}</b></div>
      <div class="kv"><span>Antecedentes</span><b>${S.registro ? "Sim — fecha portas" : "Limpo"}</b></div>
    </div>`
  }, { sec: "📜 Como funciona por lá" }];
  for (const nota of leis.notas) itens.push({ html: `<div class="hint">• ${esc(nota)}</div>` });
  itens.push({ hint: "Isso vale para qualquer crime no jogo: pena, sonegação e a sorte de resolver com uma multa administrativa dependem do país onde você está." });
  return { titulo: "⚖️ Leis", sub: S.paisNome, itens };
};

PANELS.pront = function () {
  const e = S.edu;
  return { titulo: "📊 Prontuário", sub: `${S.idade} anos · nasceu em ${S.anoNascimento}`, itens: [
    { html: `<div class="card">
      <div class="kv"><span>País</span><b>${S.bandeira} ${S.paisNome}</b></div>
      <div class="kv"><span>Família de origem</span><b>${S.familiaNome}</b></div>
      <div class="kv"><span>Escolaridade</span><b>${["Nenhuma", "Ensino médio", "Técnico", "Superior", "Pós"][e.diploma]}</b></div>
      <div class="kv"><span>Notas escolares</span><b>${Math.round(e.notas)}/100</b></div>
      <div class="kv"><span>Curso</span><b>${e.concluido ? nomeCurso(e.concluido) : e.curso ? nomeCurso(e.curso) + " (" + e.anosFeitos + "º ano)" : "—"}</b></div>
      <div class="kv"><span>Emprego atual</span><b>${S.job ? S.job.nome + " · " + money(S.job.salario) + "/mês" : S.aposentado ? "Aposentado(a)" : "—"}</b></div>
      <div class="kv"><span>Anos de trabalho</span><b>${S.trabalhaHa || 0}</b></div>
      <div class="kv"><span>Patrimônio</span><b>${money(netWorth())}</b></div>
      <div class="kv"><span>Fama</span><b>${S.fame}/100 · ${fameLevel()}</b></div>
      <div class="kv"><span>Karma</span><b>${S.karma}/100 · ${karmaLabel()}</b></div>
      <div class="kv"><span>Antecedente criminal</span><b style="color:${S.registro ? "var(--red)" : "var(--green)"}">${S.registro ? "Sim" : "Não"}</b></div>
      <div class="kv"><span>Viagens</span><b>${S.viagens || 0}</b></div>
      <div class="kv"><span>Pessoas na vida</span><b>${S.rels.length}</b></div>
      <div class="kv"><span>Eventos vividos</span><b>${S.eventosVistos.length}</b></div>
    </div>` }
  ] };
};

PANELS.migrar = function () {
  const outros = DATA.paises.filter(p => p.k !== S.pais);
  const cidades = (DATA.cidadesPorPais[S.pais] || []).filter(c => !S.cidade || c.k !== S.cidade.k);
  const baseCidade = Math.round(8000 * S.custos);
  const itens = [];
  if (cidades.length) {
    itens.push({ sec: "🏙️ Dentro do próprio país" });
    itens.push({ hint: `Mudar de cidade custa a partir de ${money(baseCidade)} — mais barato que imigrar, e a família continua por perto.` });
    for (const c of cidades) {
      const custo = Math.round(baseCidade * (c.mul || 1));
      itens.push({ i: c.i, t: c.nome, s: `Nível de vida local ${c.mul > 1.1 ? "alto" : c.mul < 0.9 ? "baixo" : "médio"}`, r: `~${money(custo)}`, on: () => UI.confirm("Mudar-se para " + c.nome + "?", `Custo: ${money(custo)}. Amigos ficam distantes, rotina é nova.`, () => {
        pay(custo);
        S.cidade = { k: c.k, nome: c.nome, i: c.i, mul: c.mul || 1 };
        S.rels.forEach(r => { if (!["mae", "pai", "par", "filho"].includes(r.kind)) r.rel = clamp(r.rel - 10, 0, 100); });
        addStat("happy", ri(2, 10));
        log(`🏙️ Você mudou-se para <b>${c.nome}</b> ${c.i}. O país é o mesmo; a vida, outra.`, "good");
        UI.closeSheet(); UI.renderAll(); persist();
      }) });
    }
  }
  itens.push({ sec: "✈️ Para outro país" });
  for (const p of outros) itens.push({
    i: p.bandeira, t: p.nome, s: `Nível de vida ${p.custos > 1.1 ? "alto" : p.custos < 0.7 ? "baixo" : "médio"} · economia ${p.riqueza > 1.05 ? "forte" : p.riqueza < 0.8 ? "apertada" : "estável"}`, r: "mudar", on: () => UI.confirm("Se mudar para " + p.nome + "?", "Você perde empregos locais e a proximidade da família.", () => {
      pay(40000);
      S.pais = p.k; S.paisNome = p.nome; S.bandeira = p.bandeira; S.custos = p.custos; S.vagas = null;
      if (!S.paisesVividos.includes(p.k)) S.paisesVividos.push(p.k);
      S.rels.forEach(r => { if (r.kind !== "par" && r.kind !== "filho") r.rel = clamp(r.rel - 22, 0, 100); });
      S.job = null; addStat("happy", ri(0, 14)); addStat("smarts", 4);
      log(`✈️ Você se mudou para <b>${p.nome}</b> ${p.bandeira}. Vida nova, sotaque emprestado.`, "good");
      UI.closeSheet(); UI.renderAll(); persist();
    })
  });
  return { titulo: "🧳 Mudar-se", sub: `Cidade nova por ~${money(baseCidade)} · país novo por ${money(40000)}`, itens };
};

PANELS.fama = function () {
  const itens = [{ sec: "⭐ " + fameLevel() }, { i: "📸", t: "Fechar ensaio publicitário", s: `Paga mais com fama alta`, r: money(Math.round(S.fame * 900)), on: () => { const v = Math.round(S.fame * ri(500, 1200)); addMoney(v); addStat("happy", 5); log(`📸 Você faturou <b>${money(v)}</b> com um contrato de imagem.`, "money"); UI.closeSheet(); UI.renderAll(); } }];
  if (S.fame > 45) itens.push({ i: "🎤", t: "Dar entrevista polêmica", s: "Ou sobe, ou queima", r: "50/50", on: () => {
    if (chance(0.5)) { S.fame = clamp(S.fame + ri(6, 20), 0, 100); addStat("happy", 8); log("🎤 A entrevista rendiu semanas de assunto. Você está em todo lugar.", "fame"); }
    else { S.fame = clamp(S.fame - ri(8, 26), 0, 100); addStat("happy", -12); log("🔥 Você virou o meme do ano. Marca nenhuma te quer.", "bad"); }
    UI.closeSheet(); UI.renderAll(); } });
  if (S.fame > 60) itens.push({ i: "🎬", t: "Assinar reality show", s: "Dinheiro rápido, dignidade emprestada", r: money(400000), disabled: !!ago("reality"), on: () => { spend("reality"); addMoney(400000); S.fame = clamp(S.fame + 12, 0, 100); addStat("happy", -6); log("💰 Você assinou por <b>R$ 400 mil</b>. O roteiro não foi opcional.", "money"); UI.closeSheet(); } });
  if (S.fame > 70) itens.push({ i: "🌟", t: "Lançar uma marca própria", s: "Perfume, moda ou bebida", r: money(1200000) + "?", disabled: !!ago("marca"), on: () => { spend("marca"); const ok = chance(0.4 + S.stats.smarts / 300); if (ok) { addMoney(2200000); log("🌟 Sua marca esgotou em 9 dias. Agora é um negócio de verdade.", "money"); flag("marcaPropria", true); } else { pay(500000); log("📦 Estoque parado na garagem. A marca não pegou.", "bad"); } UI.closeSheet(); } });
  itens.push({ hint: "Fama abre vagas de artístico, melhora vendas de negócio e atrai gente errada." });
  return { titulo: "📺 Vida de celebridade", sub: `${Math.round(S.fame)}/100 de fama`, itens };
};

PANELS.politica = function () {
  const itens = [];
  const atual = polCargoAtual();
  const pEleicao = chanceEleicao();
  itens.push({ sec: "📊 Seu peso político" });
  itens.push({ hint: `Fama <b>${Math.round(S.fame)}</b>/100 · Poder <b>${Math.round(S.poder || 0)}</b> · Karma ${Math.round(S.karma)}/100 · Credibilidade <b>${Math.round(S.credibilidade || 0)}</b>/100. Chance de vencer uma disputa agora: <b>${pct(pEleicao * 100)}</b>. Política nunca é fácil — mas labia, fama e credibilidade construída mudam o jogo.` });
  if (!atual) {
    itens.push({ sec: "📣 Construir credibilidade" });
    itens.push({ hint: "Quem nunca exerceu cargo precisa se fazer acreditar: cada ação tem chance de sucesso conforme sua lábia (inteligência), aparência, carisma e saúde — e falhar também custa." });
    for (const camp of CAMPANHAS) itens.push({ i: camp.icone, t: camp.nome, s: camp.nota, r: "1x/ano", disabled: !!ago("cred" + camp.k + S.ano) || (camp.k === "entrevista" && S.fame < 15), on: () => campanhaCredibilidade(camp.k) });
  }
  if (atual) {
    itens.push({ sec: `${atual.icone} ${atual.nome}` });
    if (S.flags.ditadura) itens.push({ hint: "🚨 Você governa por decreto. O Congresso não existe mais — e o mundo está olhando." });
    if (atual.cidade) itens.push({ i: "🏗️", t: "Cuidar da cidade", s: "Uma obra por ano: parque, posto de saúde, escola, orla", r: "1x/ano", disabled: !!ago("obra" + S.ano), on: cuidarCidade });
    if (atual.k !== "vereador") itens.push({ i: "📜", t: "Propor uma lei", s: "Educação, saúde, segurança, economia, impostos ou direitos das minorias", r: "1x/ano", disabled: !!ago("lei" + S.ano), on: proporLei });
    if (DATA.cargosPol.indexOf(atual) >= 1) itens.push({ i: "🏙️", t: "Mudar a cidade por causa do cargo", s: "A família toda segue você — e reclama", r: "uma vez", disabled: !!ago("mudouCargo"), on: mudarPorCargo });
    if (S.cidade && S.cidade.obras && S.cidade.obras.length) itens.push({ hint: `Obras na sua cidade: ${S.cidade.obras.map(o => o.nome + " (" + o.ano + ")").join(" · ")}` });
    if (atual.k === "presidente" && !S.flags.ditadura) itens.push({ i: "🚨", t: "Declarar o estado de exceção", s: "Dissolver o Congresso e governar por decreto — estátua ou exílio", r: "poder 70+", rk: "no", disabled: (S.poder || 0) < 70, on: virarDitador });
  }
  itens.push({ sec: "🗳️ Disputar um cargo" });
  itens.push({ hint: "Campanha exige grana e queima seu nome se perder. Cada cargo aumenta seu poder — e o poder, as tentações." });
  for (const c of DATA.cargosPol) {
    if (atual && DATA.cargosPol.indexOf(c) <= DATA.cargosPol.indexOf(atual)) continue;
    const campanha = Math.round(c.grana * 0.35 * S.custos);
    itens.push({ i: c.icone, t: `Disputar: ${c.nome}`, s: `Campanha ~${money(campanha)} · salário ${money(c.sal)}/mês · poder +${c.poder}`, r: pct(pEleicao * 100), rk: pEleicao > 0.4 ? "ok" : "no", disabled: S.money < campanha || !!ago("camp" + c.k), on: () => UI.confirm("Disputar " + c.nome + "?", `A campanha custa ${money(campanha)}. Se perder, a fama cai e o nome queima.`, () => {
      spend("camp" + c.k); pay(campanha);
      if (chance(pEleicao)) assumirCargo(c);
      else { S.fame = clamp(S.fame - 10, 0, 100); addStat("happy", -14); log(`🗳️ Derrota na disputa por ${c.nome}. A foto no carro de som não convenceu ninguém.`, "bad"); }
      UI.closeSheet(); UI.renderAll();
    }) });
  }
  return { titulo: "🗳️ Carreira política", sub: atual ? atual.nome + " · poder " + Math.round(S.poder || 0) : "Fora do cargo", itens };
};

PANELS.desafios = function () {
  const feitos = LEG.unlocked || [];
  return { titulo: "🎲 Desafio da vida", sub: "Um por vida: vencer conta como faixa permanente", itens: [
    ...DESAFIOS.map(d => {
      const ativo = !!S.desafio && S.desafio.k === d.k;
      return { i: "🎯", t: d.nome, s: d.desc,
        r: ativo ? (S.flags.desafioVencido ? "vencido ✓" : "ativo") : "escolher",
        rk: ativo ? "ok" : "", disabled: !!S.desafio && !ativo,
        on: () => UI.confirm("Assinar o desafio " + d.nome + "?", d.desc + " Não dá para trocar depois: é um compromisso desta vida.", () => {
          S.desafio = d; log(`🎯 Desafio assumido: <b>${d.nome}</b> — ${d.desc}`, "school"); UI.closeSheet(); UI.renderAll(); persist();
        }) };
    }),
    { hint: `Vidas registradas: <b>${LEG.lives.length}</b> · Faixas: <b>${feitos.length}/${(DATA.faixas || []).length}</b> · Melhor idade: <b>${LEG.stats.best}</b>` }
  ] };
};

PANELS.ajustes = function () {
  return { titulo: "⚙️ Ajustes", itens: [
    { i: "🎬", t: "Animações", s: "Transições de cards e barras", r: ANIM ? "ligado" : "desligado", rk: ANIM ? "ok" : "", on: () => { ANIM = !ANIM; aplicarAnim(); UI.sheet("ajustes"); UI.toast(ANIM ? "🎬 Animações ligadas." : "🎬 Animações desligadas."); } },
    { i: "📥", t: "Salvar agora", s: "Guarda no navegador", r: "ok", on: () => { persist(); UI.toast("💾 Vida salva."); } },
    { i: "📖", t: "Como jogar", s: "Resumo das mecânicas", r: "abrir", on: () => UI.comoJogar() }
  ] };
};

/* ---------------- Narrador de IA (opcional, chave só no aparelho) ----------------
   O jogo funciona 100% offline com o narrador local. A IA é extra: o jogador
   cola a PRÓPRIA chave de API aqui, que fica salva somente no localStorage
   dele ("minhavida.ai.v1") — nunca vai para o código nem para o repositório. */
const AI_LS = "minhavida.ai.v1";
/* ⚠️ ATENÇÃO: se você colar uma chave AQUI, ela vai para o repositório público
   e qualquer pessoa pode usá-la. Prefira colar a chave no painel (localStorage).
   Este slot existe só para quem aceita o risco e quer jogar sem configurar. */
const IA_CHAVE_EMBUTIDA = "";
function aiCfg() {
  let c = {};
  try { c = JSON.parse(localStorage.getItem(AI_LS)) || {}; } catch (e) { c = {}; }
  if (!c.url) c.url = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
  if (!c.model) c.model = "gemini-3.5-flash-lite";
  if (!c.key && IA_CHAVE_EMBUTIDA) c.key = IA_CHAVE_EMBUTIDA;
  return c;
}
function salvarAiCfg(cfg) { localStorage.setItem(AI_LS, JSON.stringify(cfg)); }
function aiAtiva() { const c = aiCfg(); return !!(c.url && c.key); }
/* 503/429 do Google são sobrecarga transitória; um retry com pausa corta a maioria das falhas visíveis. */
async function fetchIA(c, body, tent = 0) {
  const r = await fetch(c.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + c.key },
    body
  });
  if (!r.ok && [500, 502, 503, 504, 429].includes(r.status) && tent < 1) {
    await new Promise(res => setTimeout(res, 2500));
    return fetchIA(c, body, tent + 1);
  }
  return r;
}

function contextoVida() {
  const limpar = t => String(t).replace(/<[^>]*>/g, "");
  const tracos = S.tracos.map(k => (DATA.traits.find(t => t.k === k) || {}).nome).filter(Boolean).join(", ") || "nenhum";
  const ultimos = S.log.slice(-10).map(x => `${x.i} ${x.idade || ""} anos: ${limpar(x.t)}`).join(" | ");
  const rotKind = { mae: "mãe", pai: "pai", irma: "irmã", irmao: "irmão", "avó": "avó", "avô": "avô", par: "parceiro(a)", filho: "filho(a)", amigo: "amigo(a)", inimigo: "inimigo", pet: "animal de estimação", ex: "ex" };
  const vivos = (S.rels || []).filter(r => r.vivo);
  const pessoasRel = vivos.slice(0, 10).map(r => `${r.nome.split(" ")[0]} (${rotKind[r.kind] || r.kind}, relação ${Math.round(r.rel)})`).join("; ") || "nenhuma";
  const marcas = [];
  if (S.titulo) marcas.push(`tem título de ${S.titulo.nome}`);
  if (S.mafia) marcas.push(`atua numa família do crime (${(DATA.mafia.niveis || [])[S.mafia.nivel] || "recruta"}, ${S.mafia.feitos} feitos, ${S.mafia.recusas} recusas)`);
  if (S.julgamento) marcas.push(`já foi julgado por ${S.julgamento.crime} em ${S.julgamento.ano}`);
  if (S.prisao) marcas.push(`está preso, faltam ${S.prisao.restante} ano(s)`);
  if ((S.kills || 0) > 0) marcas.push(`tem ${S.kills} pessoa(s) com a conta resolvida à força`);
  if (S.flags && S.flags.ditadura) marcas.push(`governe o país como ditador`);
  if (S.flags && S.flags.sequela) marcas.push(`carrega uma sequela de uma tentativa de suicídio no passado`);
  if (S.doencas && S.doencas.length) marcas.push(`doenças: ${S.doencas.map(d => { const i = (typeof doencaInfo === "function" ? doencaInfo(d.k) : null) || {}; return i.nome || d.k; }).join(", ")}`);
  const mems = (S.memoriasIA || []).map(m => `${m.idade} anos — ${m.t}: ${m.r}`).join(" | ");
  const famInfo = DATA.familias.find(f => f.k === S.familia) || { nome: "família", riqueza: 0.4 };
  const techs = Object.entries(DATA.tecnologia).map(([k, y]) => `${k}: ${S.ano >= y ? "já existe" : "só a partir de " + y}`).join(", ");
  const regraDinheiro = famInfo.riqueza >= 1.2
    ? "a família é RICA: nunca crie brigas por dinheiro do dia a dia — conflito financeiro só com herança, falência, golpe ou negócio grande"
    : famInfo.riqueza >= 0.5
      ? "família de classe média: dinheiro pode apertar em crises, mas não é miséria extrema nem conforto sem fim"
      : "família POBRE: a falta de dinheiro é rotina e motivo real de tensão em casa";
  return `Personagem: ${S.nome}${S.titulo ? ", " + S.titulo.nome : ""}, ${S.idade} anos, vive em ${S.paisNome}${S.cidade ? " (" + S.cidade.nome + ")" : ""} (moeda local: ${moedaAtual().s}). Ano atual: ${S.ano}.`
    + ` Traços: ${tracos}. Sexualidade: ${({ hetero: "heterossexual", bi: "bissexual", homem: "homossexual", mulher: "sapphic" })[S.sexualidade] || "heterossexual"}. Gênero: ${({ cis: "cisgênero", trans: "transgênero", fluido: "gênero fluido", "nao-binario": "não-binário" })[S.generoId] || "cisgênero"}.`
    + ` Família: nível ${S.familia}${DATA.familias.find(f => f.k === S.familia) ? " (" + DATA.familias.find(f => f.k === S.familia).nome + ")" : ""}. Trabalho: ${S.job ? S.job.nome : "desempregado(a)"}${S.job2 ? ", segundo emprego: " + S.job2.nome : ""}.`
    + ` Escola: ${S.edu.etapa}${S.edu.curso ? ", cursando " + nomeCurso(S.edu.curso) : ""}.`
    + ` Dinheiro: ${S.money} (unidade base do país). Fama: ${S.fame}. Karma: ${S.karma}. Poder político: ${S.poder || 0}.`
    + ` Status: saúde ${Math.round(S.stats.health)}, felicidade ${Math.round(S.stats.happy)}, inteligência ${Math.round(S.stats.smarts)}, aparência ${Math.round(S.stats.looks)}.`
    + (marcas.length ? ` Marcas da vida: ${marcas.join("; ")}.` : "")
    + (S.social ? ` Rede social: ${S.social.seguidores} seguidores, ${S.social.posts.length} posts.` : "")
    + ` Pessoas próximas: ${pessoasRel}.`
    + ` NPCs com memória própria: ${(S.pessoas || []).filter(p => p.vivo).slice(0, 6).map(p => `${p.nome.split(" ")[0]} (${p.tag || "conhecido"}, ${p.prof || "sem profissão"}, favor ${p.mem.favor}, rancor ${p.mem.rancor})`).join("; ") || "nenhuma ainda"}.`
    + (mems ? ` Memórias de momentos marcantes: ${mems}.` : "")
    + ` Últimos registros da vida: ${ultimos || "início de vida"}.`
    + ` Época rígida: estamos em ${S.ano} — tecnologia/objeto existente nesta época: ${techs}. NUNCA mencione objeto, gadget, profissão, evento histórico ou referência cultural posterior a ${S.ano} (pais e personagem só têm profissões que existiam naquela época). ${regraDinheiro}.`;
}

function guardarMemoriaIA(titulo, texto) {
  if (!S) return;
  S.memoriasIA = S.memoriasIA || [];
  const limpar = t => String(t || "").replace(/<[^>]*>/g, "").slice(0, 110);
  S.memoriasIA.push({ ano: S.ano, idade: S.idade, t: limpar(titulo).slice(0, 60), r: limpar(texto) });
  if (S.memoriasIA.length > 14) S.memoriasIA = S.memoriasIA.slice(-14);
}

/* diretrizes que giram a cada momento — a IA nunca repete o tipo de pedido */
const DIRETRIZES_IA = [
  "Crie UM momento totalmente novo e inesperado para essa vida — algo que nunca aconteceu antes e que surprise o jogador.",
  "Narre um fato marcante do último ano dessa vida e ofereça escolhas reais sobre como lidar com ele.",
  "Traga de volta alguém que já aparece no contexto (família, amigo, inimigo, parceiro, colega) com um problema ou uma surpresa nova.",
  "Crie uma oportunidade que possa mudar a vida: dinheiro, amor, carreira, fama ou perigo.",
  "Crie um dilema moral difícil, sem resposta óbvia, onde toda escolha custa alguma coisa.",
  "Crie um momento engraçado, absurdo ou ternurento que alivie a tensão da vida.",
  "Crie a consequência de algo que já aconteceu nessa vida — uma escolha antiga voltando para cobrar.",
  "Crie um encontro com um desconhecido que muda o rumo da vida do personagem.",
  "Crie um momento que só pode acontecer NAQUELA época e NAQUELA condição financeira da família — respeite a lista de tecnologias do contexto e nunca traga objeto ou profissão anacrônica.",
];
let ultimaDiretrizIA = -1;
function diretrizIA() {
  let i; do { i = ri(0, DIRETRIZES_IA.length - 1); } while (i === ultimaDiretrizIA && DIRETRIZES_IA.length > 1);
  ultimaDiretrizIA = i;
  return DIRETRIZES_IA[i];
}

const SYS_NARRADOR = "Você é o narrador de um simulador de vida em português do Brasil, estilo BitLife — um narrador brilhante, criativo e com memória. Responda SOMENTE com um objeto JSON válido, sem markdown, sem crases, sem comentários. Formato exato: {\"icone\":\"um emoji\",\"titulo\":\"título curto\",\"texto\":\"o momento em 2 a 5 frases, em segunda pessoa\",\"opts\":[{\"t\":\"opção curta\",\"s\":\"descrição de uma linha\",\"stats\":{\"health\":0,\"happy\":0,\"smarts\":0,\"looks\":0},\"money\":0,\"log\":\"o que acontece depois da escolha, em 1 a 2 frases\"}]}. Regras: 2 a 4 opções; deltas de status entre -20 e +20; dinheiro é número na unidade base do país (pode ser negativo); o momento deve ser interessante, encaixar na vida descrita no contexto e ofereça escolhas reais com consequências visíveis; USE a memória — cite nomes de pessoas do contexto, retome fatos das memórias e dos registros recentes e faça o momento parecer continuação natural dessa vida específica; INOVE — invente situações originais, nunca genéricas, e nunca repita o mesmo tipo de momento duas vezes seguidas; temas pesados (drogas, bebida, depressão, ansiedade, identidade, sexualidade, crime) são permitidos se tratados com responsabilidade e realismo; NUNCA descreva métodos de suicídio ou automutilação — se o contexto indicar crise, ofereça opções de ajuda (ligar 188/CVV, ir ao hospital, falar com alguém de confiança) e a recovery; não mencione que é uma IA nem peça dados do jogador. Respeite a ÉPOCA do contexto com rigor: nenhum objeto, tecnologia, profissão, evento histórico ou referência cultural pode ser posterior ao ano atual (o contexto lista o que já existe); brigas por dinheiro em casa só quando a condição financeira do contexto permitir (família pobre, aperto de classe média, herança, falência ou endividamento) — família rica não discute troco.";

async function pedirMomentoIA() {
  const c = aiCfg();
  const r = await fetchIA(c, JSON.stringify({ model: c.model || "gemini-3.5-flash-lite", messages: [{ role: "system", content: SYS_NARRADOR }, { role: "user", content: contextoVida() + "\n\n" + diretrizIA() }], temperature: 1.0 }));
  if (!r.ok) throw new Error("HTTP " + r.status);
  const j = await r.json();
  const txt = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || "";
  const m = txt.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("resposta sem JSON");
  const ev = JSON.parse(m[0]);
  if (!ev || !Array.isArray(ev.opts) || !ev.opts.length) throw new Error("momento sem opções");
  return ev;
}

function eventoDaIA(ev) {
  const CHAVES = ["health", "happy", "smarts", "looks"];
  const opts = ev.opts.slice(0, 4).map(o => ({
    i: "▫️", t: esc(o.t || "…"), s: o.s ? esc(o.s) : "",
    fx: () => ({
      stats: o.stats && typeof o.stats === "object" ? Object.fromEntries(Object.entries(o.stats).filter(([k]) => CHAVES.includes(k)).map(([k, v]) => [k, Math.max(-20, Math.min(20, Number(v) || 0))])) : {},
      money: typeof o.money === "number" ? Math.round(o.money) : 0,
      text: o.log ? esc(o.log) : "", k: "good"
    })
  }));
  guardarMemoriaIA(ev.titulo, ev.texto);
  UI.event({ icone: ev.icone || "✨", titulo: esc(ev.titulo || "Um momento da sua vida"), note: "Narrado pela sua IA", texto: esc(ev.texto || ""), opts }, () => { UI.closeSheet(); UI.renderAll(); persist(); });
}

async function momentoIA() {
  if (!aiAtiva()) { UI.toast("Configure sua chave primeiro."); UI.go("ia"); return; }
  UI.toast("🤖 A IA está escrevendo o momento…");
  try {
    eventoDaIA(await pedirMomentoIA());
  } catch (e) {
    UI.toast("A IA falhou (" + esc(e.message) + "). Usando o narrador local.");
    momentoLocal();
  }
}

function momentoLocal() {
  const list = DATA.momentosLocais || [];
  const m = list.length ? pick(list) : { icone: "✨", titulo: "Um momento seu", texto: "A vida segue, com suas escolhas.", opts: [{ t: "Seguir em frente", s: "O próximo ano começa", fx: () => ({ stats: { happy: 3 } }) }] };
  guardarMemoriaIA(m.titulo, m.texto);
  UI.event({ icone: m.icone || "✨", titulo: m.titulo, note: "Momento da sua vida", texto: m.texto, opts: m.opts }, () => { UI.closeSheet(); UI.renderAll(); persist(); });
}

/* Momentos automáticos: com a IA ativa e o modo ligado, o narrador por vezes
   escreve um evento novo sozinho depois dos eventos do ano. */
function aiMomentoAutomatico() {
  try {
    const c = aiCfg();
    if (!c.auto || !aiAtiva() || !S || S.phase !== "alive" || S.idade < 6 || S.prisao) return;
    if (!chance(0.3)) return;
    pedirMomentoIA().then(ev => {
      if (S && S.phase === "alive") eventoDaIA(ev);
    }).catch(() => { /* silencioso: o ano já foi narrado pelo jogo */ });
  } catch (e) { /* silencioso */ }
}

PANELS.ia = function () {
  const c = aiCfg();
  const itens = [];
  itens.push({ hint: "A IA é <b>opcional</b>: o jogo inteiro funciona offline com o narrador local. Com a IA ligada, ela <b>memoriza sua vida</b> (pessoas, marcas, memórias) e cria <b>eventos novos e originais</b> a cada momento — nunca repete o tipo de pedido. Você pode gerar momentos sob demanda ou ligar os <b>momentos automáticos</b> (ela escreve surpresas sozinha depois de alguns aniversários). A chave de API fica salva <b>somente neste aparelho</b> (localStorage) — exceto se uma chave estiver embutida no código pelo dono do jogo." });
  itens.push({ html: `<div class="card" style="display:flex;flex-direction:column;gap:10px">
    <label style="font-size:12px;color:var(--ink-3)">Endpoint (padrão: Google Gemini)</label>
    <input id="aiUrl" type="text" autocomplete="off" value="${esc(c.url || "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions")}" style="width:100%;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--card-2);color:var(--ink-1);font-size:13px">
    <label style="font-size:12px;color:var(--ink-3)">Chave da API (Gemini começa com AIza…)</label>
    <input id="aiKey" type="password" autocomplete="off" placeholder="Cole sua chave aqui" value="${esc(c.key || "")}" style="width:100%;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--card-2);color:var(--ink-1);font-size:13px">
    <label style="font-size:12px;color:var(--ink-3)">Modelo</label>
    <input id="aiModel" type="text" autocomplete="off" value="${esc(c.model || "gemini-3.5-flash-lite")}" style="width:100%;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--card-2);color:var(--ink-1);font-size:13px">
  </div>` });
  itens.push({ i: "💾", t: "Salvar configuração", s: aiAtiva() ? "IA ativa neste aparelho" : "Sem chave salva ainda", rk: aiAtiva() ? "ok" : "", on: () => {
    const url = ($("#aiUrl") || {}).value || "", key = ($("#aiKey") || {}).value || "", model = ($("#aiModel") || {}).value || "gemini-3.5-flash-lite";
    if (!url.trim() || !key.trim()) { UI.toast("Preencha URL e chave."); return; }
    salvarAiCfg({ url: url.trim(), key: key.trim(), model: model.trim() });
    UI.toast("💾 Configuração salva neste aparelho."); UI.refresh();
  } });
  itens.push({ i: "🧪", t: "Testar conexão", s: "Pede um pedido mínimo à API", r: aiAtiva() ? "IA" : "local", disabled: !aiAtiva(), on: async () => {
    UI.toast("🧪 Testando…");
    try { await pedirMomentoIA(); UI.toast("✅ A IA respondeu! Gere um momento especial."); }
    catch (e) { UI.toast("❌ Falhou: " + esc(e.message)); }
  } });
  itens.push({ i: "🗑️", t: "Apagar chave e configuração", s: "Remove do localStorage deste aparelho", rk: "no", disabled: !aiAtiva(), on: () => { localStorage.removeItem(AI_LS); UI.toast("Configuração apagada."); UI.refresh(); } });
  itens.push({ sec: "✨ Gerar momento" });
  itens.push({ i: "✨", t: "Momento especial (IA)", s: "Um evento único escrito pela IA para a sua vida — ela usa as memórias da sua vida e inventa algo novo a cada vez", r: aiAtiva() ? "IA" : "narrador local", disabled: !!ago("iaMomento"), on: () => { spend("iaMomento"); UI.closeSheet(); momentoIA(); } });
  itens.push({ i: "🔁", t: "Momentos automáticos da IA", s: "A partir dos 6 anos, depois do aniversário a IA pode escrever um evento novo sozinho (~30% dos anos)", rk: c.auto ? "ok" : "", disabled: !aiAtiva(), on: () => { salvarAiCfg({ ...c, auto: !c.auto }); UI.toast(c.auto ? "🔁 Momentos automáticos desligados." : "🔁 Momentos automáticos ligados — a IA vai narrar surpresa por aí."); UI.refresh(); } });
  itens.push({ i: "📖", t: "Momento do narrador local", s: "Sem internet, sem chave — sempre funciona", r: "offline", on: () => { UI.closeSheet(); momentoLocal(); } });
  itens.push({ hint: "Temas sensíveis: a IA recebe instruções para tratar saúde mental com responsabilidade e <b>nunca detalhar métodos de suicídio</b>. Em crise de verdade, no mundo real, ligue <b>188</b> (CVV) — gratuito, 24h." });
  return { titulo: "🤖 Narrador de IA", sub: "Opcional · memória de vida · momentos automáticos", itens };
};
