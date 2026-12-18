/* ============================================================
   70. O fecho da vida: o livro da vida legível (capítulos por ano),
   a cena final da morte, o epílogo (local e, opcionalmente, escrito
   pela IA do narrador), como te lembram, o que ficou de quem te amou,
   a vida paralela do mundo no ano em que você partiu e as cartas
   encontradas na gaveta.
   ============================================================ */

/* ---------------- o livro da vida: capítulos automáticos ---------------- */
function capitulosTick() {
  S.capitulos = S.capitulos || [];
  const c = S.capitulos;
  S.capPrev = S.capPrev || {};
  const p = S.capPrev;
  const push = (icone, txt) => c.push({ ano: S.ano, idade: S.idade, icone, txt });
  if (!p.init) {
    p.init = true;
    p.pais = S.pais;
    p.etapa = S.edu ? S.edu.etapa : null;
    p.job = S.job ? (S.job.nome || "") : "";
    p.casado = !!S.casamento;
    p.filhos = (S.rels || []).filter(r => ["filho", "filha"].includes(r.kind)).length;
    p.preso = !!S.prisao;
    p.exilado = !!flag("exilado");
    p.decada = 0;
    return;
  }
  const etapa = S.edu ? S.edu.etapa : null;
  if (etapa && p.etapa !== etapa) {
    if (etapa === "fund") push("🎒", `Entrou na escola aos ${S.idade} anos — o mundo ficou maior que o bairro.`);
    if (etapa === "medio") push("📚", `Entrou no ensino médio — a adolescência chegou com mochila nas costas.`);
    if (etapa === "superior") push("🎓", `Entrou na faculdade — a primeira vez que o futuro pareceu escolha, não herança.`);
    if (etapa === "pos") push("🎓", `Seguiu para pós-graduação — aprendeu que saber também é maratona.`);
    p.etapa = etapa;
  }
  const jobNome = S.job ? (S.job.nome || "") : "";
  if (!p.job && jobNome) { push("💼", `Começou a trabalhar como ${jobNome} — o primeiro salário tem cheiro de responsabilidade.`); p.job = jobNome; }
  else if (p.job && jobNome && p.job !== jobNome) { push("💼", `Virou ${jobNome} — a carreira mudou de direção no meio da estrada.`); p.job = jobNome; }
  if (S.casamento && !p.casado) {
    const par = (S.rels.find(x => x.key === S.casamento.parKey) || {}).nome || "alguém amado(a)";
    push("💒", `Casou com ${esc(String(par).split(" ")[0])} — a vida deixou de ser só sua (no melhor dos sentidos).`);
    p.casado = true;
  }
  const filhos = (S.rels || []).filter(r => ["filho", "filha"].includes(r.kind)).length;
  if (filhos > (p.filhos || 0)) {
    push("👶", filhos === 1 ? "Virou pai/mãe pela primeira vez — o amor ficou do tamanho de um berço." : "Mais um filho(a) chegou — a casa ficou maior que os quartos.");
    p.filhos = filhos;
  }
  if (p.pais !== S.pais) { push("🧳", `Mudou-se para ${S.paisNome} — recomeçar também é um capítulo.`); p.pais = S.pais; }
  if (S.idade > 0 && S.idade % 10 === 0 && p.decada !== S.idade) { push("🎂", `${S.idade} anos — a década virou a folha.`); p.decada = S.idade; }
  if (S.prisao && !p.preso) { push("⛓️", "Preso(a) — a vida entrou em regime diferente, com hora certa para tudo."); p.preso = true; }
  if (flag("exilado") && !p.exilado) { push("🧳", "Exilado(a) — a pátria ficou do lado de fora da janela."); p.exilado = true; }
  if (S.arte && S.arte.nivel >= 60 && !p.arteMatura) { push("🎨", `A arte amadureceu: ${(arteInfo() || { nome: "arte" }).nome} virou parte do seu nome.`); p.arteMatura = true; }
}

function livroHTML() {
  const c = S.capitulos || [];
  if (!c.length) return `<div class="empty">O livro ainda está nas primeiras páginas — viva alguns anos e os capítulos aparecem sozinhos.</div>`;
  return c.map(ch => `<div class="ribbon"><span class="re">${ch.icone}</span><span><b>${ch.idade} anos · ${ch.ano}</b><small>${ch.txt}</small></span></div>`).join("");
}

