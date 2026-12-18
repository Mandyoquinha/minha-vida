/* ============================================================
   71. Gerações e memória: o álbum da vida (foto e legenda por ano,
   como um mural de família) e os ecos dos ancestrais — cartas que
   atravessam gerações, sonhos com quem veio antes, herança de
   traço e a comparação de idades com o antepassado.
   ============================================================ */

/* ---------------- álbum da vida ---------------- */
function fotoDoAno() {
  const a = S.idade;
  let icone = "🧍";
  if (S.prisao) icone = "⛓️";
  else if (S.arte && S.arte.nivel > 30) icone = (arteInfo() || {}).i || "🎨";
  else if (flag("veterano") && guerraAtual && guerraAtual()) icone = "🎖️";
  else if (pandemiaAtiva && pandemiaAtiva()) icone = "😷";
  else if (S.job) icone = "💼";
  else if (S.edu && S.edu.etapa === "superior") icone = "🎓";
  else if (["fund", "medio"].includes(S.edu ? S.edu.etapa : "")) icone = "🎒";
  else if (a <= 3) icone = "🍼";
  else if (a <= 12) icone = "🧒";
  else if (a >= 70) icone = "🧓";
  const legenda = pick([
    `Ano ${S.ano}: ${pick(["a rotina de sempre", "um ano de virada", "ano de chuva e de espera", "ano que passou batido — e deixou saudade"])} em ${S.paisNome}.`,
    `${a} anos: ${pick(["cabeça cheia de planos", "corpo cansado mas presente", "riso fácil, sombra discreta", "olhando o futuro de longe"])} .`,
    `Foto de ${S.ano} — ${S.job ? (S.job.nome || "trabalhando") : S.edu && S.edu.etapa ? "estudando" : "na vida como ela dá"} em ${S.paisNome} ${S.bandeira}.`,
    `Álbum: ${S.ano}. ${pick(["A câmera pegou o dia; a memória pegou o resto.", "Ninguém sabe que está sendo fotografado para a história.", "Esta aqui é a prova de que você estava vivo(a) — e isso já é tudo."])}`
  ]);
  return { ano: S.ano, idade: a, icone, legenda };
}

function fotosTick() {
  S.fotos = S.fotos || [];
  if (S.idade < 2 || S.fotos.some(f => f.ano === S.ano)) return;
  S.fotos.push(fotoDoAno());
}

/* ---------------- ecos dos ancestrais ---------------- */
function ecoAncestralAtivo() {
  return S.avoLegado && S.idade >= 16 && !flag("ecoAncestralFeito");
}

