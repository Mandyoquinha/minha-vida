/* ============================================================
   75. Relações profundas: aniversários de quem você ama, brigas
   grandes que testam o vínculo, reconciliações com o passado e os
   pedidos que um relacionamento faz ao longo dos anos.
   ============================================================ */

/* ---------------- aniversários das pessoas próximas ---------------- */
function evAniversario() {
  if (S.idade < 6 || !chance(0.4)) return null;
  const alvos = (S.rels || []).filter(r => r.vivo && (r.rel || 0) >= 25 &&
    ["par", "mae", "pai", "filho", "filha", "amigo", "amiga", "irma", "irmao", "avó", "avô", "neto", "neta"].includes(r.kind));
  if (!alvos.length) return null;
  /* evita repetir o mesmo aniversariante no mesmo ano */
  const pendentes = alvos.filter(r => !flag("aniv_" + r.key + "_" + S.ano));
  if (!pendentes.length) return null;
  const r = pick(pendentes);
  flag("aniv_" + r.key + "_" + S.ano, true);
  const nm = nomeCurto(r);
  const novoAno = (r.idade || 0) + 1;
  return {
    id: "dyn_aniv_" + r.key + "_" + S.ano, icone: "🎂", titulo: "Aniversário de " + nm,
    texto: () => `É aniversário de <b>${esc(nm)}</b> — ${esc(r.rotulo || r.kind)} agora faz ${novoAno} anos. ${r.kind === "par" ? "O casal que você constrói celebra a própria data." : r.kind === "filho" || r.kind === "filha" ? "Seu filho(a) cresceu mais um ano — e você lembra do dia em que chegou." : "Data que a família lembra — ou deveria lembrar."}`,
    opts: [
      { t: "Comprar um presente caprichado", i: "🎁", fx: () => {
          const v = Math.round(ri(80, 2500) * S.custos * ((r.rel || 50) / 60));
          const pagou = pay(v);
          if (pagou) { r.rel = clamp((r.rel || 50) + ri(6, 14), 0, 100); addStat("happy", ri(3, 8)); }
          else { addStat("happy", -ri(1, 4)); }
          log(`🎂 Aniversário de ${esc(nm)}: ${pagou ? `presente de ${money(v)} e um abraço que valeu o preço` : "sem orçamento para presente — mas presença sem troféu também celebra"} . ${pick(["Data lembrada é vínculo regado.", "Aniversário é a prova anual de que a pessoa importa."])}`, "love");
          return { stats: {} };
        } },
      { t: "Cozinhar a comida favorita da pessoa", i: "🍲", fx: () => {
          r.rel = clamp((r.rel || 50) + ri(5, 12), 0, 100);
          addStat("happy", ri(4, 9));
          log(`🍲 Você cozinhou a comida favorita de ${esc(nm)}: ${pick(["receita de família passada adiante", "prato que queimou um pouco — e ninguém reclamou", "jantar servido à mão com o cheiro de casa"])} . Comida é amor com sabor.`, "love");
          return { stats: {} };
        } },
      { t: "Ligar só para dizer que lembra", i: "📞", fx: () => {
          r.rel = clamp((r.rel || 50) + ri(3, 8), 0, 100);
          addStat("happy", ri(2, 6));
          log(`📞 Você ligou para ${esc(nm)} só para dizer feliz aniversário. ${pick(["A voz do outro lado ficou mais leve.", "Ligar de graça vale mais que presente caro."])}`, "love");
          return { stats: {} };
        } },
      { t: "Esquecer — a data sumiu da cabeça", i: "🙈", fx: () => {
          r.rel = clamp((r.rel || 50) - ri(4, 10), 0, 100);
          addStat("happy", -ri(2, 6));
          registrarEco("🎂", "esqueceu o aniversário de " + nm + " em " + S.ano, "ruim");
          log(`🎂 O aniversário de ${esc(nm)} passou em branco. ${pick(["Data esquecida é rachadura silenciosa.", "Tem lembrança que só volta em forma de culpa."])}`, "warn");
          return { stats: {} };
        } }
    ]
  };
}