/* ---------------- a cena final ---------------- */
function cenaFinal() {
  const cm = S.causaMorte || { causa: "velhice", texto: "" };
  const a = S.idade;
  const g = guerraAtual ? guerraAtual() : null;
  const pand = pandemiaAtiva ? pandemiaAtiva() : false;
  const rep = repressaoAtual ? repressaoAtual() : null;
  const era = [];
  if (g) era.push(`O mundo ainda guardava luto de ${g.nome.toLowerCase()}.`);
  if (pand) era.push(`O mundo ainda usava máscara — e você partiu no meio do silêncio das ruas vazias.`);
  if (rep) era.push(`O país vivia sob ${rep.nome}; até a verdade tinha fila de espera.`);
  const eras = era.length ? " " + era.join(" ") : "";
  const cenas = {
    velhice: () => `🕊️ Aos ${a} anos, no silêncio que só a velhice empresta: ${pick(["a janela aberta para o mesmo quintal de sempre", "as mãos cheias de história e nenhuma pressa", "o telefone tocando baixo, como quem não quer acordar o dia"])} Você foi embora como quem guarda as coisas no lugar: devagar, e sem deixar nada para trás. ${cm.texto || ""}${eras}`,
    vigor: () => `🫥 O corpo foi perdendo a partida aos poucos — primeiro o fôlego, depois a força, depois a vontade. Aos ${a} anos, ele entregou o que foi pedir emprestado por décadas: a vida. ${cm.texto || ""}${eras}`,
    crise: () => `🌑 A noite foi longa, e a dor fez o que a dor sabe fazer: isolou. Você não estava sozinho(a) — estava cansado(a), e cansaço pede atalhos. A história não termina aqui para quem ficou: ${pick(["eles vão levar seu nome adiante", "há gente que vai sentir sua falta por muito tempo", "sua memória segue viva em quem te amou"])} . Se você vive isso de verdade, o jogo inteiro concorda com uma frase só: ligue 188 (CVV) — há sempre alguém do outro lado da linha. ${eras}`,
    acidente: () => `💥 Aos ${a} anos, num instante que não pediu licença: ${pick(["a chuva ficou forte demais", "o outro motorista não viu", "o corpo foi mais rápido que o reflexo"])} Alguns capítulos não têm tempo de revisão — só de saudade. ${cm.texto || ""}${eras}`,
    crime: () => `⛓️ A justiça encontrou você onde a sua escolha te levou. Aos ${a} anos, a sentença cumpriu o que a vida desviou. ${cm.texto || ""}${eras} Há quem diga que toda cadeia tem duas grades: a do crime e a da culpa — você cumpriu as duas.`,
    doenca: () => `🎗️ A doença bateu à porta sem cumprimentar. Aos ${a} anos, o corpo lutou a luta que só o corpo conhece — e, dessa vez, a conta foi maior que a vontade. ${cm.texto || ""}${eras}`,
    assassinado: () => `🔪 Houve quem escolhesse o fim da sua história — aos ${a} anos, uma violência que não era sua. ${cm.texto || ""}${eras} Quem tirou sua vida levou o presente; não levou o que você plantou.`
  };
  return (cenas[cm.causa] || cenas.velhice)();
}

