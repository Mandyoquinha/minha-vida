/* ============================================================
   18. Telas: menu, criação, morte, faixas, registro
   ============================================================ */
UI.confirm = function (titulo, corpo, onOk, rotulo) {
  const ov = this.els.overlay;
  this.dialog = true;
  ov.classList.add("on");
  ov.innerHTML = `<div class="veil"></div><div class="event">
    <div class="ebanner"><span class="eemoji">❓</span><h3>${titulo}</h3><div class="tagline">Tem certeza?</div></div>
    <div class="ebody"><div>${corpo}</div></div>
    <div class="efoot btnrow"><button class="btn wide" id="cnNo">Cancelar</button>
    <button class="btn primary wide" id="cnOk">${rotulo || "Confirmar"}</button></div></div>`;
  $("#cnNo", ov).addEventListener("click", () => { if (this.openTab) this.sheet(this.openTab); else this.closeEvent(); });
  $("#cnOk", ov).addEventListener("click", () => { this.closeEvent(); onOk(); this.renderAll(); persist(); });
};

UI.go = function (tab, ctx) { this.ctx = ctx; this.sheet(tab); };

UI.menu = function () {
  const itens = [
    { i: "🏠", t: "Voltar para a vida", on: () => this.hideScreen() },
    { i: "💾", t: "Salvar progresso", s: "Guarda a vida atual neste navegador", on: () => { persist(); this.toast("💾 Progresso salvo."); } },
    { i: "📊", t: "Prontuário da vida atual", on: () => { this.hideScreen(); this.sheet("pront"); } },
    { i: "🎗️", t: "Faixas conquistadas", s: `${(LEG.unlocked || []).length}/${(DATA.faixas || []).length}`, on: () => this.faixas() },
    { i: "⚰️", t: "Vidas anteriores", s: `${LEG.lives.length}`, on: () => this.vidas() },
    { i: "📖", t: "Como jogar", on: () => this.comoJogar() },
    { i: "🔄", t: "Começar outra vida", s: "A atual é salva no registro", on: () => this.confirm("Começar outra vida?", "A vida atual vai para o arquivo de vidas anteriores.", () => { arquivarViva(); this.hideScreen(); this.create(); }) },
    { i: "🖥️", t: "Modo tela cheia", on: () => { const el = document.documentElement; if (!document.fullscreenElement) el.requestFullscreen && el.requestFullscreen(); else document.exitFullscreen(); } }
  ];
  this.show(`<div class="sec" style="margin-top:6px">Menu</div>`, "");
  this.fillItems($("#scrBody"), itens);
};

UI.title = function () {
  const sv = load(SAVE_KEY);
  const tem = !!sv;
  const itens = [
    { i: "▶️", t: "Continuar", s: tem ? (sv.phase === "alive" ? `Retomar ${esc(sv.nome)}` : `O fim de ${esc(sv.nome)}`) : "Nenhuma vida salva ainda", disabled: !tem, on: () => this.resume() },
    { i: "🌱", t: "Nova vida", s: "Um bebê, um país, zero controle", on: () => this.create() },
    { i: "🎗️", t: "Faixas", s: `${(LEG.unlocked || []).length} de ${(DATA.faixas || []).length}`, on: () => this.faixas() },
    { i: "⚰️", t: "Vidas anteriores", s: `${LEG.lives.length} registrada(s)`, disabled: !LEG.lives.length, on: () => this.vidas() },
    { i: "📖", t: "Como jogar", on: () => this.comoJogar() }
  ];
  const body = this.show("");
  body.innerHTML = `<div style="text-align:center;padding:34px 0 12px">
      <div class="title-art">🧬</div>
      <h1 class="bigtitle">MINHA VIDA</h1>
      <div class="subtitle">simulador de vida</div>
    </div>`;
  const box = document.createElement("div");
  box.style.cssText = "display:flex;flex-direction:column;gap:8px;margin-top:6px";
  body.appendChild(box);
  itens.forEach(i => {
    const b = this.mkBtn(i);
    b.style.padding = "15px 16px";
    box.appendChild(b);
  });
  const f = document.createElement("div");
  f.className = "hint"; f.style.marginTop = "18px";
  f.innerHTML = "<b>🔞 Conteúdo para maiores de 18:</b> drogas, bebida, saúde mental (depressão, ansiedade, dependência), doenças físicas, identidade e sexo são tratados com realismo e responsabilidade — sem detalhar métodos de suicídio. O resto é sua vida: escolhas, consequências e tempo. Seu progresso é salvo automaticamente neste navegador (Android ou computador).";
  body.appendChild(f);
};

const APARENCIA_OPCOES = [
  { k: "sorteada", nome: "Sorteada", icone: "🎲", desc: "De 15 a 95 — como na vida real, dá de tudo" },
  { k: "comum", nome: "Comum", icone: "🙂", desc: "35 a 65: ninguém te olha duas vezes na rua" },
  { k: "alta", nome: "Alta", icone: "😍", desc: "65 a 85: abre portas e chama olhares" },
  { k: "deslumbrante", nome: "Deslumbrante", icone: "🤩", desc: "82 a 97: fama rende mais — e inveja também" }
];
const FERTILIDADE_OPCOES = [
  { k: "aleatoria", nome: "Aleatória", icone: "🎲", desc: "Sorteada entre baixa e alta" },
  { k: "baixa", nome: "Baixa", icone: "🌱", desc: "Menos chance de filhos; adoção entra em cena" },
  { k: "alta", nome: "Alta", icone: "🌳", desc: "Mais chance de engravidar; gestação cobra saúde" }
];