/* ---------------- briga grande com o parceiro ---------------- */
function evBrigaGrande() {
  const par = (S.rels || []).find(r => r.vivo && r.kind === "par");
  if (!par || (par.rel || 0) >= 55 || S.idade < 18 || !chance(0.15)) return null;
  const nm = nomeCurto(par);
  return {
    id: "dyn_briga_" + S.ano, icone: "⚡", titulo: "A grande briga com " + nm,
    texto: () => `A briga desta vez não foi conversa — foi ${pick(["grito que atravessou a parede", "silêncio de dias", "palavra dita que não volta atrás", "porta batida que tremeu a casa"])} . "A gente precisa resolver isso", disse ${esc(nm)} — e era verdade.`,
    opts: [
      { t: "Sentar e conversar até o fim", i: "🗣️", chance: () => clamp(0.35 + (par.rel || 50) / 200 + S.stats.smarts / 400, 0.2, 0.85),
        drama: (ok) => ok ? "🗣️ A conversa foi dura — e honesta. De outro lado da mesa, o vínculo ficou mais forte do que antes." : "🗣️ Vocês se ouviram, mas não se entenderam. Ainda.",
        fx: () => {
            par.rel = clamp((par.rel || 50) + ri(8, 16), 0, 100);
            addStat("happy", ri(3, 8)); addStat("smarts", ri(1, 3));
            log(`🗣️ Você e ${esc(nm)} conversaram até o fim: ${pick(["cada lado ouviu o outro sem interromper", "choro compartilhado que limpa", "acordo honesto de tentar de novo"])} . Briga resolvida é cimento novo.`, "love");
            return { stats: {} };
          },
        fail: () => {
            par.rel = clamp((par.rel || 50) - ri(2, 6), 0, 100);
            addStat("happy", -ri(3, 7));
            log(`🗣️ A conversa não foi até o fim. ${pick(["Ficou a metade não dita.", "Tem briga que só o tempo resolve — se é que resolve."])}`, "bad");
            return { stats: {} };
          } },
      { t: "Dar dias de espaço para cada um", i: "🚪", fx: () => {
          par.rel = clamp((par.rel || 50) + ri(1, 5), 0, 100);
          addStat("happy", ri(1, 4));
          log(`🚪 Você deu dias de espaço. ${pick(["O silêncio curou — ou apenas adiou.", "Distância curta é remédio; longa é doença."])}`, "warn");
          return { stats: {} };
        } },
      { t: "Buscar ajuda de um profissional", i: "🛋️", fx: () => {
          const v = Math.round(ri(150, 1200) * S.custos);
          pay(v);
          if (chance(0.55 + (par.rel || 50) / 300)) {
            par.rel = clamp((par.rel || 50) + ri(10, 20), 0, 100);
            addStat("happy", ri(4, 9));
            log(`🛋️ A terapia de casal destravou o que vocês não destravam sozinhos: ${pick(["palavras que travavam na garganta", "hábitos que viravam ferida", "medo antigo que explicava tudo"])} . Casal que busca ajuda não está em crise — está em obra.`, "love");
          } else {
            addStat("happy", -ri(2, 5));
            log(`🛋️ A tentativa de terapia não decolou desta vez. ${pick(["Nenhum profissional abre porta que não quer ser aberta.", "Voltará quando os dois quiserem."])}`, "warn");
          }
          return { stats: {} };
        } }
    ]
  };
}