/* ---------------- epílogo local ---------------- */
function epilogoLocal() {
  const a = S.idade;
  const filhos = (S.rels || []).filter(r => ["filho", "filha"].includes(r.kind)).length;
  const par = (S.rels || []).find(r => r.vivo && r.kind === "par");
  const carreira = (S.melhorCargo || {}).nome || "trabalhou do jeito que deu";
  const parte1 = `Aqui jaz a vida de ${S.nome}: ${a} anos em ${S.paisNome}, entre ${S.anoNascimento} e ${S.ano}. Fez de ${carreira}, ${filhos ? `deixou ${filhos} filho(s) para o futuro` : par ? `dividiu a vida com ${esc(nomeCurto(par))}` : "caminhou na própria companhia"} e carrega no corpo a época de ${S.anoNascimento} aos nossos dias.`;
  const karma = S.karma || 50;
  const parte2 = karma >= 70
    ? `Quem te conheceu dirá: gente boa. Não no sentido doce — no sentido raro. A bondade foi rotina, e rotina é a forma mais alta que o bem costuma assumir.`
    : karma >= 45
    ? `Sua vida teve altos e baixos como qualquer vida honesta: acertos e erros na mesma mesa, aprendizados que custaram caro e vitórias que vieram sem merecimento nenhum (e vice-versa).`
    : `Nem tudo que você fez foi luz — e a sua consciência soube disso. A vida cobra em moeda alta as dívidas que a gente nega; você pagou as suas, em parte, do jeito que dá.`;
  const parte3 = S.arte && S.arte.nivel >= 60
    ? `Ficou a ${ (arteInfo() || { nome: "arte" }).nome.toLowerCase() }: o que a mão fazia quando a boca ficava sem resposta. Arte que sobrevive é carta de defesa aberta contra o tempo.`
    : (S.cartas || []).some(c => c.para === "generacao")
    ? `Ficaram as cartas para quem viesse depois — a prova de que você quis deixar vestígio, não só lembrança.`
    : `Ficaram as pessoas: ${pick(["o jeito como você contava história", "a comida que você fazia", "o abraço que cabia em qualquer dia ruim", "a presença que silenciava briga de família"])} — herança que não passa por inventariante.`;
  return `<p>${parte1}</p><p>${parte2}</p><p>${parte3}</p>`;
}

/* ---------------- epílogo escrito pela IA (opcional) ---------------- */
function epilogoIAAsync(boxId) {
  if (!aiAtiva || !aiAtiva()) return;
  const c = aiCfg();
  const prompt = `Escreva um epílogo EM PORTUGUÊS BRASILEIRO (no máximo 120 palavras, tom literário, caloroso e honesto, sem detalhes mórbidos) para a vida de: ${S.nome}, morreu aos ${S.idade} anos em ${S.paisNome} (${S.anoNascimento}-${S.ano}) por ${((S.causaMorte || {}).causa) || "causa natural"}. Carreira de melhor cargo: ${((S.melhorCargo || {}).nome) || "sem carreira fixa"}. Karma: ${karmaLabel()}. Filhos: ${(S.rels || []).filter(r => ["filho", "filha"].includes(r.kind)).length}. Se relevante: ${flag("veterano") ? "foi veterano de guerra" : ""}${flag("exilado") ? " viveu exílio" : ""}${S.arte && S.arte.nivel >= 60 ? " deixou arte reconhecida" : ""}. Fale do que FIICOU da pessoa, não da morte.`;
  fetchIA(c, JSON.stringify({ model: c.model, messages: [{ role: "system", content: "Você é o narrador final de uma vida. Escreva com emoção, brevidade e respeito. Nunca detalhe métodos de suicídio ou violência." }, { role: "user", content: prompt }], temperature: 1.0 }))
    .then(async r => {
      if (!r.ok) return;
      const j = await r.json();
      const texto = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
      const box = document.getElementById(boxId);
      if (box && texto) box.innerHTML = `<div class="hint" style="margin-top:6px">✍️ <b>Epílogo da sua IA:</b> ${esc(texto.trim())}</div>`;
    })
    .catch(() => {});
}

/* ---------------- como te lembram ---------------- */
function comoLembram() {
  const linhas = [];
  for (const r of S.rels || []) {
    if (!r.vivo) continue;
    const n = nomeCurto(r);
    const rel = r.rel || 50;
    if (["par", "mae", "pai", "filho", "filha", "irma", "irmao"].includes(r.kind)) {
      if (rel >= 75) linhas.push(`💛 <b>${esc(n)}</b> (${esc(r.rotulo || r.kind)}) vai sentir sua falta todo dia — e te conta histórias para quem ainda não nasceu.`);
      else if (rel >= 45) linhas.push(`🤍 <b>${esc(n)}</b> guarda de você o que deu para guardar.`);
      else linhas.push(`🌫️ <b>${esc(n)}</b> segue a vida — e em certas datas olha para o lado devagar.`);
    }
  }
  const amigos = (S.rels || []).filter(r => r.vivo && r.kind === "amigo");
  if (amigos.length) linhas.push(`🍻 ${amigos.length} amigo(s) vão levantar um copo no aniversário que você não teria — e brindam ao jeito como você ria.`);
  const favs = (S.pessoas || []).filter(n => n.vivo && n.mem && (n.mem.favor || 0) > 0).length;
  const ranc = (S.pessoas || []).filter(n => n.vivo && n.mem && (n.mem.rancor || 0) > 1).length;
  if (favs) linhas.push(`🤝 ${favs} pessoa(s) da cidade ainda guardam favor seu — bondade pequena é a que dura.`);
  if (ranc) linhas.push(`🌧️ ${ranc} pessoa(s) guardam rancor — e rancor também é uma forma de lembrar.`);
  const k = S.karma || 50;
  linhas.push(k >= 70 ? `⚖️ A cidade te chamou de "gente boa" — e cidade nunca usa essa palavra de graça.` : k >= 45 ? `⚖️ A cidade te lembra como gente comum: com altos, baixos e um respeito discreto.` : `⚖️ A cidade te lembra com o dedo no ombro: "foi assimassim..." — nem tudo que passou por aqui deixou saudades fáceis.`);
  if (S.fame > 30) linhas.push(`🌟 Quem te viu de longe te lembra pelo nome; quem te viu de perto lembra pelo que você fez.`);
  if (S.arte && S.arte.nivel >= 60) linhas.push(`🎨 A sua ${(arteInfo() || { nome: "arte" }).nome.toLowerCase()} vai continuar te lembrando depois de você — a melhor biografia que existe.`);
  return linhas;
}