UI.createPicker = function (tipo, cfg, aplicar) {
  const ov = this.els.overlay;
  const familias = DATA.familias.slice().sort((a, b) => a.riqueza - b.riqueza);
  const cidades = (DATA.cidadesPorPais[cfg.pais] || []).map(c => ({ ...c }));
  const anos = [{ k: null, nome: "Aleatório", icone: "🎲", desc: "Sorteado entre 1990 e 2016" }];
  for (let y = 2026; y >= 1930; y--) {
    const ev = (DATA.eventosMundo || []).find(x => x.a === y);
    anos.push({ k: y, nome: String(y), icone: y <= 1950 ? "📻" : y <= 1980 ? "📺" : y <= 2000 ? "💾" : "📱", desc: ev ? ev.t : "Um ano qualquer — a história escolhe" });
  }
  const profs = [{ k: null, nome: "Sorteada", icone: "🎲", desc: "O destino distribui as profissões — sempre dentro da época do ano escolhido" }].concat(
    (DATA.profPais || []).filter(x => !cfg.ano || ((!x.de || cfg.ano >= x.de) && (!x.ate || cfg.ano <= x.ate)))
      .map(x => ({ k: x.k, nome: x.m.charAt(0).toUpperCase() + x.m.slice(1) + " / " + x.f, icone: "👨‍👩‍👧", desc: "Seus pais vão ter essa profissão" })));
  const listas = {
    pais: { dados: DATA.paises, titulo: "🌍 Escolha o país", sel: cfg.pais, ic: i => i.bandeira, desc: () => "Toque para nascer neste país" },
    cidade: { dados: [{ k: null, nome: "Sorteada", i: "🎲", desc: "Uma cidade famosa deste país" }].concat(cidades), titulo: "🏙️ Cidade natal", sel: cfg.cidade || null, ic: i => i.i || "🏙️", desc: i => i.desc || "" },
    familia: { dados: familias, titulo: "💰 Escolha a riqueza da família", sel: cfg.familia, ic: i => i.estrelas, desc: i => i.desc },
    ano: { dados: anos, titulo: "📅 Ano de nascimento", sel: cfg.ano || null, ic: i => i.icone, desc: i => i.desc },
    profPais: { dados: profs, titulo: "👨‍👩‍👧 Profissão dos seus pais", sel: cfg.profPais || null, ic: i => i.icone, desc: i => i.desc },
    roupa: { dados: [{ k: null, nome: "Sorteada", icone: "🎲", desc: "O primeiro look sai na sorte" }].concat(DATA.roupas || []), titulo: "👕 Roupa inicial", sel: cfg.roupa || null, ic: i => i.icone, desc: i => i.desc || "" },
    cabelo: { dados: [{ k: null, nome: "Sorteada", icone: "🎲", desc: "Cabelo decidido pelo destino" }].concat(DATA.cabelos || []), titulo: "💇 Cabelo", sel: cfg.cabelo || null, ic: i => i.icone, desc: i => i.desc || "" },
    aparencia: { dados: APARENCIA_OPCOES, titulo: "✨ Beleza ao nascer", sel: cfg.aparencia || "sorteada", ic: i => i.icone, desc: i => i.desc },
    fertilidade: { dados: FERTILIDADE_OPCOES, titulo: "🌿 Fertilidade", sel: cfg.fertilidade || "aleatoria", ic: i => i.icone, desc: i => i.desc }
  };
  const L = listas[tipo] || listas.pais;
  const fechar = () => { ov.classList.remove("on"); ov.innerHTML = ""; };

  ov.classList.add("on");
  ov.innerHTML = `<div class="picker"><div class="picker-sheet">
      <div class="picker-head"><h3>${L.titulo}</h3><button class="iconbtn" id="pkClose">✕</button></div>
      <div class="picker-list" id="pkList"></div>
    </div></div>`;

  const lista = $("#pkList", ov);
  L.dados.forEach(item => {
    const b = document.createElement("button");
    b.className = "opt" + (item.k === L.sel ? " selected" : "");
    b.innerHTML = `<span class="oi">${L.ic(item)}</span><span class="ot">${item.nome}<small>${L.desc(item)}</small></span>` +
      (item.k === L.sel ? '<span class="or ok">✓</span>' : "");
    b.addEventListener("click", () => { fechar(); aplicar(item.k); });
    lista.appendChild(b);
  });
  $("#pkClose", ov).addEventListener("click", fechar);
};

