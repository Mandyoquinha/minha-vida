/* ============================================================
   59. Eventos dinâmicos (NPCs com memória, atrito, social, cidade)
   ============================================================ */
function eventosDinamicosDoAno() {
  const out = [];
  if (!S || S.phase !== "alive") return out;

  /* 0. filhos pedem coisas — e você decide o que cabe no ano */
  if (S.idade >= 20) {
    const filhos = (S.rels || []).filter(x => x.vivo && x.kind === "filho" && x.idade >= 3 && x.idade <= 15);
    if (filhos.length && chance(0.5)) {
      const f = pick(filhos);
      const p = f.nome.split(" ")[0];
      const idadeF = f.idade;
      const pedidos = idadeF < 7
        ? [
            { o: "um brinquedo que vi na vitrine", v: ri(60, 400) * S.custos },
            { o: "dormir na casa do(amigo/a)", v: 0 },
            { o: "ajudar com a lição de casa antes que ele(a) desista", v: 0 }
          ]
        : [
            { o: "ir ao cinema com a turma", v: ri(40, 180) * S.custos },
            { o: "um tênis que é o último modelo", v: ri(250, 1200) * S.custos },
            { o: "festa de aniversário com a sala inteira", v: ri(300, 1500) * S.custos },
            { o: "aula de música ou esporte", v: ri(150, 700) * S.custos }
          ];
      const ped = pick(pedidos);
      out.push({
        id: "dyn_filho_pede", icone: "🧒", titulo: `${p} pediu`,
        texto: () => `${p}, ${idadeF} ano(s), chegou na cozinha com aquela cara de quem já decidiu: "<b>${ped.o}</b>." Você sabe que a resposta ensina tanto quanto o presente.`,
        opts: [
          {
            t: ped.v > 0 ? "Conceder — o pedido vale" : "Conceder de coração", i: "💛",
            fx: () => {
              if (ped.v > 0) { if (!pay(ped.v)) return { stats: { happy: -3 }, text: `💛 Você queria concedir "${ped.o}", mas o mês apertou e teve que explicar que não dá. ${p} entendeu — e guardou a decepção no canto.`, k: "warn" }; }
              f.rel = clamp(f.rel + ri(8, 15), 0, 100); addStat("happy", ri(3, 7));
              return { stats: { happy: ri(2, 5) }, text: ped.v > 0 ? `💛 Você atendeu: "${ped.o}" por ${money(ped.v)}. ${p} comemorou alto — e te deu o abraço de agradecimento que só filho dá.` : `💛 Você atendeu: ${ped.o === "dormir na casa do(amigo/a)" ? `${p} dormiu na casa do amigo(a) e voltou contando mil histórias` : ped.o.includes("lição") ? `você sentou com ${p} até a lição fazer sentido — e ele(a) entendeu` : "a coisa combinada"}. A relação cresceu sem precisar de vitrine.`, k: "love" };
            }
          },
          {
            t: "Negociar: metade agora, promessa depois", i: "🤝", chance: () => clamp(0.5 + (hasTrait("gentil") ? 0.1 : 0) + f.rel / 300, 0.2, 0.9),
            fx: () => {
              if (ped.v > 0) pay(Math.round(ped.v / 2));
              f.rel = clamp(f.rel + ri(3, 8), 0, 100);
              return { stats: { happy: 2 }, text: `🤝 Você negociou com ${p}: "${ped.o}" agora, e a metade depois — combinado. Filho(a) pequeno(a) aprende acordo com acordo.`, k: "good" };
            },
            fail: () => {
              f.rel = clamp(f.rel - ri(4, 9), 0, 100); addStat("happy", -ri(2, 5));
              return { stats: {}, text: `🤝 A negociação virou choro: "<b>você nunca promete nada!</b>" — e ${p} bateu a porta. Você ficou com a promessa pela metade — e a relação também.`, k: "bad" };
            }
          },
          { t: "Dizer não e explicar o porquê", i: "🚪", fx: () => {
              f.rel = clamp(f.rel - ri(3, 7), 0, 100); addStat("happy", -ri(2, 4));
              return { stats: {}, text: `🚪 Você disse não — e explicou, com calma, por que não dá agora. ${p} aceitou meio contra vontade. "Não" explicado também educa.`, k: "warn" };
            } }
        ]
      });
    }
  }

  /* 1. guerra interna — traços em atrito */
  const pares = DATA.tracosEmAtrito(S.tracos || []);
  if (pares.length && chance(0.5)) {
    const p = pick(pares);
    out.push({
      id: "dyn_atrito", min: 8, icone: "⚡", titulo: "Guerra interna",
      texto: () => p.txt + " Dentro de você, as duas partes discutiram o ano inteiro — e agora decidiram discutir alto.",
      opts: [
        {
          t: "Sentar com as duas partes", i: "🧘", chance: () => clamp(0.45 + (S.stats.smarts - 50) / 200, 0.1, 0.9),
          drama: (ok) => ok ? "🧘 As duas metades conversaram — e nenhuma saiu vencedora." : "🧘 A mediação virou mais uma briga.",
          fx: () => ({ stats: { happy: 2, smarts: 1 }, karma: 1, text: "🧘 Você fez as duas metades conversarem. Não resolveu tudo — mas nenhuma ganhou a briga sozinha.", k: "good" }),
          fail: () => ({ stats: { happy: -4 }, text: "🧘 A mediação durou dez minutos e terminou em grito. Você saiu do próprio corpo exausto(a).", k: "bad" })
        },
        {
          t: "Deixar rolar", i: "🌪️", chance: 0.5,
          fx: () => ({ stats: { happy: -3 }, text: "🌪️ As partes brigaram, você assistiu. Teve dia bom e dia em que quis se trancar no quarto.", k: "warn" }),
          fail: () => ({ stats: { happy: -ri(4, 8) }, text: "🌪️ A briga interna ganhou. Você passou semanas se sentindo partido ao meio.", k: "bad" })
        },
        {
          t: "Escolher um lado e ignorar o outro", i: "🎭",
          fx: () => ({
            stats: { happy: -2 }, flags: { atritoAbafado: true },
            text: "🎭 Você abafou uma metade de si. Funciona… por um tempo. A parte silenciosa cobra depois.", k: "warn"
          })
        }
      ]
    });
  }

  /* 2. NPCs com memória: rancor ou favor podem explodir */
  if (S.idade >= 8) {
    const vivos = (S.pessoas || []).filter(x => x.vivo);
    const zangados = vivos.filter(x => x.mem.rancor >= 2);
    if (zangados.length && chance(0.55)) {
      const n = pick(zangados);
      const primeiro = n.nome.split(" ")[0];
      const acao = pick(["espalhou um boato sobre você", "quebrou algo seu e disse que não foi você", "te humilhou na frente de todo mundo", "sumiu com dinheiro que te deve"]);
      out.push({
        id: "dyn_rancor", icone: "😤", titulo: primeiro + " não te perdoou",
        texto: () => `${n.nome} ${acao}. E agora ${n.mem.rancor >= 4 ? "nem quer te ver" : "anda te evitando — ou pior, procurando briga"}.`,
        opts: [
          {
            t: "Conversar a fundo", i: "🗣️", chance: () => clamp(0.35 + S.stats.happy / 250 + (hasTrait("gentil") ? 0.12 : 0), 0.08, 0.9),
            fx: () => { n.mem.rancor = 0; n.mem.favor = 1; return { stats: { happy: 3 }, text: `🤝 Você e ${primeiro} conversaram até o fundo. A mágoa derreteu — e vocês viraram mais próximos.`, k: "good" }; },
            fail: () => ({ stats: { happy: -4 }, text: `😤 ${primeiro} ouviu tudo e respondeu com ainda mais raiva. A trégua virou guerra fria.`, k: "bad" })
          },
          {
            t: "Dar o troco", i: "🥊", chance: () => clamp(0.4 + S.stats.health / 150 + (hasTrait("atrevido") ? 0.1 : 0), 0.1, 0.85),
            fx: () => ({ stats: { happy: 2 }, karma: -ri(2, 5), text: "🥊 Você revidou. A casa toda comentou. Ninguém mexeu com você de novo — mas você perdeu o sono.", k: "warn" }),
            fail: () => ({ stats: { happy: -ri(4, 9), health: -ri(0, 3) }, karma: -ri(1, 4), text: "🥊 Você tentou revidar e levou a melhor resposta. Doeu — e a história piorou.", k: "bad" })
          },
          { t: "Ignorar", i: "🙄", fx: () => ({ stats: { happy: -2 }, text: "🙄 Você decidiu que não vale o tempo. O rancor ficou parado no armário — esperando.", k: "warn" }) }
        ]
      });
    } else {
      const favors = vivos.filter(x => x.mem.favor >= 2);
      if (favors.length && chance(0.4)) {
        const n = pick(favors);
        const primeiro = n.nome.split(" ")[0];
        out.push({
          id: "dyn_favor", icone: "🤝", titulo: primeiro + " lembrou de você",
          texto: () => `${n.nome} (${n.prof}) sempre lembra quando você precisa. Dessa vez apareceu com uma oferta que muda o ano.`,
          opts: [
            {
              t: "Aceitar de coração", i: "🎁",
              fx: () => {
                const preco = ri(300, 4000) * S.custos;
                addMoney(preco);
                return { stats: { happy: 3 }, text: `🎁 ${primeiro} te ajudou com ${money(preco)} e se recusou a receber qualquer coisa de volta. Hoje tem gente boa no mundo.`, k: "good" };
              }
            },
            {
              t: "Dividir a vitória", i: "🍰",
              fx: () => ({ stats: { happy: 4 }, karma: 2, flags: { aliadoFiel: true }, text: `🍰 Você chamou ${primeiro} para comemorar e pagou a conta. Amizade que se rega cresce.`, k: "good" })
            },
            { t: "Fingir que não viu", i: "🙈", fx: () => ({ karma: -ri(2, 4), stats: { happy: -3 }, text: "🙈 Você ignorou a mão estendida. A oferta acabou — e junto foi a confiança.", k: "bad" }) }
          ]
        });
      }
    }
  }

  /* 3. inimigos declarados */
  if (S.idade >= 10) {
    const inim = (S.rels || []).filter(r => r.vivo && r.kind === "inimigo");
    if (inim.length && chance(0.35)) {
      const r = pick(inim);
      const primeiro = r.nome.split(" ")[0];
      out.push({
        id: "dyn_inimigo", icone: "😈", titulo: "Um inimigo declara",
        texto: () => `${r.nome} te encontrou sozinho(a) e soltou: "A gente tem que resolver isso."`,
        opts: [
          {
            t: "Pedir paz", i: "🕊️", chance: () => clamp(0.3 + S.karma / 200 + (hasTrait("gentil") ? 0.15 : 0), 0.08, 0.85),
            fx: () => { r.rel = clamp(r.rel + 10, 0, 100); r.kind = "conhecido"; r.rotulo = "Conhecido(a)"; return { stats: { happy: 2 }, karma: 2, text: `🕊️ Sua humildade desarmou ${primeiro}. A inimizade virou um respeito meio torto.`, k: "good" }; },
            fail: () => ({ stats: { happy: -4 }, text: `🕊️ ${primeiro} riu da sua oferta de paz. Agora é oficial: vocês são inimigos de verdade.`, k: "bad" })
          },
          {
            t: "Resolver na raça", i: "💪", chance: () => clamp(0.4 + S.stats.health / 150, 0.1, 0.85),
            fx: () => ({ stats: { happy: 3 }, karma: -3, text: "💪 Você ganhou o confronto. Todo mundo comentou por semanas.", k: "warn" }),
            fail: () => ({ stats: { happy: -ri(4, 8), health: -ri(1, 3) }, text: "💪 Deu errado e doeu. Você voltou para casa com o orgulho no chão.", k: "bad" })
          },
          { t: "Contar para alguém", i: "📢", fx: () => ({ stats: { happy: -1 }, text: "📢 Você pediu ajuda. A história cresceu — e agora todo mundo sabe que você foi ameaçado(a).", k: "warn" }) }
        ]
      });
    }
  }

  /* 4. rede social */
  if (S.idade >= 13 && S.social) {
    const posts = (S.social.posts || []).slice(-3);
    if (posts.length && chance(0.3)) {
      const ultimo = posts[posts.length - 1];
      out.push({
        id: "dyn_social", icone: "📱", titulo: "Seu post repercutiu",
        texto: () => `Seu post "${ultimo.t}" repercutiu entre os conhecidos. A caixa de comentários está pegando fogo.`,
        opts: [
          {
            t: "Entrar na roda de comentários", i: "💬",
            fx: () => { S.social.seguidores = clamp(S.social.seguidores + ri(5, 40), 0, 99999999); return { stats: { happy: 2 }, text: "💬 Você respondeu todo mundo. Cansativo — mas você fez mais gente.", k: "good" }; }
          },
          {
            t: "Postar uma polêmica de propósito", i: "🔥", chance: () => clamp(0.4 + (hasTrait("carisma") ? 0.1 : 0), 0.1, 0.9),
            fx: () => ({ fame: 2, stats: { happy: 3 }, text: "🔥 A polêmica rendeu. Metade te ama, a outra metade te desbloqueou — e os números subiram.", k: "warn" }),
            fail: () => ({ stats: { happy: -ri(3, 6) }, fame: -1, text: "🔥 Deu errado: a polêmica virou cancelamento leve. Você apagou e fingiu que nunca existiu.", k: "bad" })
          },
          { t: "Desligar o celular por uma semana", i: "📵", fx: () => ({ stats: { happy: 3 }, text: "📵 Uma semana sem rede social. O mundo continuou girando — e você respirou.", k: "good" }) }
        ]
      });
    }
    for (const m of [100, 1000, 10000, 100000]) {
      if (S.social.seguidores >= m && !flag("ev_dyn_marco_" + m)) {
        out.push({
          id: "dyn_marco_" + m, icone: "🏅", titulo: "Marco na rede social", once: true,
          texto: () => `Você atingiu ${m.toLocaleString("pt-BR")} seguidores. Alguém te reconheceu na rua e pediu foto.`,
          opts: [
            { t: "Posar para a foto", i: "📸", fx: () => ({ fame: m >= 1000 ? 2 : 1, stats: { happy: 2 }, text: "📸 Foto com fã. A legenda sozinha já valeu o dia.", k: "good" }) },
            {
              t: "Fazer discurso motivacional", i: "🎤", chance: () => clamp(0.5 + (hasTrait("carisma") ? 0.1 : 0), 0.15, 0.92),
              fx: () => ({ fame: 3, stats: { happy: 4 }, text: "🎤 Seu discurso motivacional explodiu. Você virou referência no seu nicho.", k: "good" }),
              fail: () => ({ stats: { happy: -3 }, text: "🎤 O discurso travou no meio. O vídeo vazou. Constrangedor — mas rendeu likes.", k: "warn" })
            }
          ]
        });
        break;
      }
    }
  }

  /* 5. sabor da cidade */
  if (S.cidade && S.idade >= 10 && chance(0.35)) {
    const c = S.cidade;
    const ideias = [
      {
        icone: "🎪", titulo: "Festival em " + c.nome,
        texto: c.nome + " está em festa: comida na rua, música alta e a cidade inteira dormindo menos essa semana.",
        opts: [
          { t: "Ir com tudo", i: "🕺", fx: () => ({ stats: { happy: ri(3, 7) }, text: "🕺 Você dançou até o pé doer. " + c.nome + " entrou para o seu coração.", k: "good" }) },
          { t: "Ficar em casa quieto", i: "🏠", fx: () => ({ stats: { happy: 1 }, text: "🏠 Você deixou a festa pros outros. Noite silenciosa também vale.", k: "warn" }) }
        ]
      },
      {
        icone: "🚧", titulo: "Obras eternas em " + c.nome,
        texto: "A prefeitura escavou a rua principal de " + c.nome + " e esqueceu de tapar. O trânsito virou esporte radical.",
        opts: [
          { t: "Reclamar na ouvidoria", i: "📝", fx: () => ({ stats: { happy: 1, smarts: 1 }, text: "📝 Você registrou a reclamação. Resposta automática em 30 dias. Você já desistiu.", k: "warn" }) },
          { t: "Aceitar o caos", i: "🧘", fx: () => ({ stats: { happy: -2 }, text: "🧘 Você chegou atrasado em tudo por um mês. A calma foi embora junto.", k: "bad" }) }
        ]
      },
      {
        icone: "🌳", titulo: "Nova praça em " + c.nome,
        texto: c.nome + " inaugurou uma praça nova. Banco de cimento gelado e fila de espera no escorregador — valeu a pena.",
        opts: [
          { t: "Levar alguém", i: "❤️", exige: { par: true }, fx: () => ({ stats: { happy: ri(3, 6) }, text: "❤️ Passeio na praça nova. Simples, barato e inesquecível.", k: "good" }) },
          { t: "Ir sozinho(a) com um livro", i: "📖", fx: () => ({ stats: { happy: 2, smarts: 2 }, text: "📖 Uma tarde lenta lendo na praça. Não há pedido melhor.", k: "good" }) }
        ]
      }
    ];
    const e = pick(ideias);
    out.push({ id: "dyn_cidade", icone: e.icone, titulo: e.titulo, texto: e.texto, opts: e.opts });
  }

  /* 6. encontro aleatório com estranho */
  if (S.idade >= 12 && !out.length && chance(0.25)) {
    const locais = ["no ponto de ônibus", "na fila do mercado", "na farmácia", "esperando o médico", "no estacionamento"];
    out.push({
      id: "dyn_estranho", icone: "👋", titulo: "Uma conversa do nada",
      texto: () => `Você puxou assunto com um desconhecido ${pick(locais)}. A conversa rendeu — e a pessoa parece confiável.`,
      opts: [
        {
          t: "Trocar contato", i: "📇", chance: () => clamp(0.5 + (hasTrait("carisma") ? 0.1 : 0), 0.15, 0.92),
          fx: () => { const r = novoAmigo(); S.rels.push(r); return { stats: { happy: 2 }, text: `📇 ${r.nome} virou contato salvo. Às vezes o mundo é menor do que parece.`, k: "good" }; },
          fail: () => ({ stats: { happy: -1 }, text: "📇 A pessoa desviou o olhar e mudou de assunto. Sem contato.", k: "warn" })
        },
        { t: "Só conversar mesmo", i: "☕", fx: () => ({ stats: { happy: ri(1, 4) }, text: "☕ Dez minutos de conversa honesta com quem não te deve nada. Surpreendentemente bom.", k: "good" }) }
      ]
    });
  }

  return out.slice(0, 2);
}