/* ============================================================
   49. Painel: Rede social
   ============================================================ */
function conhecidosDoS() {
  const rels = (S.rels || []).filter(r => r.vivo && r.kind !== "pet" && r.kind !== "inimigo");
  const npcs = (S.pessoas || []).filter(p => p.vivo);
  return { rels, npcs };
}

function comentarioLocal(post) {
  const { rels, npcs } = conhecidosDoS();
  const pool = [...rels, ...npcs];
  if (!pool.length) return { n: "Alguém qualquer", t: pick(["primeiro!", "que post 🙌", "tô por dentro dessa"]) };
  const autor = pick(pool);
  const nome = (autor.nome || "?").split(" ")[0];
  const ehNpc = !!autor.tag;
  const traco = ehNpc && autor.traco ? (DATA.traits.find(t => t.k === autor.traco) || {}).nome : null;
  const prox = autor.kind === "par" || autor.rel >= 70;
  const templates = [];
  if (prox) templates.push(
    `Orgulhoso(a) de você, ${nome}! ❤️`,
    `Eu que estava junto dessa época 😄`,
    `Manda o link que compartilhei com a família inteira`
  );
  else if (traco === "Timido" || traco === "Sonhador") templates.push(
    `não sabia o que comentar então só vou curtir mesmo 🫣`,
    `li três vezes e ainda achei bonito`
  );
  else if (traco === "Rebelde" || traco === "Atrevido") templates.push(
    `polêmico mas eu concordo 🙃`,
    `por fim alguém falou o que todos pensam`
  );
  else if (traco === "Competitivo") templates.push(
    `aposte que o próximo post bate esse`,
    `meu último post teve mais curtidas, só pra constar 🏆`
  );
  else templates.push(
    `haha ${pick(["boa", "verdade", "exatamente isso"])}`,
    `salvei pra ler de novo depois`,
    `kkkkk como você faz`,
    `tô junto e faço questão`
  );
  if (chance(0.15)) templates.push(`não sei se isso é bom ou ruim, mas comentar é comentar`);
  return { n: nome, t: pick(templates) };
}

async function comentariosIA(post) {
  const c = aiCfg();
  const r = await fetch(c.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + c.key },
    body: JSON.stringify({
      model: c.model || "gemini-3.5-flash-lite",
      messages: [
        { role: "system", content: "Você é um gerador de comentários de rede social em português do Brasil. Responda SOMENTE com JSON válido: {\"comentarios\":[{\"nome\":\"nome curto\",\"texto\":\"comentário de até 12 palavras\"}]}. Gere 2 a 4 comentários realistas e variados (amigos, conhecidos, um troll leve). Nomes fictícios brasileiros ou do país do usuário. Sem markdown." },
        { role: "user", content: `O usuário ${S.nome}, ${S.idade} anos, tem ${S.social.seguidores} seguidores e postou: "${post.t}". Gere os comentários.` }
      ],
      temperature: 1.0
    })
  });
  if (!r.ok) throw new Error("HTTP " + r.status);
  const j = await r.json();
  const txt = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || "";
  const m = txt.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("sem JSON");
  const parsed = JSON.parse(m[0]);
  if (!parsed || !Array.isArray(parsed.comentarios) || !parsed.comentarios.length) throw new Error("sem comentários");
  return parsed.comentarios.slice(0, 4).map(x => ({ n: esc(String(x.nome || "?").slice(0, 24)), t: esc(String(x.texto || "").slice(0, 120)) }));
}

function postarNoSocial() {
  const inp = $("#postTxt");
  const texto = inp ? inp.value.trim() : "";
  if (!texto) { UI.toast("Escreva algo primeiro."); return; }
  const nRep = S.repAno["postar"] || 0;
  if (nRep >= 4) { UI.toast("Já postou 4 vezes neste ano. Deixe a rede respirar."); return; }
  const post = { t: texto.slice(0, 200), ano: S.ano, idade: S.idade, likes: ri(0, 12), comentarios: [], hater: chance(0.18) };
  for (let i = 0; i < ri(1, 3); i++) post.comentarios.push(comentarioLocal(post));
  if (post.hater) post.comentarios.push({ n: "Anônimo bravo", t: pick(["isso aí só reforça o estereótipo", "apaga isso kkkkk", "ninguém pediu sua opinião"]) });
  S.social.posts.push(post);
  if (S.social.posts.length > 40) S.social.posts.splice(0, S.social.posts.length - 40);
  S.repAno["postar"] = nRep + 1;
  S.social.ultimoPost = S.ano;
  const ganho = Math.max(0, Math.round((5 + S.stats.looks / 15 + (hasTrait("carisma") ? 4 : 0)) / (1 + 0.5 * nRep)));
  S.social.seguidores += ganho;
  addStat("happy", Math.max(1, Math.round(ri(2, 5) / (1 + 0.4 * nRep))));
  log(`📱 Você postou: "${esc(post.t)}" — <b>+${ganho}</b> seguidores.`, "good");
  UI.toast("📱 Postou! Comentários chegando…");
  UI.refresh(); persist();
  if (aiAtiva()) {
    comentariosIA(post).then(cs => { post.comentarios = cs; UI.refresh(); })
      .catch(() => { });
  }
}