/* Lista COMPLETA de personalidades, com marcação de até 3 escolhidas */
UI.traitPicker = function (cfg, done) {
  const ov = this.els.overlay;
  cfg.sel = cfg.sel || [];
  const fechar = () => { ov.classList.remove("on"); ov.innerHTML = ""; if (done) done(); };
  ov.classList.add("on");
  ov.innerHTML = `<div class="picker"><div class="picker-sheet">
      <div class="picker-head"><h3>🧬 Todas as personalidades</h3><button class="iconbtn" id="pkClose">✕</button></div>
      <div class="hint" style="padding:0 14px 8px">Escolha até <b>3</b>. Elas mudam conversas, riscos, estudo, crime e a reação da família durante a vida toda.</div>
      <div class="hint" id="pkAtrito" style="padding:0 14px 8px"></div>
      <div class="picker-list" id="pkList"></div>
      <div style="padding:12px 14px"><button class="btn primary wide" id="pkDone">Concluído</button></div>
    </div></div>`;
  const lista = $("#pkList", ov);
  const btnDone = $("#pkDone", ov);
  const sync = () => {
    btnDone.textContent = `Concluído (${cfg.sel.length}/3)`;
    const pares = DATA.tracosEmAtrito(cfg.sel);
    $("#pkAtrito", ov).innerHTML = pares.length
      ? `⚠️ <b>Em atrito entre si:</b> ${pares.map(p => p.txt).join(" ")} — dá para ser assim, mas o atrito tira felicidade todo ano e às vezes vira evento.`
      : "";
  };
  DATA.traits.forEach(t => {
    const b = document.createElement("button");
    const paint = () => {
      const sel = cfg.sel.includes(t.k);
      b.className = "opt" + (sel ? " selected" : "");
      b.innerHTML = `<span class="oi">${t.icone}</span><span class="ot" style="font-size:12.5px">${t.nome}<small>${t.desc}</small></span>${sel ? '<span class="or ok">✓</span>' : ""}`;
    };
    paint();
    b.addEventListener("click", () => {
      if (cfg.sel.includes(t.k)) cfg.sel = cfg.sel.filter(x => x !== t.k);
      else if (cfg.sel.length < 3) cfg.sel.push(t.k);
      else UI.toast("Máximo de 3 personalidades — desmarque uma para trocar.");
      paint(); sync();
    });
    lista.appendChild(b);
  });
  sync();
  btnDone.addEventListener("click", fechar);
  $("#pkClose", ov).addEventListener("click", fechar);
};

