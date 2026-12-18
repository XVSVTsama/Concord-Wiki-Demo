(() => {
  const root = document.documentElement;
  const tones = ["brass", "celadon", "slate", "clay"];
  root.classList.add("js");
  root.dataset.tone = "brass";
  try {
    root.dataset.theme =
      localStorage.getItem("concord-theme") === "light" ? "light" : "dark";
    const p = JSON.parse(localStorage.getItem("concord-reader") || "{}");
    if (tones.includes(p.tone)) root.dataset.tone = p.tone;
    if (Number.isFinite(p.size))
      root.style.setProperty(
        "--reader-size",
        Math.min(21, Math.max(15, p.size)) + "px",
      );
    if (Number.isFinite(p.measure))
      root.style.setProperty(
        "--reader-measure",
        Math.min(84, Math.max(54, p.measure)) + "ch",
      );
    if (Number.isFinite(p.duration))
      root.style.setProperty(
        "--duration",
        Math.min(500, Math.max(0, p.duration)) + "ms",
      );
    root.dataset.density = p.density === "compact" ? "compact" : "comfortable";
    root.dataset.motion = p.motion === "reduced" ? "reduced" : "standard";
  } catch {}
  document
    .querySelector("meta[name=theme-color]")
    ?.setAttribute(
      "content",
      root.dataset.theme === "light" ? "#eeebe3" : "#171815",
    );
})();
