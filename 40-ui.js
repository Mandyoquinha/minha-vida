/* ============================================================
   7. Interface
   ============================================================ */
const UI = {
  tab: "occ",
  els: {},
  init() {
    const e = this.els;
    ["avatar", "pname", "pmeta", "stats", "feed", "tabbar", "overlay", "screen", "toasts", "btnAge", "btnMenu"]
      .forEach(id => e[id] = $("#" + id));
    e.btnAge.addEventListener("click", () => ageUp());
    e.btnMenu.addEventListener("click", () => this.menu());
  },

  /* ---------- topo + stats ---------- */
  renderAll() {
    if (!S) return;
    const e = this.els;
    e.avatar.textContent = S.avatar;
    e.pname.textContent = S.nome;
    const nw = netWorth();
    e.pmeta.innerHTML = `<span class="chip">${S.bandeira} ${S.paisNome}</span>` +
      `<span class="chip">${S.idade} anos</span>` +
      `<span class="chip ${nw < 0 ? "poor" : "money"}">${money(nw)}</span>` +
      (S.fame > 14 ? `<span class="chip">⭐ ${fameLevel()}</span>` : "");
    this.renderStats();
    this.renderTabs();
    if (this.els.overlay.classList.contains("on") && this.openTab && !this.dialog) this.refresh();
    e.btnAge.disabled = S.phase !== "alive";
    e.btnAge.innerHTML = S.phase === "alive"
      ? `⏩ Envelhecer para os ${S.idade + 1} anos`
      : "Vida encerrada";
  },
  renderStats() {
    const box = this.els.stats;
    box.innerHTML = STAT_KEYS.map(k => `
      <div class="stat${S.stats[k] <= 25 ? " low" : ""}" data-k="${k}">
        <div class="lab">${STAT_META[k].icon} ${STAT_META[k].label}</div>
        <div class="val">${Math.round(S.stats[k])}</div>
        <div class="bar"><i style="width:${clamp(S.stats[k], 0, 100)}%"></i></div>
      </div>`).join("");
    this._lastStats = { ...S.stats };
  },
  delta(k, d) {
    const el = this.els.stats.querySelector(`.stat[data-k="${k}"]`);
    if (!el) return;
    const n = document.createElement("span");
    n.className = "delta " + (d > 0 ? "up" : "down");
    n.textContent = (d > 0 ? "+" : "") + d;
    el.appendChild(n);
    setTimeout(() => n.remove(), 1500);
  },
  renderTabs() {
    const tabs = [
      { k: "occ", i: "💼", t: "Ocupações" },
      { k: "edu", i: "🎓", t: "Escola" },
      { k: "act", i: "🎯", t: "Atividades" },
      { k: "rel", i: "❤️", t: "Relações" },
      { k: "social", i: "📱", t: "Social" },
      { k: "asset", i: "🏠", t: "Bens" },
      { k: "more", i: "🌐", t: "Outros" }
    ];
    this.els.tabbar.innerHTML = tabs.map(t => `<button class="tab ${this.tab === t.k ? "on" : ""}" data-tab="${t.k}">
        <span class="ti">${t.i}</span><span>${t.t}</span>${this.badge(t.k) ? '<span class="dot"></span>' : ""}</button>`).join("");
    $$(".tab", this.els.tabbar).forEach(b => b.addEventListener("click", () => this.sheet(b.dataset.tab)));
  },
  badge(k) {
    if (k === "rel") return S.rels.some(r => r.vivo && r.rel < 15 && ["mae", "pai", "par", "filho"].includes(r.kind));
    if (k === "occ") return S.idade >= 16 && !S.job && S.edu.diploma >= 1;
    if (k === "edu") {
      const e = S.edu;
      if (e.curso) return false;
      if (S.idade >= 16 && e.diploma < 1 && !e.abandonou) return true;
      return S.idade >= 18 && e.diploma >= 1 && e.diploma < 3;
    }
    return false;
  },
  /* criança abre a aba Escola; adulto abre Ocupações */
  startTab() { return S && S.idade < 14 ? "edu" : "occ"; },

  /* ---------- feed ---------- */
  pushEntry(en) {
    const box = this.els.feed;
    const d = document.createElement("div");
    d.className = "entry " + (en.k || "");
    d.innerHTML = en.t;
    box.appendChild(d);
    while (box.children.length > 260) box.removeChild(box.firstChild);
    box.scrollTop = box.scrollHeight;
  },
  yearMarker() {
    const d = document.createElement("div");
    d.className = "entry age";
    d.innerHTML = `<span>📅 ${S.ano} · ${S.idade} anos</span><span class="rule"></span><span>${ageLabel(S.idade)}</span>`;
    this.els.feed.appendChild(d);
    this.els.feed.scrollTop = this.els.feed.scrollHeight;
  },
  renderFeed() {
    const box = this.els.feed;
    box.innerHTML = "";
    for (const en of S.log.slice(-160)) {
      if (en.i !== undefined) { }
      const d = document.createElement("div");
      d.className = "entry " + (en.k || "");
      d.innerHTML = `<small style="opacity:.5;font-weight:700">${en.a}</small> · ` + en.t;
      box.appendChild(d);
    }
    box.scrollTop = box.scrollHeight;
  },

  /* ---------- toasts ---------- */
  toast(msg) {
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = msg;
    this.els.toasts.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  },
  tip(msg) { this.toast("💡 " + msg); },

  /* ---------- painel inferior ---------- */
  sheet(tab) {
    this.tab = tab;
    this.openTab = tab;
    this.dialog = false;
    const def = (PANELS[tab] || (() => ({ titulo: "—", itens: [] })))();
    const ov = this.els.overlay;
    ov.classList.add("on");
    ov.innerHTML = `<div class="veil" data-close></div><div class="sheet"><div class="grip"></div>
      <div class="sheet-head"><div style="flex:1"><h2>${def.titulo}</h2>${def.sub ? `<p>${def.sub}</p>` : ""}</div>
      <button class="iconbtn" data-close>✕</button></div>
      <div class="sheet-body" id="sheetBody"></div></div>`;
    const body = $("#sheetBody", ov);
    this.fillItems(body, def.itens);
    $$("[data-close]", ov).forEach(b => b.addEventListener("click", () => this.closeSheet()));
    this.swipeClose($(".sheet", ov), $(".sheet-head", ov));
    this.renderTabs();
  },
  /* arrastar o topo do painel para baixo fecha (gesto de celular) */
  swipeClose(sheet, head) {
    if (!sheet || !head) return;
    let y0 = null;
    head.addEventListener("touchstart", e => {
      y0 = e.touches[0].clientY;
      sheet.style.transition = "none";
    }, { passive: true });
    head.addEventListener("touchmove", e => {
      if (y0 === null) return;
      const d = Math.max(0, e.touches[0].clientY - y0);
      sheet.style.transform = "translateY(" + d + "px)";
    }, { passive: true });
    const end = () => {
      if (y0 === null) return;
      const d = parseFloat((sheet.style.transform.match(/[-\d.]+/) || [0])[0]) || 0;
      y0 = null;
      sheet.style.transition = "transform .2s ease,opacity .2s ease";
      if (d > 90) {
        sheet.style.opacity = "0";
        sheet.style.transform = "translateY(100%)";
        setTimeout(() => this.closeSheet(), 170);
      } else sheet.style.transform = "";
    };
    head.addEventListener("touchend", end);
    head.addEventListener("touchcancel", end);
  },
  fillItems(body, itens) {
    body.innerHTML = "";
    if (!itens.length) { body.innerHTML = `<div class="empty">Nada por aqui ainda.</div>`; return; }
    for (const it of itens) {
      if (!it) continue;
      if (it.sec) { const s = document.createElement("div"); s.className = "sec"; s.textContent = it.sec; body.appendChild(s); continue; }
      if (it.hint) { const s = document.createElement("div"); s.className = "hint"; s.innerHTML = it.hint; body.appendChild(s); continue; }
      if (it.html) { const s = document.createElement("div"); s.innerHTML = it.html; body.appendChild(s); continue; }
      if (it.row) { const s = document.createElement("div"); s.className = "btnrow mt8"; it.row.forEach(r => s.appendChild(this.mkBtn(r))); body.appendChild(s); continue; }
      const b = this.mkBtn(it);
      body.appendChild(b);
    }
  },
  mkBtn(it) {
    const b = document.createElement("button");
    b.className = "opt" + (it.cls ? " " + it.cls : "");
    if (it.disabled) b.disabled = true;
    b.innerHTML = `<span class="oi">${it.i || "•"}</span><span class="ot">${it.t}${it.s ? `<small>${it.s}</small>` : ""}</span>` +
      (it.r ? `<span class="or ${it.rk || ""}">${it.r}</span>` : "");
    if (it.on) b.addEventListener("click", () => { it.on(); this.persist(); });
    return b;
  },
  refresh() { if (this.openTab && this.els.overlay.classList.contains("on")) this.sheet(this.openTab); },
  closeSheet() { this.dialog = false; this.openTab = null; this.els.overlay.classList.remove("on"); this.els.overlay.innerHTML = ""; },
  persist() { persist(); this.renderAll(); },

  /* ---------- modal de evento ---------- */
  event(ev, onDone) {
    const ov = this.els.overlay;
    this.dialog = true;
    const texto = typeof ev.texto === "function" ? ev.texto(S) : ev.texto;
    const opts = (typeof ev.opts === "function" ? ev.opts(S) : ev.opts).filter(Boolean);
    ov.classList.add("on");
    ov.innerHTML = `<div class="veil"></div><div class="event">
      <div class="ebanner"><span class="eemoji">${ev.icone || "❗"}</span><h3>${ev.titulo}</h3>
      <div class="tagline">${ev.note || (ev.min && ev.min >= 18 ? "Escolha com cuidado — consequências ficam." : "Um momento da sua vida.")}</div></div>
      <div class="ebody"><div>${texto}</div><div class="opts" id="evOpts"></div></div>
    </div>`;
    const box = $("#evOpts", ov);
    const continuar = () => { this.closeEvent(); this.renderAll(); if (onDone) onDone(); };
    opts.forEach((o, idx) => {
      const dis = (o.exige && !requisito(o.exige)) || (o.custo && !canAfford(o.custo));
      const b = document.createElement("button");
      b.className = "opt";
      if (dis) b.disabled = true;
      let risk = "";
      const base = typeof o.chance === "function" ? clamp(o.chance(S), 0.02, 0.97) : o.chance;
      if (base != null) {
        const lvl = base >= 0.7 ? "lo" : base >= 0.42 ? "md" : "hi";
        risk = `<span class="risk ${lvl}">${o.attr ? STAT_META[o.attr].icon + " " : ""}${pct(base * 100)}</span>`;
      } else if (o.custo) risk = `<span class="risk ${S.money >= o.custo ? "lo" : "hi"}">${money(o.custo)}</span>`;
      b.innerHTML = `<span class="oi">${o.i || "▫️"}</span><span class="ot">${o.t}${o.s ? `<small>${o.s}</small>` : ""}</span>${risk}${dis ? `<span class="risk hi">bloqueado</span>` : ""}`;
      if (!dis) b.addEventListener("click", () => {
        const r = resolveOption(ev, o, continuar);
        if (r !== "chain" && r !== "dead") continuar();
      });
      box.appendChild(b);
    });
    if (opts.length > 1) {
      const dice = document.createElement("button");
      dice.className = "btn ghost wide mt8";
      dice.innerHTML = "🎲 Me surpreenda";
      dice.addEventListener("click", () => {
        const disponiveis = opts.filter(o => !(o.exige && !requisito(o.exige)) && !(o.custo && !canAfford(o.custo)));
        const c = pick(disponiveis.length ? disponiveis : opts);
        const r = resolveOption(ev, c, continuar);
        if (r !== "chain" && r !== "dead") continuar();
      });
      box.appendChild(dice);
    }
  },
  closeEvent() { this.dialog = false; this.els.overlay.classList.remove("on"); this.els.overlay.innerHTML = ""; },

  /* ---------- tela cheia ---------- */
  show(html, cls) {
    const sc = this.els.screen;
    sc.classList.add("on");
    sc.innerHTML = `<div class="screen-scroll ${cls || ""}" id="scrBody"></div>`;
    const body = $("#scrBody", sc);
    if (typeof html === "string") body.innerHTML = html; else this.fillItems(body, html);
    return body;
  },
  hideScreen() { this.els.screen.classList.remove("on"); this.els.screen.innerHTML = ""; }
};