PANELS.social = function () {
  const itens = [];
  const so = S.social;
  const nRep = S.repAno["postar"] || 0;

  if (!socialDisponivel()) return { titulo: "📱 Social", sub: `${S.paisNome} · ${S.ano}`, itens: [
    { hint: `🚫 <b>Rede social ainda não existe.</b> Estamos em ${S.ano} — as primeiras redes (Friendster, Orkut, Facebook) só nascem a partir de ${DATA.tecnologia.redeSocial}, e vídeo online a partir de ${DATA.tecnologia.video}. Viva offline: também isso é época.` },
    { hint: `📅 Linha do tempo da tecnologia no jogo: internet <b>${DATA.tecnologia.internet}</b> · redes sociais <b>${DATA.tecnologia.redeSocial}</b> · vídeo <b>${DATA.tecnologia.video}</b> · smartphones <b>${DATA.tecnologia.smartphone}</b> · vídeos curtos <b>${DATA.tecnologia.tiktok}</b>.` }
  ] };

  itens.push({ html: `<div class="card" style="display:flex;flex-direction:column;gap:8px">
    <div style="font-size:13px">👥 <b>${so.seguidores.toLocaleString("pt-BR")}</b> seguidores · 📝 ${so.posts.length} posts</div>
    <textarea id="postTxt" rows="3" maxlength="200" placeholder="O que está acontecendo na sua vida?" style="width:100%;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--card-2);color:var(--ink-1);font-size:13px;resize:vertical"></textarea>
  </div>` });
  itens.push({
    i: "📮", t: "Postar", s: nRep ? `Já postou ${nRep}x este ano (efeitos diminuem)` : "Receba comentários de amigos e NPCs",
    r: nRep >= 4 ? "limite do ano" : `${4 - nRep} restante(s)`,
    disabled: S.idade < 13 || nRep >= 4,
    on: postarNoSocial
  });
  if (S.idade < 13) itens.push({ hint: "🔒 A rede social abre aos 13 anos." });
  else if (!aiAtiva()) itens.push({ hint: "💡 Os comentários vêm do narrador local. Configure uma IA na aba <b>Outros → 🤖 Narrador de IA</b> para comentários gerados por IA de verdade." });

  itens.push({ sec: "🕰️ Publicações" });
  if (!so.posts.length) itens.push({ hint: "Você ainda não postou nada. Escreva acima e veja a rede reagir." });
  const recentes = so.posts.slice(-8).reverse();
  for (const p of recentes) {
    itens.push({
      html: `<div class="card" style="display:flex;flex-direction:column;gap:6px">
        <div style="font-size:13px;line-height:1.4">"${esc(p.t)}"</div>
        <div style="font-size:11px;opacity:.6">📅 ${p.ano} · ${p.idade} anos · ❤️ ${p.likes} curtidas</div>
        ${p.comentarios.length ? `<div style="display:flex;flex-direction:column;gap:4px;margin-top:2px">${p.comentarios.map(c => `<div style="font-size:12px;background:var(--card-2);border-radius:8px;padding:6px 8px"><b>${esc(c.n)}</b>: ${esc(c.t)}</div>`).join("")}</div>` : ""}
      </div>`
    });
    itens.push({
      i: "❤️", t: `Curtir e comentar "${p.t.slice(0, 24)}…"`, s: "Puxe papo nos comentários", r: "1x/ano",
      disabled: !!ago("socialP" + p.ano + "_" + p.idade),
      on: () => {
        spend("socialP" + p.ano + "_" + p.idade);
        const c = comentarioLocal(p);
        p.comentarios.push(c);
        p.likes += ri(1, 6);
        p.comentarios = p.comentarios.slice(-6);
        S.social.seguidores += ri(0, 8);
        addStat("happy", ri(1, 3));
        log(`💬 ${c.n} comentou no seu post: "${esc(c.t)}"`, "good");
        UI.refresh(); persist();
      }
    });
  }
  return { titulo: "📱 Rede social", sub: `${so.seguidores.toLocaleString("pt-BR")} seguidores · posts podem repetir até 4x/ano`, itens };
};