/* ---------------- o que ficou de quem te amou ---------------- */
function epilogosAmados() {
  const out = [];
  for (const r of S.rels || []) {
    if (!r.vivo || !["par", "filho", "filha", "mae", "pai", "irma", "irmao", "amigo"].includes(r.kind)) continue;
    if ((r.rel || 0) < 55) continue;
    const n = nomeCurto(r);
    if (r.kind === "par") out.push(`💔 <b>${esc(n)}</b> ${pick(["guardou sua foto na mesa de cabeceira", "aprendeu a fazer o seu café do jeito antigo", "casou-se de novo — e te incluiu na festa com naturalidade que doeu e curou", "continuou solteiro(a) por escolha, não por falta"])} .`);
    else if (r.kind === "filho" || r.kind === "filha") out.push(`🌱 <b>${esc(n)}</b> cresceu com metade de você — e vai decidir a própria vida ouvindo o seu fantasma de bom.`);
    else out.push(`🕊️ <b>${esc(n)}</b> ${pick(["continuou te contando para os netos", "mantém o seu lugar na mesa de domingo", "herdou a sua teimosia e finge que não", "te visita em sonhos quando o ano aperta"])} .`);
  }
  return out.slice(0, 4);
}

/* ---------------- vida paralela: o mundo no ano em que você partiu ---------------- */
function vidaParalela() {
  const linhas = [];
  const g = guerraAtual ? guerraAtual() : null;
  if (g) linhas.push(`🌍 Em ${S.ano}, o mundo ainda estava em ${g.nome.toLowerCase()}.`);
  if (pandemiaAtiva && pandemiaAtiva()) linhas.push(`😷 Em ${S.ano}, o mundo ainda vivia a pandemia — ruas mudas e mãos higienizadas.`);
  const rep = repressaoAtual ? repressaoAtual() : null;
  if (rep) linhas.push(`👁️ Em ${S.ano}, o país vivia sob ${rep.nome}.`);
  const tech = DATA.tecnologia;
  for (const k in tech) {
    const marco = tech[k];
    if (marco && S.ano - marco === 20) { linhas.push(`📡 Exatamente 20 anos depois de ${k === "internet" ? "a internet chegar ao mundo" : k === "smartphone" ? "o smartphone explodir" : k === "redeSocial" ? "as redes sociais nascerem" : k === "video" ? "o vídeo online chegar" : k === "celular" ? "o celular virar bolsa" : "essa tecnologia mudar o mundo"}, ${S.paisNome} vivia outra era.`); break; }
  }
  linhas.push(pick([
    `🎡 No outro lado da cidade, o ${pick(["mesmo mercado", "mesma praça", "mesmo time", "mesma escola"])} seguia o mesmo ritmo de sempre — a vida não espera por ninguém, nem por memória.`,
    `📰 Os jornais de ${S.ano} falavam de ${pick(["eleições", "copa do mundo", "crise econômica", "chuva que não passava"])} — e de mais nada, porque o mundo só fala do que está acontecendo.`,
    `👶 Na mesma semana, nasciam crianças em ${S.paisNome} que não sabiam seu nome — e que um dia vão ouvir histórias sobre você sem saber a origem.`
  ]));
  return linhas;
}