/* ---------------- reconciliação com o passado ---------------- */
function evReconciliacao() {
  if (S.idade < 20 || !chance(0.12)) return null;
  const alvos = (S.rels || []).filter(r => r.vivo && (r.kind === "ex" || r.kind === "inimigo") && (r.rel || 0) < 60);
  if (!alvos.length) return null;
  const r = pick(alvos);
  const nm = nomeCurto(r);
  const tipo = r.kind === "ex" ? "ex" : "inimigo";
  return {
    id: "dyn_rec_" + r.key + "_" + S.ano, icone: tipo === "ex" ? "💌" : "🤝", titulo: "Encontro com " + nm,
    texto: () => `Você encontrou <b>${esc(nm)}</b> ${tipo === "ex" ? "— o amor que virou história —" : "— a pessoa com quem não fez as pazes —"} em ${pick(["um lugar inesperado", "uma festa onde ambos foram por motivo diferente", "a fila do mesmo mercado", "um funeral comum de conhecido"])} . O olhar de reconhecimento foi o de sempre.`,
    opts: [
      { t: "Puxar conversa e tentar de novo", i: "💬", chance: () => clamp(0.25 + (S.karma || 50) / 250 + (r.rel || 20) / 250, 0.1, 0.7),
        drama: (ok) => ok ? "💬 A conversa fluiu como se o tempo nunca tivesse existido." : "💬 A conversa foi educada — e nada mais.",
        fx: () => {
            r.rel = clamp((r.rel || 20) + ri(15, 30), 0, 100);
            addStat("happy", ri(4, 10)); S.karma = clamp((S.karma || 50) + 2, 0, 100);
            log(`💬 Você e ${esc(nm)} se reconciliaram: ${pick(["um café que virou conversa de duas horas", "abraço que desarmou anos", "desculpa dita sem orgulho — e ouvida sem defesa"])} . Reconciliação é a prova de que gente muda.`, "love");
            return { stats: {} };
          },
        fail: () => {
            addStat("happy", -ri(2, 6));
            log(`💬 A tentativa de conversa com ${esc(nm)} não colou. ${pick(["Tempo não apaga tudo — só embranquece.", "Tem porta que bate de novo do outro lado."])}`, "warn");
            return { stats: {} };
          } },
      { t: "Pedir desculpas de verdade", i: "🙇", chance: () => clamp(0.2 + (S.karma || 50) / 200, 0.1, 0.6),
        drama: (ok) => ok ? "🙇 A desculpa foi aceita — sem festa, mas sem ferida nova." : "🙇 A desculpa ficou no ar, sem resposta.",
        fx: () => {
            r.rel = clamp((r.rel || 20) + ri(10, 25), 0, 100);
            S.karma = clamp((S.karma || 50) + 4, 0, 100);
            addStat("happy", ri(3, 8));
            log(`🙇 Você pediu desculpas a ${esc(nm)}: ${pick(["palavra por palavra, sem 'mas'", "carta escrita à mão", "desculpa cara — e dita na cara"])} . Arrependimento dito em voz alta é o único que curva o orgulho.`, "good");
            return { stats: {} };
          },
        fail: () => {
            addStat("happy", -ri(1, 5));
            log(`🙇 A desculpa a ${esc(nm)} não foi recebida. ${pick(["Alguma ferida precisa de mais que palavras.", "Desculpa recusada também ensina."])}`, "warn");
            return { stats: {} };
          } },
      { t: "Sair de cabeça erguida", i: "🚶", fx: () => {
          addStat("happy", ri(1, 4)); addStat("smarts", ri(1, 3));
          log(`🚶 Você saiu de frente, sem fingir que não viu. ${pick(["Tem encontro que só serve para confirmar distância.", "Maturidade às vezes é não reaproximar."])}`, "warn");
          return { stats: {} };
        } }
    ]
  };
}