function evGeracoes() {
  if (!ecoAncestralAtivo()) return null;
  if (!chance(0.4)) return null;
  const avo = S.avoLegado;
  const tipo = ri(1, 3);
  if (tipo === 1) {
    /* carta que atravessou gerações */
    const pend = (LEG.cartasPendentes || []);
    if (pend.length) {
      const c = pend.shift();
      save(LEGACY_KEY, LEG);
      flag("ecoAncestralFeito", true);
      S.cartas = S.cartas || [];
      S.cartas.push({ ano: S.ano, idade: S.idade, para: "ancestral", de: c.de || "ancestral", icone: "🫙", texto: c.texto, aberta: false });
      addStat("happy", ri(4, 9));
      return {
        id: "dyn_carta_ancestral_" + S.ano, icone: "🫙", titulo: "A carta que atravessou gerações",
        texto: () => `Numa caixa de sapato velha, atrás de coisas que não são suas, estava uma carta — escrita por <b>${esc(c.de || "alguém da família")}</b>, ${pick(["bisavô", "avo", "tetravô"])} seu/sua, ${pick(["na noite em que partiu", "antes de uma viagem que não voltou", "num ano de seca e de sorte"])} : "${esc(c.texto.slice(0, 200))}…"`,
        opts: [
          { t: "Guardar a carta como relíquia", i: "🕯️", fx: () => { addStat("happy", ri(2, 5)); flag("guardaReliquia", true); log(`🫙 A carta do ancestral ficou guardada entre as suas coisas preciosas. Família não é só sangue — é o que a gente herda sem saber o endereço.`, "love"); return { stats: {} }; } },
          { t: "Responder à carta (para o vento)", i: "🕊️", fx: () => { addStat("happy", ri(3, 7)); addStat("smarts", ri(1, 3)); log(`🕊️ Você escreveu uma resposta e a leu em voz alta num dia de vento. ${pick(["O vento levou — e isso já foi resposta.", "Alguns diálogos só funcionam entre vivos e memórias.", "A carta descansou; você também."])}`, "good"); return { stats: {} }; } }
        ]
      };
    }
  }
  if (tipo === 2) {
    /* sonho com o ancestral */
    flag("ecoAncestralFeito", true);
    addStat("happy", ri(2, 6));
    return {
      id: "dyn_ancestral_sonho_" + S.ano, icone: "🌙", titulo: "O rosto que você não conhece",
      texto: () => `Você sonhou com <b>${esc(nomeCurto({ nome: avo.nome }))}</b> — ${esc(avo.feito || "gente da família")} que viveu ${pick(["uma vida inteira antes da sua", "num país que talvez nem exista mais", "sob regras que você nem imagina"])} . No sonho, a pessoa te olhava como quem confere se você ficou de pé.`,
      opts: [
        { t: "Acordar com gratidão", i: "🙏", fx: () => { S.karma = clamp((S.karma || 50) + 2, 0, 100); log(`🙏 O sonho com o ancestral te deixou em paz — e com uma tarefa silenciosa: continuar a história dele em você.`, "love"); return { stats: {} }; } },
        { t: "Procurar semelhanças no espelho", i: "🪞", chance: () => clamp(0.4 + S.stats.smarts / 300, 0.2, 0.85),
          drama: (ok) => ok ? "🪞 Você encontrou o jeito dele(no) no seu próprio rosto — e riu de alívio." : "🪞 Você procurou o ancestral no espelho e viu só você — o que é, também, herança.",
          fx: () => { addStat("happy", ri(2, 5)); log(`🪞 Semelhança encontrada: ${pick(["o mesmo jeito de olhar para o lado", "a mesma mania de guardar segredo", "a mesma teimosia diante de porta fechada"])} . Família se reconhece menos no nome que no gesto.`, "good"); return { stats: {} }; },
          fail: () => { addStat("happy", -ri(1, 3)); log(`🪞 O espelho devolveu só você — e a sensação foi estranha: herdar é também não repetir.`, "warn"); return { stats: {} }; } }
      ]
    };
  }
  /* tipo 3: comparação de idades com o antepassado */
  flag("ecoAncestralFeito", true);
  const idadeAvo = avo.idadeMorte || ri(20, 80);
  return {
    id: "dyn_ancestral_idade_" + S.ano, icone: "⏳", titulo: "A mesma idade, outro século",
    texto: () => `Você fez ${S.idade}. Em ${S.ano - S.idade + idadeAvo}, <b>${esc(nomeCurto({ nome: avo.nome }))}</b> tinha a sua idade — ${idadeAvo <= 40 ? "e a vida dele(a) ainda estava inteira pela frente" : "e já tinha visto o que você ainda vai ver"} . Duas vidas, a mesma idade, séculos de distância.`,
    opts: [
      { t: "Honrar a memória e seguir", i: "🕯️", fx: () => { addStat("happy", ri(2, 5)); S.karma = clamp((S.karma || 50) + 1, 0, 100); log(`🕯️ Você prestou respeito ao ancestral e seguiu a própria vida — que é a única forma de honra que a memória aceita.`, "love"); return { stats: {} }; } },
      { t: "Superar a história dele", i: "🚀", chance: () => clamp(0.45 + S.stats.smarts / 300, 0.2, 0.9),
        drama: (ok) => ok ? "🚀 Você fez em uma geração o que ele levou a vida inteira para tentar." : "🚀 A comparação pesou: você correu atrás de uma sombra e tropeçou na própria vida.",
        fx: () => { addStat("happy", ri(3, 7)); addStat("smarts", ri(1, 4)); log(`🚀 Você foi além do ancestral: ${pick(["estudou onde ele não pô", "viajou para onde ele só sonhou", "construiu o que ele apenas imaginou"])} . A família te chama de "o/a que fez" — e ele, em algum lugar, aprova.`, "fame"); return { stats: {} }; },
        fail: () => { addStat("happy", -ri(2, 5)); log(`🚀 Correr atrás do ancestral custou caro — e a lição ficou: herança é ponto de partida, não corrida de obstáculo.`, "warn"); return { stats: {} }; } }
    ]
  };
}

PANELS.album = function () {
  const fotos = S.fotos || [];
  const itens = [
    { hint: "O álbum da vida: uma foto por ano, com a legenda que a época mereceu. Guardado para sempre — até para os descendentes lerem." },
    { html: fotos.length
        ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px">${fotos.map(f => `<div style="background:rgba(255,255,255,.05);border-radius:12px;padding:10px;text-align:center"><div style="font-size:30px">${f.icone}</div><div style="font-size:11px;opacity:.7">${f.idade} anos · ${f.ano}</div><div style="font-size:11.5px;margin-top:4px">${esc(f.legenda)}</div></div>`).join("")}</div>`
        : `<div class="empty">O álbum enche sozinho ano após ano — viva e as fotos aparecem.</div>` }
  ];
  return { titulo: "📸 Álbum da vida", sub: `${S.nome} · ${fotos.length} foto(s)`, itens };
};