UI.create = function () {
  const roll = () => ({
    pais: pick(DATA.paises).k,
    genero: chance(0.5) ? "m" : "f",
    familia: weightedFamilia().k,
    cidade: null, ano: null, profPais: null, roupa: null, cabelo: null,
    aparencia: "sorteada",
    fertilidade: "aleatoria"
  });
  let cfg = roll();
  const tracosSorteados = () => some(DATA.traits, 3);
  let tracos = tracosSorteados();
  let nomeSugerido = null;
  let nomeCustom = cfg.nomeCustom || "";

  const build = () => {
    const p = DATA.paises.find(x => x.k === cfg.pais);
    const fam = DATA.familias.find(f => f.k === cfg.familia);
    const cidadeSel = (DATA.cidadesPorPais[cfg.pais] || []).find(c => c.k === cfg.cidade);
    const profSel = (DATA.profPais || []).find(x => x.k === cfg.profPais);
    const roupaSel = (DATA.roupas || []).find(r => r.k === cfg.roupa);
    const cabeloSel = (DATA.cabelos || []).find(c => c.k === cfg.cabelo);
    const anoEv = cfg.ano ? (DATA.eventosMundo || []).find(x => x.a === cfg.ano) : null;
    if (!nomeSugerido) nomeSugerido = makeName(p, cfg.genero);
    const body = this.show("");
    body.innerHTML = `<div class="sec">Começo de vida</div>
      <div class="card">
        <div class="row" style="margin-bottom:12px">
          <div class="avatar" style="width:56px;height:56px;flex:0 0 56px;font-size:28px">${cfg.genero === "m" ? "👦" : "👧"}</div>
          <div style="flex:1">
            <div style="display:flex;gap:6px;align-items:center">
              <input id="nomeInput" type="text" maxlength="28" value="${esc(nomeCustom)}" placeholder="${esc(nomeSugerido)}" style="flex:1;min-width:0;font-size:16px;font-weight:800;padding:8px 10px;border-radius:10px;border:1px solid rgba(128,128,128,.35);background:transparent;color:inherit;outline:none">
              <button id="nomeDice" class="btn ghost" style="padding:8px 10px;flex:0 0 auto">🎲</button>
            </div>
            <div style="font-size:11.5px;color:var(--ink-3);margin-top:4px">Escreva seu nome — ou deixe em branco para usar o sugerido</div>
            <div style="font-size:12px;color:var(--ink-3)">${p.bandeira} ${p.nome} · família ${fam.nome}</div>
          </div>
        </div>
        <div class="genderpick">
          <button data-g="m" class="${cfg.genero === "m" ? "on" : ""}"><span class="e">👦</span>Menino</button>
          <button data-g="f" class="${cfg.genero === "f" ? "on" : ""}"><span class="e">👧</span>Menina</button>
        </div>
        <div class="kv mt14"><span>Sorte inicial</span><b>${fam.estrelas} ${fam.nome}</b></div>
        <div class="kv"><span>Descrição</span><b style="font-weight:500;font-size:12px;color:var(--ink-2);text-align:right;max-width:60%">${fam.desc}</b></div>
      </div>
      <div class="sec">País de nascimento</div>
      <button class="pickbtn" id="btnPais">
        <span class="oi">${p.bandeira}</span>
        <span class="ot">${p.nome}<small>Toque para abrir a lista de países</small></span>
        <span class="oc">›</span>
      </button>
      <div class="sec">Cidade natal</div>
      <button class="pickbtn" id="btnCidade">
        <span class="oi">${(cidadeSel && cidadeSel.i) || "🎲"}</span>
        <span class="ot">${cidadeSel ? cidadeSel.nome : "Sorteada"}<small>${cidadeSel ? (cidadeSel.desc || "Uma cidade famosa do país") : `Toque para escolher entre as cidades de ${p.nome}`}</small></span>
        <span class="oc">›</span>
      </button>
      <div class="sec">Ano de nascimento</div>
      <button class="pickbtn" id="btnAno">
        <span class="oi">${cfg.ano ? "📅" : "🎲"}</span>
        <span class="ot">${cfg.ano || "Aleatório"}<small>${anoEv ? "Neste ano o mundo viveu: " + anoEv.t : "Toque para escolher entre 1930 e 2026"}</small></span>
        <span class="oc">›</span>
      </button>
      <div class="sec">Nível da família</div>
      <button class="pickbtn" id="btnFam">
        <span class="oi">${fam.estrelas}</span>
        <span class="ot">${fam.nome}<small>Toque para abrir a lista de riqueza</small></span>
        <span class="oc">›</span>
      </button>
      <div class="sec">Profissão dos seus pais</div>
      <button class="pickbtn" id="btnProf">
        <span class="oi">👨‍👩‍👧</span>
        <span class="ot">${profSel ? profSel.m + " / " + profSel.f : "Sorteada"}<small>Define a mesa do berço, o acesso e o tom da casa</small></span>
        <span class="oc">›</span>
      </button>
      <div class="sec">Beleza ao nascer</div>
      <button class="pickbtn" id="btnAparencia">
        <span class="oi">${(APARENCIA_OPCOES.find(o => o.k === cfg.aparencia) || APARENCIA_OPCOES[0]).icone}</span>
        <span class="ot">${(APARENCIA_OPCOES.find(o => o.k === cfg.aparencia) || APARENCIA_OPCOES[0]).nome}<small>Beleza muda encontros, fama e a forma como o mundo te trata</small></span>
        <span class="oc">›</span>
      </button>
      <div class="sec">Fertilidade</div>
      <button class="pickbtn" id="btnFertilidade">
        <span class="oi">${(FERTILIDADE_OPCOES.find(o => o.k === cfg.fertilidade) || FERTILIDADE_OPCOES[0]).icone}</span>
        <span class="ot">${(FERTILIDADE_OPCOES.find(o => o.k === cfg.fertilidade) || FERTILIDADE_OPCOES[0]).nome}<small>Decide a chance de ter filhos — ou o caminho da adoção</small></span>
        <span class="oc">›</span>
      </button>
      <div class="sec">Estilo</div>
      <button class="pickbtn" id="btnRoupa">
        <span class="oi">${(roupaSel && roupaSel.icone) || "🎲"}</span>
        <span class="ot">${roupaSel ? roupaSel.nome : "Roupa sorteada"}<small>${roupaSel ? roupaSel.desc : "Toque para escolher o estilo que o mundo vai te ver de manhã"}</small></span>
        <span class="oc">›</span>
      </button>
      <button class="pickbtn" id="btnCabelo">
        <span class="oi">${(cabeloSel && cabeloSel.icone) || "🎲"}</span>
        <span class="ot">${cabeloSel ? cabeloSel.nome : "Cabelo sorteado"}<small>${cabeloSel ? cabeloSel.desc : "Toque para escolher o cabelo"}</small></span>
        <span class="oc">›</span>
      </button>
      <div class="sec">🧬 Personalidade</div>
      <button class="pickbtn" id="btnTraco">
        <span class="oi">🧬</span>
        <span class="ot">${cfg.sel && cfg.sel.length ? cfg.sel.map(k => (DATA.traits.find(t => t.k === k) || {}).nome).filter(Boolean).join(", ") : "Escolher personalidade"}<small>Toque para ver todas as personalidades do jogo (escolha até 3)</small></span>
        <span class="oc">›</span>
      </button>
      <div class="btnrow mt20"><button class="btn" id="reroll">🎲 Sortear tudo</button>
        <button class="btn primary" style="flex:1" id="nascer">Nascer</button></div>`;

    $("#btnPais", body).addEventListener("click", () => this.createPicker("pais", cfg, k => {
      cfg.pais = k;
      cfg.cidade = null;
      nomeSugerido = makeName(DATA.paises.find(x => x.k === k), cfg.genero);
      build();
    }));
    $("#btnCidade", body).addEventListener("click", () => this.createPicker("cidade", cfg, k => {
      cfg.cidade = k;
      build();
    }));
    $("#btnAno", body).addEventListener("click", () => this.createPicker("ano", cfg, k => {
      cfg.ano = k;
      build();
    }));
    $("#btnProf", body).addEventListener("click", () => this.createPicker("profPais", cfg, k => {
      cfg.profPais = k;
      build();
    }));
    $("#btnRoupa", body).addEventListener("click", () => this.createPicker("roupa", cfg, k => {
      cfg.roupa = k;
      build();
    }));
    $("#btnCabelo", body).addEventListener("click", () => this.createPicker("cabelo", cfg, k => {
      cfg.cabelo = k;
      build();
    }));
    $("#btnFam", body).addEventListener("click", () => this.createPicker("familia", cfg, k => {
      cfg.familia = k;
      build();
    }));
    $("#btnAparencia", body).addEventListener("click", () => this.createPicker("aparencia", cfg, k => {
      cfg.aparencia = k;
      build();
    }));
    $("#btnFertilidade", body).addEventListener("click", () => this.createPicker("fertilidade", cfg, k => {
      cfg.fertilidade = k;
      build();
    }));
    $("#btnTraco", body).addEventListener("click", () => this.traitPicker(cfg, () => build()));
    const nomeInp = $("#nomeInput", body);
    if (nomeInp) {
      nomeInp.addEventListener("input", () => { nomeCustom = nomeInp.value; });
      $("#nomeDice", body).addEventListener("click", () => {
        nomeCustom = "";
        nomeSugerido = makeName(DATA.paises.find(x => x.k === cfg.pais), cfg.genero);
        nomeInp.value = "";
        nomeInp.placeholder = nomeSugerido;
      });
    }
    const btnReroll = $("#reroll", body);
    btnReroll.addEventListener("click", () => {
      const sel = cfg.sel; cfg = roll(); cfg.sel = sel; tracos = tracosSorteados(); nomeSugerido = null; nomeCustom = ""; build();
    });
    $("#nascer", body).addEventListener("click", () => {
      const lista = (cfg.sel && cfg.sel.length ? cfg.sel : tracos.slice(0, 1).map(t => t.k));
      const p = DATA.paises.find(x => x.k === cfg.pais);
      const nomeFinal = nomeCustom && nomeCustom.trim() ? nomeCustom.trim() : nomeSugerido;
      this.hideScreen();
      newLife({ pais: cfg.pais, gender: cfg.genero, familia: cfg.familia, nome: nomeFinal, tracos: lista, aparencia: cfg.aparencia, fertilidade: cfg.fertilidade, cidade: cfg.cidade, ano: cfg.ano, profPais: cfg.profPais, roupa: cfg.roupa, cabelo: cfg.cabelo });
      this.openTab = this.startTab(); this.sheet(this.openTab);
      this.tip("Clique em \"Envelhecer\" para passar um ano. Cada ano traz eventos e escolhas.");
    });
    $$(".genderpick button", body).forEach(b => b.addEventListener("click", () => {
      cfg.genero = b.dataset.g; nomeSugerido = makeName(p, cfg.genero); build();
    }));
  };
  build();
};