/* ---------------- pedidos que o relacionamento faz ---------------- */
function evPedidoDoPar() {
  const par = (S.rels || []).find(r => r.vivo && r.kind === "par" && (r.rel || 0) >= 45);
  if (!par || S.idade < 20 || !chance(0.12)) return null;
  const nm = nomeCurto(par);
  const filhos = (S.rels || []).filter(r => r.vivo && r.kind === "filho").length;
  const pedidos = [];
  pedidos.push({
    i: "🏡", t: "Pedido de mudança de casa",
    texto: () => `${esc(nm)} quer mudar de casa: ${pick(["um lugar maior para a família", "mais perto do trabalho", "com quintal para as crianças", "menor, mais barato, mais sossegado"])} . "Ou a gente muda junto, ou a gente se perde", disse.`,
    fx: () => {
      const v = Math.round(ri(5000, 80000) * S.custos);
      return {
        opts: [
          { t: "Juntar o dinheiro e mudar junto", i: "🔑", fx: () => {
              if (pay(v)) {
                par.rel = clamp((par.rel || 50) + ri(8, 15), 0, 100);
                addStat("happy", ri(6, 12));
                log(`🏡 Vocês mudaram de casa por ${money(v)}: ${pick(["caixas empilhadas e promessa nova", "chave girando na fechadura nova", "primeiro jantar no chão, sem sofá"])} . Casa nova é começo partilhado.`, "love");
              } else {
                addStat("happy", -ri(3, 7));
                log(`🏡 O dinheiro da mudança não fechou — e ${esc(nm)} ficou com a mudança na gaveta. ${pick(["Plano sem orçamento vira frustração.", "Casa é sonho que cobra aluguel."])}`, "warn");
              }
              return { stats: {} };
            } },
          { t: "Manter a casa de sempre", i: "🏠", fx: () => {
              par.rel = clamp((par.rel || 50) - ri(2, 6), 0, 100);
              addStat("happy", ri(0, 3));
              log(`🏠 Vocês ficaram na casa de sempre. ${pick(["Raiz também é valor — mas nem sempre é o dos dois.", "Casa igual, desejo diferente."])}`, "warn");
              return { stats: {} };
            } }
        ]
      };
    }
  });
  if (!filhos) {
    pedidos.push({
      i: "👶", t: "Pedido de filho",
      texto: () => `${esc(nm)} quer que vocês tenham um filho: "É a nossa hora", disse ${pick(["com o olho no olho", "num jantar tranquilo", "segurando as suas mãos"])} . A pergunta maior da vida chegou em forma de pedido.`,
      fx: () => ({
        opts: [
          { t: "Dizer sim com o coração", i: "💞", fx: () => {
              addStat("happy", ri(6, 12));
              par.meta.quiseramFilho = true;
              log(`💞 Vocês decidiram tentar: ${pick(["um sim que mudou a vida", "consulta médica e expectativa", "contar para a família em jantar grande"])} . Filho é projeto que não tem manual.`, "love");
              return { stats: {} };
            } },
          { t: "Ainda não — explicar com honestidade", i: "🗣️", fx: () => {
              par.rel = clamp((par.rel || 50) - ri(3, 8), 0, 100);
              addStat("happy", -ri(1, 5));
              log(`🗣️ Você disse que ainda não — com honestidade e medo. ${pick(["A resposta ficou no ar por dias.", "Honestidade nem sempre aprova, mas sempre limpa."])}`, "warn");
              return { stats: {} };
            } }
        ]
      })
    });
  }
  pedidos.push({
    i: "✈️", t: "Pedido de viagem a dois",
    texto: () => `${esc(nm)} quer uma viagem só dos dois: ${pick(["praia sem pressa", "cidade que nunca foi visitada", "casa no mato sem sinal de celular"])} . "Precisamos de nós dois sem rotina", disse.`,
    fx: () => ({
      opts: [
        { t: "Marcar a viagem dos sonhos", i: "🧳", fx: () => {
            const v = Math.round(ri(800, 15000) * S.custos);
            if (pay(v)) {
              par.rel = clamp((par.rel || 50) + ri(8, 16), 0, 100);
              addStat("happy", ri(7, 14));
              log(`✈️ Vocês viajaram por ${money(v)}: ${pick(["dias sem relógio", "comida estranha e boa", "foto que virou a mais usada do portfólio"])} . Viagem a dois é casamento de férias — e volta casa diferente.`, "love");
            } else {
              addStat("happy", -ri(2, 6));
              log(`✈️ A viagem ficou no orçamento — e no desejo. ${pick(["Sonho adiado também pesa.", "Plano sem saldo vira conversa."])}`, "warn");
            }
            return { stats: {} };
          } },
          { t: "Prometer que será no ano que vem", i: "📅", fx: () => {
              par.rel = clamp((par.rel || 50) - ri(1, 4), 0, 100);
              addStat("happy", ri(0, 3));
              log(`📅 A viagem foi prometida para o ano que vem. ${pick(["Promessa de viagem envelhece como promessa de segunda-feira.", "Futuro prometido é dívida de carinho."])}`, "warn");
              return { stats: {} };
            } }
      ]
    })
  });
  const p = pick(pedidos);
  const inner = p.fx();
  return {
    id: "dyn_pedido_" + S.ano + "_" + p.i, icone: p.i, titulo: p.t,
    texto: () => p.texto(),
    opts: inner.opts
  };
}

function evRelacoesProfundas() {
  return evAniversario() || evBrigaGrande() || evReconciliacao() || evPedidoDoPar();
}