/* ---------------- cartas encontradas na morte ---------------- */
function cartasEncontradas() {
  S.cartas = S.cartas || [];
  const achadas = S.cartas.filter(c => !c.aberta);
  const out = [];
  for (const c of achadas) {
    c.aberta = true;
    if (c.para === "generacao") {
      LEG.cartasPendentes = LEG.cartasPendentes || [];
      LEG.cartasPendentes.push({ ano: c.ano, idade: c.idade, texto: c.texto, de: S.nome });
      save(LEGACY_KEY, LEG);
      out.push({ icone: "🫙", txt: `A carta para os descendentes, escrita aos ${c.idade} anos, segue viagem — quem vier depois vai encontrar.` });
    } else if ((c.para || "").startsWith("pessoa:")) {
      const alvo = (S.rels || []).find(r => r.key === c.para.split(":")[1]);
      out.push({ icone: "💌", txt: `A carta para ${alvo ? esc(nomeCurto(alvo)) : "alguém"} — nunca enviada — será encontrada na gaveta por quem cuidar das suas coisas.` });
    } else if (c.para === "futuro") {
      out.push({ icone: "⏳", txt: `A carta para o seu eu do futuro, escrita aos ${c.idade} anos: chegou ao destino errado — mas chegou. "${esc(c.texto.slice(0, 160))}…"` });
    } else {
      out.push({ icone: "✉️", txt: `A carta que você nunca enviou, escrita aos ${c.idade} anos, foi encontrada com o seu nome — e com a verdade inteira dentro.` });
    }
  }
  return out;
}

/* ---------------- despacho de fecho usado pela tela de morte ---------------- */
function secoesDaMorte() {
  const itens = [];
  itens.push({ sec: "🎬 A última cena" });
  itens.push({ html: `<div class="sec" style="line-height:1.55">${cenaFinal()}</div>` });
  itens.push({ sec: "📖 O seu livro" });
  const caps = (S.capitulos || []).slice(-6);
  itens.push({ html: `<div style="display:flex;flex-direction:column;gap:6px">${caps.map(ch => `<div style="font-size:12.5px;opacity:.92">${ch.icone} <b>${ch.idade} anos · ${ch.ano}</b> — ${ch.txt}</div>`).join("") || "<div class='hint'>Uma vida curta demais para capítulos — mas não para saudade.</div>"}</div>` });
  itens.push({ sec: "🕯️ Epílogo" });
  itens.push({ html: `<div class="hint" style="line-height:1.55">${epilogoLocal()}</div><div id="epilogoIAbox"></div>` });
  itens.push({ sec: "👥 Como te lembram" });
  itens.push({ html: `<div style="display:flex;flex-direction:column;gap:5px">${comoLembram().map(l => `<div style="font-size:12.5px">${l}</div>`).join("")}</div>` });
  const amados = epilogosAmados();
  if (amados.length) {
    itens.push({ sec: "💛 O que ficou de quem te amou" });
    itens.push({ html: `<div style="display:flex;flex-direction:column;gap:5px">${amados.map(l => `<div style="font-size:12.5px">${l}</div>`).join("")}</div>` });
  }
  const cartas = cartasEncontradas();
  if (cartas.length) {
    itens.push({ sec: "✉️ Cartas encontradas na gaveta" });
    itens.push({ html: `<div style="display:flex;flex-direction:column;gap:6px">${cartas.map(c => `<div style="font-size:12.5px">${c.icone} ${c.txt}</div>`).join("")}</div>` });
  }
  itens.push({ sec: "🌍 O mundo no ano em que você partiu" });
  itens.push({ html: `<div style="display:flex;flex-direction:column;gap:5px">${vidaParalela().map(l => `<div style="font-size:12.5px">${l}</div>`).join("")}</div>` });
  return itens;
}

PANELS.livro = function () {
  return {
    titulo: "📖 Livro da vida",
    sub: `${S.nome} · ${S.idade} anos · ${S.ano - S.idade}–${S.ano}`,
    itens: [
      { hint: "Os capítulos se escrevem sozinhos conforme a vida acontece — escola, trabalho, amor, filhos, mudanças. Este é o seu livro até agora." },
      { html: `<div style="display:flex;flex-direction:column;gap:8px">${livroHTML()}</div>` }
    ]
  };
};