UI.avatarPara = function () {
  const a = S.idade, m = S.genero === "m", pelo = S.cabelo;
  if (a < 2) return "👶"; if (a < 11) return m ? "👦" : "👧";
  if (a < 18) return "🧑";
  const jovens = { loiro: m ? "👱" : "👱‍♀️", ruivo: m ? "👨‍🦰" : "👩‍🦰", cacheado: m ? "👨‍🦱" : "👩‍🦱", careca: "🧑‍🦲" };
  if (a < 30) return jovens[pelo] || (m ? "👨" : "👩");
  if (a < 50) return pelo === "careca" ? "🧑‍🦲" : m ? "🧔" : (jovens[pelo] || "👩‍🦰");
  if (a < 68) return pelo === "careca" ? "🧑‍🦲" : m ? "👨‍🦳" : "👩‍🦳";
  return m ? "🧓" : "👵";
};

UI.deathScreen = function () {
  this.closeSheet();
  S.avatar = "🪦";
  this.renderAll();
  const filhos = S.rels.filter(r => r.kind === "filho");
  const novo = (LEG.unlocked || []).filter(k => !S.faixasAntes || !S.faixasAntes.includes(k));
  const itens = [
    { html: `<div class="death-hero"><div class="de">${S.causaMorte.icone}</div><h2>${esc(S.nome)}</h2>
      <p>${S.causaMorte.texto}</p><p style="margin-top:6px;font-size:11.5px">${S.bandeira} ${S.paisNome} · ${S.anoNascimento}–${S.ano}</p></div>` },
    { html: `<div class="summary">
        <div><span>Idade</span><b>${S.idade} anos</b></div>
        <div><span>Patrimônio</span><b>${money(netWorth())}</b></div>
        <div><span>Carreira</span><b style="font-size:12.5px">${esc((S.melhorCargo || {}).nome || "sem carreira fixa")}</b></div>
        <div><span>Fama</span><b>${fameLevel()}</b></div>
        <div><span>Karma</span><b>${karmaLabel()}</b></div>
        <div><span>Pessoas</span><b>${S.rels.filter(r => r.vivo).length} vivas</b></div>
      </div>` },
    { html: `<div class="grid2 mt14">${STAT_KEYS.map(k => `<div class="stat" style="background:rgba(255,255,255,.05)"><div class="lab">${STAT_META[k].icon} ${STAT_META[k].label}</div><div class="val">${Math.round(S.stats[k])}</div></div>`).join("")}</div>` }
  ];
  /* fecho da vida (70-fecho.js): última cena, livro, epílogo, memória, cartas e mundo */
  if (typeof secoesDaMorte === "function") { try { itens.push(...secoesDaMorte()); } catch (e) { } }
  if (novo.length) itens.push({ html: `<div class="sec">🎗️ Faixas conquistadas nesta vida</div>
    <div style="display:flex;flex-wrap:wrap;gap:6px">${novo.map(k => {
      const f = (DATA.faixas || []).find(x => x.k === k) || { icone: "🎗️", nome: k };
      return `<span class="chip">${f.icone} ${f.nome}</span>`;
    }).join("")}</div>` });
  if (filhos.length) itens.push({ sec: "🧬 Legado" }, {
    i: "👶", t: "Renascer como " + esc(filhos[0].nome.split(" ")[0]), s: "Você herda parte do patrimônio e o sobrenome",
    on: () => this.renascer(filhos[0])
  });
  itens.push({ sec: "⏭️" }, { i: "🌱", t: "Começar uma vida totalmente nova", s: "Outro país, outra família", on: () => this.create() });
  itens.push({ i: "🎗️", t: "Ver faixas e vidas", on: () => this.faixas() });
  const body = this.show("");
  body.style.paddingTop = "16px";
  this.fillItems(body, itens);
  if (typeof epilogoIAAsync === "function") { try { epilogoIAAsync("epilogoIAbox"); } catch (e) { } }
};

