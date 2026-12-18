(() => {
  "use strict";
  const motion = window.ConcordMotion;
  const showModal = (node) =>
    motion ? motion.showDialog(node) : node.showModal();
  const closeModal = (node) =>
    motion ? motion.closeDialog(node) : node.close();
  const dialog = document.getElementById("tools-dialog");
  if (!dialog) return;
  const t = JSON.parse(document.getElementById("reader-i18n").textContent),
    root = document.documentElement,
    $ = (id) => document.getElementById(id);
  const defaults = {
    size: 16,
    measure: 70,
    density: "comfortable",
    motion: "standard",
    duration: 225,
  };
  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }
  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }
  const clamp = (value, min, max, fallback) =>
    Number.isFinite(Number(value))
      ? Math.min(max, Math.max(min, Number(value)))
      : fallback;
  const stored = read("concord-reader", {});
  let prefs = {
      size: clamp(stored.size, 15, 21, 16),
      measure: clamp(stored.measure, 54, 84, 70),
      density: stored.density === "compact" ? "compact" : "comfortable",
      motion: stored.motion === "reduced" ? "reduced" : "standard",
      duration: clamp(stored.duration, 0, 500, 225),
    },
    lastTrigger,
    toastTimer;
  function toast(text) {
    $("reader-toast").textContent = text;
    if (motion) motion.visibility($("reader-toast"), true);
    else $("reader-toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (motion) motion.visibility($("reader-toast"), false);
      else $("reader-toast").hidden = true;
    }, 2500);
  }
  function copyFallback(text) {
    const area = document.createElement("textarea"),
      previousFocus = document.activeElement;
    area.value = text;
    area.className = "reader-copy-buffer";
    (document.querySelector("dialog[open]") || document.body).append(area);
    try {
      area.select();
      if (!document.execCommand("copy")) throw Error("copy");
    } finally {
      area.remove();
      previousFocus?.focus({ preventScroll: true });
    }
  }
  async function copy(text) {
    try {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          copyFallback(text);
        }
      } else copyFallback(text);
      toast(t.copied);
      return true;
    } catch {
      toast(t.copyFailed);
      return false;
    }
  }
  function apply() {
    root.style.setProperty("--reader-size", prefs.size + "px");
    root.style.setProperty("--reader-measure", prefs.measure + "ch");
    root.style.setProperty("--duration", prefs.duration + "ms");
    root.dataset.density = prefs.density;
    root.dataset.motion = prefs.motion;
    for (const key of ["size", "measure", "duration"]) {
      $("reader-" + key).value = String(prefs[key]);
      $("reader-" + key + "-value").textContent =
        prefs[key] +
        (key === "size" ? " px" : key === "measure" ? " ch" : " ms");
    }
    document
      .querySelectorAll("[data-density-value]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(b.dataset.densityValue === prefs.density),
        ),
      );
    document
      .querySelectorAll("[data-motion-value]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(b.dataset.motionValue === prefs.motion),
        ),
      );
    save("concord-reader", prefs);
    document.dispatchEvent(new CustomEvent("concord:reader"));
  }
  for (const key of ["size", "measure", "duration"])
    $("reader-" + key).addEventListener("input", (e) => {
      prefs[key] = Number(e.target.value);
      apply();
    });
  document.querySelectorAll("[data-density-value]").forEach((b) =>
    b.addEventListener("click", () => {
      prefs.density = b.dataset.densityValue;
      apply();
    }),
  );
  document.querySelectorAll("[data-motion-value]").forEach((b) =>
    b.addEventListener("click", () => {
      prefs.motion = b.dataset.motionValue;
      apply();
    }),
  );
  apply();
  function open(trigger) {
    lastTrigger = trigger || document.activeElement;
    showModal(dialog);
    const section = $("tool-" + trigger?.dataset.toolFocus);
    if (section) {
      if (motion) motion.disclose(section, true);
      else section.open = true;
      section.scrollIntoView({ block: "start" });
    }
  }
  document
    .querySelectorAll("[data-open-tools]")
    .forEach((b) => b.addEventListener("click", () => open(b)));
  document
    .querySelector("[data-tools-close]")
    .addEventListener("click", () => closeModal(dialog));
  dialog.addEventListener("close", () => lastTrigger?.focus());
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closeModal(dialog);
    }
  });
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      closeModal(dialog);
  });
  $("reader-reset").addEventListener("click", () => {
    const reset = $("reader-reset-dialog");
    reset.returnValue = "cancel";
    showModal(reset);
  });
  $("reader-reset-dialog").addEventListener("close", (e) => {
    if (e.target.returnValue === "confirm") {
      prefs = { ...defaults };
      apply();
      toast(t.resetDone);
    }
    $("reader-reset").focus();
  });
  $("reader-motion-preview").addEventListener("click", () =>
    $("motion-preview-dot").classList.toggle("motion-shift"),
  );
  $("reader-grid-toggle").addEventListener(
    "change",
    (e) => (root.dataset.grid = e.target.checked ? "on" : "off"),
  );
  let traceOrigin;
  const panel = $("trace-panel");
  function closeTrace() {
    if (motion) motion.visibility(panel, false);
    else panel.hidden = true;
    traceOrigin?.focus();
  }
  $("trace-close").addEventListener("click", closeTrace);
  panel.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closeTrace();
    }
  });
  $("reader-trace-toggle").addEventListener("change", (e) => {
    root.dataset.traceMode = e.target.checked ? "on" : "off";
    if (e.target.checked) closeModal(dialog);
    else closeTrace();
  });
  function inspectTarget(target, button) {
    traceOrigin = button;
    $("trace-kind").textContent =
      "TRACE / " + (target.dataset.trace === "field" ? t.field : t.component);
    $("trace-title").textContent = target.dataset.traceTitle || t.traceTitle;
    $("trace-detail").textContent = target.dataset.traceDetail || "";
    $("trace-version").textContent =
      target.dataset.trace === "field"
        ? t.version + ": " + (target.dataset.traceVersion || t.unspecified)
        : "";
    const link = $("trace-source");
    link.hidden = true;
    link.removeAttribute("href");
    try {
      const url = new URL(target.dataset.traceSource);
      if (["https:", "http:"].includes(url.protocol)) {
        link.href = url.href;
        link.hidden = false;
      }
    } catch {}
    if (motion) motion.visibility(panel, true);
    else panel.hidden = false;
    panel.focus();
  }
  function setupTrace() {
    document.querySelectorAll("[data-trace]").forEach((target) => {
      if (target.closest("table, .table-wrap, .table-scroll-wrapper")) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "trace-hotspot";
      button.textContent = "TRACE";
      button.setAttribute(
        "aria-label",
        "TRACE: " + (target.dataset.traceTitle || t.traceTitle),
      );
      button.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        inspectTarget(target, button);
      });
      target.classList.add("trace-target");
      target.append(button);
    });
  }
  function luminance(value) {
    const node = document.createElement("span");
    node.style.color = value;
    node.hidden = true;
    document.body.append(node);
    const color = getComputedStyle(node).color;
    node.remove();
    return (color.match(/[0-9.]+/g) || [])
      .slice(0, 3)
      .map(Number)
      .map((v) => {
        v /= 255;
        return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      })
      .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  }
  function renderPalette() {
    const style = getComputedStyle(root),
      list = $("reader-palette");
    list.replaceChildren();
    for (const token of [
      "--bg",
      "--panel",
      "--fg",
      "--soft",
      "--gold-bright",
    ]) {
      const value = style.getPropertyValue(token).trim(),
        button = document.createElement("button"),
        swatch = document.createElement("span"),
        label = document.createElement("span"),
        code = document.createElement("code");
      button.className = "palette-token";
      button.type = "button";
      swatch.className = "palette-swatch";
      swatch.style.background = value;
      swatch.setAttribute("aria-hidden", "true");
      label.textContent = token;
      code.textContent = value;
      button.append(swatch, label, code);
      button.setAttribute("aria-label", t.copy + " " + token + " " + value);
      button.addEventListener("click", () => copy(value));
      list.append(button);
    }
    const a = luminance(style.getPropertyValue("--fg")),
      b = luminance(style.getPropertyValue("--bg"));
    $("reader-contrast").textContent =
      ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2) + ":1";
  }
  renderPalette();
  document.addEventListener("concord:theme", renderPalette);
  let mode = "rule";
  function config() {
    const port = $("config-mixed-port"),
      valid = port.validity.valid && Number.isInteger(Number(port.value));
    port.setAttribute("aria-invalid", String(!valid));
    $("config-port-error").textContent = valid ? "" : t.invalidPort;
    document.querySelector('[data-copy-target="config-snippet"]').disabled =
      !valid;
    $("config-mode-detail").textContent = t[mode];
    document
      .querySelectorAll("[data-config-mode]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.configMode === mode)),
      );
    if (valid)
      $("config-snippet").textContent = [
        "mode: " + mode,
        "allow-lan: " + $("config-allow-lan").checked,
        "mixed-port: " + Number(port.value),
      ].join(String.fromCharCode(10));
  }
  document.querySelectorAll("[data-config-mode]").forEach((b) =>
    b.addEventListener("click", () => {
      mode = b.dataset.configMode;
      config();
    }),
  );
  $("config-mixed-port").addEventListener("input", config);
  $("config-allow-lan").addEventListener("change", config);
  config();
  $("config-compare").addEventListener("change", (e) => {
    const on = e.target.checked;
    if (motion) motion.visibility($("config-before"), on);
    else $("config-before").hidden = !on;
    for (const node of [$("config-reveal"), $("config-reveal-label")]) {
      if (motion) motion.visibility(node, on, { collapse: true });
      else node.hidden = !on;
    }
    document
      .querySelector(".config-comparison")
      .classList.toggle("comparing", on);
  });
  $("config-reveal").addEventListener("input", (e) =>
    document
      .querySelector(".config-comparison")
      .style.setProperty(
        "--comparison-split",
        Number(e.target.value) / (100 - Number(e.target.value)) + "fr",
      ),
  );
  document
    .querySelectorAll("[data-copy-target]")
    .forEach((b) =>
      b.addEventListener("click", () =>
        copy($(b.dataset.copyTarget).textContent),
      ),
    );
  window.ConcordCode?.setup({ copy, t, motion });
  document.querySelectorAll(".prose table").forEach((table) => {
    let wrap = table.closest(".table-wrap, .table-scroll-wrapper");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "table-wrap";
      table.before(wrap);
      wrap.append(table);
    }
    if (!wrap.hasAttribute("tabindex")) wrap.tabIndex = 0;
    if (!wrap.hasAttribute("role")) wrap.setAttribute("role", "region");
    if (!wrap.hasAttribute("aria-label")) {
      wrap.setAttribute("aria-label", table.caption?.textContent.trim() || t.tableRegion);
    }
  });
  const checks = read("concord-reader-checklist", []),
    checkInputs = [...document.querySelectorAll("[data-reader-check]")];
  function updateChecks() {
    const values = checkInputs.map((input) => input.checked);
    save("concord-reader-checklist", values);
    $("reader-check-status").textContent =
      values.filter(Boolean).length + " / " + values.length + " " + t.done;
  }
  checkInputs.forEach((input, i) => {
    input.checked = checks[i] === true;
    input.addEventListener("change", updateChecks);
  });
  updateChecks();
  setupTrace();
})();
