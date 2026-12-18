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
  const tones = ["brass", "celadon", "slate", "clay"],
    defaults = {
      size: 16,
      measure: 70,
      density: "comfortable",
      motion: "standard",
      duration: 225,
      tone: "brass",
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
  function forcedInspection() {
    let grid = false,
      trace = false;
    const on = new Set(["", "1", "true", "on", "all", "both"]),
      off = /^(0|false|off|no)$/i;
    try {
      const params = new URLSearchParams(window.location.search);
      for (const key of ["inspect", "check"]) {
        for (const raw of params.getAll(key)) {
          const value = raw.trim().toLowerCase();
          if (on.has(value)) {
            grid = true;
            trace = true;
            continue;
          }
          if (off.test(value)) continue;
          const parts = value.split(/[+,\s]+/).filter(Boolean);
          if (parts.includes("grid")) grid = true;
          if (parts.includes("trace") || parts.includes("trace-mode")) trace = true;
        }
      }
      for (const key of ["grid", "trace"]) {
        if (!params.has(key)) continue;
        const values = params.getAll(key);
        if (!values.some((value) => !off.test(value.trim()))) continue;
        if (key === "grid") grid = true;
        else trace = true;
      }
    } catch {}
    return { grid, trace };
  }
  const inspection = forcedInspection();
  if (inspection.grid) root.dataset.grid = "on";
  if (inspection.trace) root.dataset.traceMode = "on";
  const stored = read("concord-reader", {});
  let prefs = {
      size: clamp(stored.size, 15, 21, 16),
      measure: clamp(stored.measure, 54, 84, 70),
      density: stored.density === "compact" ? "compact" : "comfortable",
      motion: stored.motion === "reduced" ? "reduced" : "standard",
      duration: clamp(stored.duration, 0, 500, 225),
      tone: tones.includes(stored.tone) ? stored.tone : "brass",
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
    root.dataset.tone = prefs.tone;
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
    document
      .querySelectorAll("[data-tone-value]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(b.dataset.toneValue === prefs.tone),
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
  document.querySelectorAll("[data-tone-value]").forEach((b) =>
    b.addEventListener("click", () => {
      prefs.tone = b.dataset.toneValue;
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