UI.renascer = function (filho) {
  const herdou = Math.round(Math.max(0, netWorth()) * (S.flags.semTestamento ? 0.4 : 0.7));
  const antes = {
    nome: S.nome, idade: S.idade, genero: S.genero,
    feito: (S.melhorCargo || {}).nome || "", tracosAntigos: [...(S.tracos || [])], anoFim: S.ano,
    viuvo: S.rels.find(r => r.vivo && r.kind === "par"),
    demais: S.rels.filter(r => r !== filho && !["par", "avó", "avô"].includes(r.kind)).map(r => ({ ...r, meta: { ...r.meta } }))
  };
  const pais = S.pais, fam = S.familia, tracos = some(DATA.traits.map(t => t.k), ri(1, 2));
  this.hideScreen();
  newLife({ pais, gender: filho.sexo === "homem" ? "m" : "f", familia: fam, nome: filho.nome, tracos });

  /* herança de memória (71-generacoes.js): o antepassado continua na família */
  S.avoLegado = { nome: antes.nome, idadeMorte: antes.idade, feito: antes.feito, anoFim: antes.anoFim };
  const cartasAvos = (LEG.cartasPendentes || []).splice(0);
  if (cartasAvos.length) {
    S.cartas = (S.cartas || []).concat(cartasAvos.map(c => ({ ano: c.ano, idade: c.idade, para: "ancestral", de: c.de || "ancestral", icone: "🫙", texto: c.texto, aberta: false })));
    log(`🫙 Na caixa de sapato da casa nova estavam ${cartasAvos.length} carta(s) deixada(s) por ${esc(antes.nome)} — seu/sua antepassado(a). A família mudou de nome, não de memória.`, "birth");
  }
  const herdado = (antes.tracosAntigos || []).find(t => !S.tracos.includes(t));
  if (herdado && chance(0.35)) {
    S.tracos.push(herdado);
    const nomeTraco = (DATA.traits.find(x => x.k === herdado) || { nome: herdado }).nome;
    log(`🧬 Você herdou de ${esc(antes.nome)} o traço "${esc(nomeTraco)}" — às vezes família não é o que a gente tem, é o que a gente repete sem querer.`, "birth");
  }

  S.money = Math.round(herdou * 0.35);
  S.stats.smarts = clamp(S.stats.smarts + ri(-4, 10), 5, 99);
  S.herancaGeracao = herdou;
  S.rels = S.rels.filter(r => r.kind === "avó" || r.kind === "avô");

  const viuvo = antes.viuvo;
  let ocupado = null;
  if (viuvo) {
    const comoMae = viuvo.sexo === "mulher";
    Object.assign(viuvo, { kind: comoMae ? "mae" : "pai", rotulo: comoMae ? "Mãe" : "Pai",
      idade: Math.max(18, viuvo.idade), rel: clamp(60 + ri(0, 30), 0, 100), vivo: true, meta: {} });
    S.rels.push(viuvo);
    ocupado = comoMae ? "mae" : "pai";
  }
  const outro = S.rels.find(r => r.kind === "pai" || r.kind === "mae");
  const ausente = ocupado === "mae" ? "pai" : "mae";
  if (!S.rels.some(r => r.kind === ausente)) {
    S.rels.push(mk(ausente, ausente === "pai" ? "Pai" : "Mãe", antes.nome, antes.idade, 70, antes.genero === "m" ? "homem" : "mulher"));
  }
  const morto = S.rels.find(r => r.kind === ausente);
  if (morto) { morto.nome = antes.nome; morto.vivo = false; morto.idade = antes.idade; morto.meta.eraVoce = true; }
  for (const r of antes.demais) {
    if (["mae", "pai", "par"].includes(r.kind)) continue;
    if (r.kind === "filho") { r.kind = r.sexo === "mulher" ? "irma" : "irmao"; r.rotulo = r.sexo === "mulher" ? "Irmã" : "Irmão"; r.idade = Math.max(1, r.idade - filho.idade); }
    if (["irma", "irmao"].includes(r.kind)) r.idade = Math.max(1, r.idade - filho.idade);
    if (r.kind === "amigo" && !r.vivo) continue;
    S.rels.push(r);
  }
  log(`🧬 Você voltou como <b>${esc(S.nome)}</b>, filho(a) de ${esc((morto && morto.nome) || "alguém")} — a vida que você teve virou história de família. Herança da geração: <b>${money(herdou)}</b>.`, "birth");
  this.openTab = "occ"; this.sheet("occ");
};

