(() => {
  "use strict";
  const newline = String.fromCharCode(10), states = new Map();
  const tokenPattern = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|(^|[ \t])#[^\n]*|\b(?:true|false|null|undefined)\b|\b[0-9]+(?:[.][0-9]+)?\b|[A-Za-z_$][A-Za-z0-9_$.-]*(?=[ \t]*[:=])/g;
  function paint(text) {
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    for (const match of text.matchAll(tokenPattern)) {
      fragment.append(document.createTextNode(text.slice(cursor, match.index)));
      const span = document.createElement("span"), value = match[0];
      span.className = "tok-" + (value.trimStart().startsWith("#") ? "com" : value[0] === String.fromCharCode(34) || value[0] === String.fromCharCode(39) ? "str" : /^[0-9]/.test(value) ? "num" : ["true","false","null","undefined"].includes(value) ? "val" : "key");
      span.textContent = value; fragment.append(span); cursor = match.index + value.length;
    }
    fragment.append(document.createTextNode(text.slice(cursor)));
    return fragment;
  }
  function decorate(code, raw) {
    const anchors = new Map(), walker = document.createTreeWalker(code, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let offset = 0, node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === Node.TEXT_NODE) offset += node.textContent.length;
      else if (node.id) {
        const line = raw.slice(0, offset).split(newline).length - 1;
        anchors.set(line, [...(anchors.get(line) || []), node.id]);
      }
    }
    const content = document.createDocumentFragment();
    raw.split(newline).forEach((text, index) => {
      if (index) content.append(document.createTextNode(newline));
      const line = document.createElement("span"), number = document.createElement("span"), body = document.createElement("span");
      line.className = "code-line"; number.className = "code-ln"; number.dataset.line = String(index + 1); number.setAttribute("aria-hidden", "true"); body.className = "code-txt";
      for (const id of anchors.get(index) || []) { const anchor = document.createElement("span"); anchor.id = id; body.append(anchor); }
      body.append(paint(text)); line.append(number, body); content.append(line);
    });
    code.replaceChildren(content); code.classList.add("code-source");
    code.addEventListener("copy", event => {
      const selection = getSelection();
      if (!selection?.rangeCount || !event.clipboardData) return;
      const range = selection.getRangeAt(0);
      if (code.contains(range.commonAncestorContainer)) { event.clipboardData.setData("text/plain", range.toString()); event.preventDefault(); }
    });
  }
  function heading(box) {
    const section = box.closest(".field-block,section");
    const title = section?.querySelector("h2,h3,h4")?.textContent.trim();
    return title || document.querySelector(".article-head h1,h1")?.textContent.trim() || "Concord";
  }
  function setup({ copy, t, motion }) {
    const preIds = new Map([...document.querySelectorAll(".prose pre")].map((pre, index) => [pre, index]));
    for (const pre of preIds.keys()) {
      if (!pre.querySelector("code")) continue;
      if (!pre.closest(".codebox")) {
        const table = pre.closest("table.highlighttable"), wrapper = table ? (table.closest(".highlight") || table) : null;
        const box = document.createElement("div"); box.className = "codebox";
        if (wrapper?.parentNode) wrapper.replaceWith(box); else pre.before(box);
        box.append(pre);
      }
    }
    document.querySelectorAll(".prose .codebox").forEach((box, index) => {
      if (states.has(box)) return;
      const panels = [...box.querySelectorAll("pre")].filter(pre => pre.querySelector("code")).map(pre => {
        const code = pre.querySelector("code"), raw = code.textContent;
        pre.id ||= "reader-code-" + preIds.get(pre);
        pre.classList.add("code", "reader-code-numbered");
        pre.tabIndex = 0; decorate(code, raw);
        return { pre, code, raw, label: pre.dataset.codeLabel || "YAML" };
      });
      if (!panels.length) return;
      let head = box.querySelector(":scope > .codehead");
      if (!head) { head = document.createElement("div"); head.className = "codehead"; box.prepend(head); }
      const title = head.querySelector(".codehead-file")?.textContent.trim() || heading(box);
      const language = box.dataset.codeFormat || (panels[0].code.className.split(" ").find(name => name.startsWith("language-")) || "language-code").slice(9).toUpperCase();
      const left = document.createElement("div"), caption = document.createElement("span"), sub = document.createElement("span"), actions = document.createElement("div");
      left.className = "codehead-left"; caption.className = "codehead-file"; caption.id = "code-caption-" + index; caption.textContent = title; caption.title = title; sub.className = "codehead-sub"; sub.textContent = language; left.append(caption, sub);
      actions.className = "reader-code-actions codebuttons";
      head.replaceChildren(left, actions); box.setAttribute("role", "group"); box.setAttribute("aria-labelledby", caption.id);
      let drawer = box.querySelector(":scope > .code-drawer"), inner = drawer?.firstElementChild;
      if (!drawer) { drawer = document.createElement("div"); drawer.className = "code-drawer"; inner = document.createElement("div"); inner.className = "code-drawer-inner"; drawer.append(inner); box.append(drawer); }
      drawer.id ||= "code-drawer-" + index;
      panels.forEach(panel => { inner.append(panel.pre); panel.pre.setAttribute("aria-label", title + " / " + language); });
      const lineButton = document.createElement("button"), foldButton = document.createElement("button"), copyButton = document.createElement("button");
      for (const [button, action, label] of [[lineButton,"lines",t.lines],[foldButton,"collapse",t.collapse],[copyButton,"copy",t.codeCopy]]) { button.type = "button"; button.dataset.codeAction = action; button.textContent = label; button.title = label; button.setAttribute("aria-label", label); }
      lineButton.setAttribute("aria-pressed", "true"); foldButton.setAttribute("aria-expanded", "true"); foldButton.setAttribute("aria-controls", drawer.id);
      actions.append(lineButton, foldButton, copyButton);
      const state = { box, drawer, panels, active: 0, expanded: true, sequence: 0, tabs: [] };
      states.set(box, state);
      function settle(open, sequence) {
        if (state.sequence !== sequence) return;
        panels.forEach((panel, n) => { panel.pre.hidden = !open || n !== state.active; panel.pre.dataset.visibilityState = open && n === state.active ? "visible" : "hidden"; });
        drawer.dataset.visibilityState = open ? "visible" : "hidden"; box.dataset.codeExpanded = String(open);
      }
      function expand(open, immediate = false) {
        const sequence = ++state.sequence; state.expanded = open;
        if (open) panels[state.active].pre.hidden = false;
        drawer.getBoundingClientRect();
        drawer.inert = !open; box.classList.toggle("collapsed", !open);
        foldButton.textContent = open ? t.collapse : t.expand; foldButton.setAttribute("aria-expanded", String(open)); foldButton.setAttribute("aria-label", open ? t.collapse : t.expand);
        drawer.dataset.visibilityState = open ? "entering" : "closing"; panels[state.active].pre.dataset.visibilityState = drawer.dataset.visibilityState;
        const animations = drawer.getAnimations();
        if (immediate || !motion?.enabled()) { animations.forEach(animation => animation.finish()); settle(open, sequence); }
        else Promise.all(animations.map(animation => animation.finished.catch(() => {}))).then(() => settle(open, sequence));
      }
      function activate(n, animate = true) {
        state.active = n; ++state.sequence;
        drawer.getAnimations().forEach(animation => animation.finish());
        panels.forEach((panel, index) => { panel.pre.hidden = index !== n || !state.expanded; });
        state.tabs.forEach((tab, index) => { tab.tabIndex = index === n ? 0 : -1; tab.setAttribute("aria-selected", String(index === n)); tab.classList.toggle("active", index === n); });
        if (animate && state.expanded) motion?.pulse(panels[n].pre);
        settle(state.expanded, state.sequence);
      }
      state.expand = expand; state.activate = activate;
      lineButton.addEventListener("click", () => { const on = lineButton.getAttribute("aria-pressed") !== "true"; lineButton.setAttribute("aria-pressed", String(on)); box.classList.toggle("no-ln", !on); panels.forEach(panel => panel.pre.classList.toggle("reader-code-numbered", on)); });
      foldButton.addEventListener("click", () => expand(!state.expanded));
      copyButton.addEventListener("click", async () => { if (await copy(panels[state.active].raw)) { copyButton.textContent = t.copied; setTimeout(() => { copyButton.textContent = t.codeCopy; }, 1500); } });
      if (panels.length > 1) {
        const tabs = document.createElement("div"); tabs.className = "code-tabs"; tabs.setAttribute("role", "tablist"); tabs.setAttribute("aria-label", title);
        panels.forEach((panel, n) => {
          const tab = document.createElement("button"); tab.type = "button"; tab.className = "code-tab"; tab.id = "code-tab-" + index + "-" + n; tab.textContent = panel.label; tab.setAttribute("role", "tab"); tab.setAttribute("aria-controls", panel.pre.id); panel.pre.setAttribute("role", "tabpanel"); panel.pre.setAttribute("aria-labelledby", tab.id);
          tab.addEventListener("click", () => activate(n));
          tab.addEventListener("keydown", event => { let next; if (event.key === "ArrowRight") next = (n + 1) % panels.length; else if (event.key === "ArrowLeft") next = (n + panels.length - 1) % panels.length; else if (event.key === "Home") next = 0; else if (event.key === "End") next = panels.length - 1; else return; event.preventDefault(); activate(next); state.tabs[next].focus(); });
          state.tabs.push(tab); tabs.append(tab);
        });
        head.after(tabs);
      }
      activate(0, false);
    });
    revealHash();
  }
  function revealHash() {
    let anchor; try { anchor = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return; }
    const box = anchor?.closest(".codebox"), state = states.get(box);
    if (!state) return;
    const index = state.panels.findIndex(panel => panel.pre.contains(anchor) || panel.pre === anchor);
    if (index >= 0) { state.activate(index, false); state.expand(true, true); anchor.scrollIntoView({ block: "center", behavior: "instant" }); }
  }
  addEventListener("hashchange", revealHash);
  addEventListener("beforeprint", () => { for (const state of states.values()) { state.box.classList.remove("collapsed"); state.panels.forEach(panel => { panel.pre.hidden = false; }); } });
  addEventListener("afterprint", () => { for (const state of states.values()) state.expand(state.expanded, true); });
  window.ConcordCode = { setup };
})();