UI.faixas = function () {
  const body = this.show("");
  body.innerHTML = `<div class="sec">🎗️ Faixas · ${(LEG.unlocked || []).length}/${(DATA.faixas || []).length}</div>
    <div class="hint">Faixas são permanentes: ficam salvas no navegador entre uma vida e outra.</div>`;
  const grid = document.createElement("div");
  grid.style.cssText = "display:flex;flex-direction:column;gap:8px;margin-top:10px";
  (DATA.faixas || []).forEach(f => {
    const ok = (LEG.unlocked || []).includes(f.k);
    const d = document.createElement("div");
    d.className = "ribbon" + (ok ? "" : " locked");
    d.innerHTML = `<span class="re">${ok ? f.icone : "🔒"}</span><span><b>${f.nome}</b><small>${f.desc}</small></span>`;
    grid.appendChild(d);
  });
  body.appendChild(grid);
  const voltar = this.mkBtn({ i: "↩️", t: "Voltar", on: () => S && S.phase === "alive" ? this.hideScreen() : this.title() });
  voltar.style.marginTop = "14px"; body.appendChild(voltar);
};

UI.vidas = function () {
  const body = this.show("");
  body.innerHTML = `<div class="sec">⚰️ Vidas anteriores · ${LEG.lives.length}</div>`;
  if (!LEG.lives.length) body.innerHTML += `<div class="empty">Nenhuma vida encerrada ainda.</div>`;
  const box = document.createElement("div");
  box.style.cssText = "display:flex;flex-direction:column;gap:8px";
  LEG.lives.forEach(v => {
    const d = document.createElement("div");
    d.className = "ribbon";
    d.innerHTML = `<span class="re">${{ velhice: "🕊️", vigor: "🫥", acidente: "💥", crime: "⛓️", abandono: "🚪", crise: "🌑" }[v.causa] || "⚰️"}</span>
      <span><b>${esc(v.nome)}</b><small>${v.idade} anos · ${money(v.patrimonio)} · ${v.job || "sem carreira fixa"} · ${esc(v.pais)}${v.causa === "abandono" ? " · vida abandonada" : ""}</small></span>`;
    box.appendChild(d);
  });
  body.appendChild(box);
  const total = document.createElement("div");
  total.className = "hint"; total.style.marginTop = "12px";
  total.innerHTML = `Melhor idade: <b>${LEG.stats.best}</b> · mortes por velhice: <b>${LEG.stats.deaths.velhice || 0}</b> · total de vidas: <b>${LEG.stats.lives}</b>`;
  body.appendChild(total);
  const voltar = this.mkBtn({ i: "↩️", t: "Voltar", on: () => S && S.phase === "alive" ? this.hideScreen() : this.title() });
  voltar.style.marginTop = "14px"; body.appendChild(voltar);
};

UI.comoJogar = function () {
  const linhas = [
    ["🧭 As sete abas", "Cada coisa no seu lugar: <b>💼 Ocupações</b> (emprego e prisão), <b>🎓 Escola</b> (notas, diplomas e sua turma), <b>🎯 Atividades</b>, <b>❤️ Relações</b>, <b>📱 Social</b> (rede social), <b>🏠 Bens</b> e <b>🌐 Outros</b> (mundo, fama, política, faixas e ajustes)."],
    ["⏩ Passar do tempo", "Cada clique em <b>Envelhecer</b> é um ano: salário cai, contas chegam, as pessoas mudam e eventos aparecem."],
    ["📊 As quatro barras", "<b>💪 Saúde</b>, <b>😄 Felicidade</b>, <b>🧠 Inteligência</b> e <b>✨ Aparência</b> vão de 0 a 100. Elas decidem vagas, casamentos, riscos e quanto tempo você vive."],
    ["🎲 Riscos mostrados", "Botões com porcentagem são apostas calculadas com seus atributos. Sem porcentagem, a escolha é só escolha."],
    ["🧠 Escolas e carreiras", "Estude para subir as notas, passe no vestibular, faça técnico ou faculdade. Carreiras exigem escolaridade e atributos."],
    ["❤️ Relacionamentos", "Cada pessoa tem uma barra de proximidade. Quem não recebe atenção esfria, some ou vai embora. As sociais podem repetir até 4x por ano — com efeito decrescente."],
    ["👥 Colegas e memória", "Turma e escolinha têm alunos com nome, personalidade e <b>memória</b>. Puxar assunto cria amizades; zoar cria inimigos — e eles agem sozinhos no ano seguinte, com favores ou rancor."],
    ["🐾 Pets", "Animais não conversam — e não deve ser diferente. Com pet dá para passear, brincar, treinar truques, alimentar, dormir junto e levar ao veterinário."],
    ["⚖️ Leis do país", "Cada país tem sua justiça: pena mais dura ou branda, chance de resolver na gaveta com multa e regras próprias. Veja em <b>Outros → Leis</b>."],
    ["🌍 Mundo e cidade", "Na criação você escolhe país, cidade famosa, ano de nascimento (1930–2026), profissão dos pais, roupa e cabelo. Cada ano traz eventos do mundo e da sua cidade."],
    ["📱 Rede social", "Poste (até 4x por ano) e receba comentários de amigos, colegas e NPCs — ou de uma IA de verdade, se você configurar sua chave em Outros → Narrador."],
    ["🏠 Dinheiro", "Imóveis valorizam, veículos derretem. Empréstimo cobra todo ano e credor leva o que você tem."],
    ["🕶️ Consequências", "Crime, dívida, traição e honestidade voltam depois em eventos. O jogo lembra do que você fez."],
    ["👶 Dinheiro dos pais", "A partir dos 6 anos você pode pedir dinheiro aos pais — o valor depende da sua idade e da riqueza da família. Menores de 18 também podem pedir para eles pagarem aulas e cursos."],
    ["🚨 Roubar por idade", "Travessuras leves a partir dos 10 anos, golpes de adolescente aos 14 e crime de verdade só depois dos 18. Ser pego criança chama os pais; menor leva medida socioeducativa."],
    ["🧠 Mente e corpo", "Depressão, ansiedade, dependência química e identidade têm eventos próprios — com tratamento, recaída e ajuda de verdade (no mundo real, CVV 188). Doenças físicas não existem neste jogo."],
    ["🌈 Quem você é", "Sexualidade e identidade de gênero podem ser descobertas e vividas no jogo, com reações da sua família. Nada disso muda quem você é — só como o mundo responde."],
    ["🤖 Narrador", "O jogo tem momentos narrados offline. Em Outros → Narrador você pode configurar sua própria chave de IA (fica só no seu aparelho) para momentos extras escritos por ela."],
    ["💀 Fim", "Quem cai é a Saúde, a idade, os riscos e as crises que você escolheu — nunca doença física. No fim vem o resumo e as faixas."],
    ["💾 Salvamento", "Tudo fica no armazenamento do navegador. Você pode fechar e voltar depois."]
  ];
  const body = this.show("");
  body.innerHTML = `<div class="sec">📖 Como jogar</div>` + linhas.map(l => `<div class="card" style="padding:13px 15px">
    <b style="font-size:14px">${l[0]}</b><div style="font-size:12.8px;color:var(--ink-2);line-height:1.5;margin-top:5px">${l[1]}</div></div>`).join("");
  const v = this.mkBtn({ i: "↩️", t: "Voltar", on: () => S && S.phase === "alive" ? this.hideScreen() : this.title() });
  v.style.marginTop = "10px"; body.appendChild(v);
};

UI.resume = function () {
  const saved = load(SAVE_KEY);
  if (!saved) return this.title();
  S = garantir(saved);
  this.hideScreen();
  if (S.phase !== "alive") {
    S.avatar = "🪦";
    this.renderAll();
    this.renderFeed();
    return this.deathScreen();
  }
  S.avatar = this.avatarPara();
  this.renderFeed();
  this.renderAll();
  this.openTab = this.startTab();
  this.toast("💠 Vida retomada aos " + S.idade + " anos.");
};

/* ============================================================
   19. Boot
   ============================================================ */
function boot() {
  ANIM = (load(OPTS_KEY) || {}).anim !== false;
  UI.init();
  aplicarAnim();
  const saved = load(SAVE_KEY);
  if (saved && saved.phase === "alive") {
    S = garantir(saved);
    S.avatar = UI.avatarPara();
    UI.renderAll();
    UI.renderFeed();
    UI.tip("Toque em uma aba para agir, ou envejeça para o próximo ano.");
    persist();
  } else {
    S = null;
    UI.els.btnAge.disabled = true;
    UI.title();
  }
  window.addEventListener("beforeunload", persist);
  document.addEventListener("keydown", e => {
    if (e.code === "Space" && S && S.phase === "alive" && !UI.els.overlay.classList.contains("on") && !UI.els.screen.classList.contains("on")) { e.preventDefault(); ageUp(); }
  });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
