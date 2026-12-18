import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";

const { chromium } = await import(process.env.CONCORD_PLAYWRIGHT || "/tmp/concord-north-browser/node_modules/playwright/index.mjs");
const base = process.env.CONCORD_PREVIEW_URL || "http://127.0.0.1:8765/";
const siteOrigin = new URL(base).origin;
const outputDir = path.resolve(".preview");
const screenshotDir = path.join(outputDir, "screenshots");
const reportPath = path.join(outputDir, "motion-report.json");
const reports = [];
const errors = [];
const blockedExternal = [];
const screenshots = [];
let browser;

async function withPage(options, run) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: "no-preference",
    serviceWorkers: "block",
    ...options,
  });
  await context.addInitScript(() => {
    try { window.__motionInitialReader = localStorage.getItem("concord-reader"); }
    catch { window.__motionInitialReader = "unavailable"; }
  });
  await context.route("**/*", async (route) => {
    const url = route.request().url();
    if (url.startsWith("http://") || url.startsWith("https://")) {
      if (new URL(url).origin !== siteOrigin) {
        blockedExternal.push(url);
        await route.abort();
        return;
      }
    }
    await route.continue();
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push({ url: page.url(), message: error.message }));
  try { return await run(page); }
  finally { await context.close(); }
}

async function visit(page, route = "", waitUntil = "domcontentloaded") {
  const response = await page.goto(new URL(route, base).href, { waitUntil });
  assert(response, `No response for ${route || base}`);
  assert.equal(response.status(), 200, `Unexpected status for ${route || base}`);
}

async function check(name, run) {
  const evidence = await run();
  reports.push({ name, status: "passed", evidence });
}

async function waitMotionState(page, selector, state, timeout = 2500) {
  await page.waitForFunction(({ selector, state }) => {
    const element = document.querySelector(selector);
    return element?.getAttribute("data-motion-state") === state;
  }, { selector, state }, { polling: "raf", timeout });
}

async function waitDisclosureState(page, selector, state, timeout = 2500) {
  await page.waitForFunction(({ selector, state }) => {
    const element = document.querySelector(selector);
    return element?.getAttribute("data-disclosure-state") === state;
  }, { selector, state }, { polling: "raf", timeout });
}

async function waitForOpacityInterpolation(page, selector) {
  return page.locator(selector).evaluate(element => {
    const animation = element.getAnimations().find(a => a.effect?.getKeyframes().some(frame => frame.translate !== undefined));
    if (!animation) throw new Error("No active dialog transition for " + element.id);
    const prior = animation.currentTime, timing = animation.effect.getTiming();
    animation.pause();
    animation.currentTime = Number(timing.delay) + Number(timing.duration) * .3;
    const style = getComputedStyle(element);
    const result = { opacity: Number(style.opacity), height: element.getBoundingClientRect().height, translate: style.translate, duration: timing.duration, sampledProgress: .3 };
    animation.currentTime = prior;
    animation.play();
    if (!(result.opacity > 0 && result.opacity < 1)) throw new Error("Dialog opacity did not interpolate");
    return result;
  });
}

async function waitForDrawerSlide(page, selector, expected) {
  return page.locator(selector).evaluate((element, expected) => {
    const animation = element.getAnimations().find(a => a.effect?.getKeyframes().some(frame => frame.translate !== undefined));
    if (!animation) throw new Error("No active drawer transition for " + selector);
    const prior = animation.currentTime, timing = animation.effect.getTiming();
    animation.pause();
    animation.currentTime = Number(timing.delay) + Number(timing.duration) * .3;
    const style = getComputedStyle(element), rect = element.getBoundingClientRect();
    const result = { opacity: Number(style.opacity), translate: style.translate, width: rect.width, duration: timing.duration, easing: timing.easing, backdropDuration: getComputedStyle(element, "::backdrop").animationDuration, sampledProgress: .3 };
    animation.currentTime = prior;
    animation.play();
    if (result.opacity !== 1) throw new Error("Drawer must remain opaque: " + result.opacity);
    const offset = Number.parseFloat(result.translate);
    if (!(offset > 0 && offset < result.width + 1)) throw new Error("Drawer must slide from the right: " + result.translate);
    if (result.duration !== expected.duration) throw new Error("Drawer duration mismatch: " + result.duration);
    if (result.backdropDuration !== expected.backdropDuration) throw new Error("Drawer backdrop duration mismatch: " + result.backdropDuration);
    if (!result.easing.includes("0.22")) throw new Error("Drawer easing drifted: " + result.easing);
    return result;
  }, expected);
}

async function waitForHeightBetween(page, selector, lower, upper) {
  await page.waitForFunction(({ selector, lower, upper }) => {
    const element = document.querySelector(selector);
    if (!element) return false;
    const height = element.getBoundingClientRect().height;
    return height > lower + 1 && height < upper - 1 && element.getAnimations().some((animation) => animation.playState === "running");
  }, { selector, lower, upper }, { polling: "raf", timeout: 1800 });
  return sample(page, selector);
}

async function waitNoRunning(page, selector) {
  await page.waitForFunction((selector) => {
    const element = document.querySelector(selector);
    return element && !element.getAnimations().some((animation) => animation.playState === "running");
  }, selector, { polling: "raf", timeout: 2500 });
}

async function sample(page, selector) {
  return page.locator(selector).evaluate((element) => {
    const style = getComputedStyle(element);
    const animations = element.getAnimations().map((animation) => {
      const timing = animation.effect?.getTiming?.() || {};
      const computed = animation.effect?.getComputedTiming?.() || {};
      return {
        playState: animation.playState,
        currentTime: Number.isFinite(animation.currentTime) ? animation.currentTime : null,
        duration: typeof timing.duration === "number" ? timing.duration : null,
        delay: typeof timing.delay === "number" ? timing.delay : null,
        progress: typeof computed.progress === "number" ? computed.progress : null,
      };
    });
    return {
      opacity: Number.parseFloat(style.opacity),
      height: Number.parseFloat(style.height),
      backgroundColor: style.backgroundColor,
      translate: style.translate,
      transform: style.transform,
      running: animations.filter((animation) => animation.playState === "running").length,
      animations,
    };
  });
}

async function openTools(page) {
  const trigger = page.locator(".header-actions [data-open-tools]");
  await trigger.click();
  await waitMotionState(page, "#tools-dialog", "open");
  return trigger;
}

async function assertNoOverflow(page) {
  const dimensions = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth }));
  assert(dimensions.scrollWidth <= dimensions.width + 1, JSON.stringify(dimensions));
  return dimensions;
}

async function capture(page, name) {
  const file = path.join(screenshotDir, name);
  await page.screenshot({ path: file, fullPage: true });
  screenshots.push(file);
}

async function writeReport(failure = null) {
  await fs.mkdir(screenshotDir, { recursive: true });
  await fs.writeFile(reportPath, JSON.stringify({ base, reports, errors, blockedExternal, screenshots, failure }, null, 2));
}

try {
  await fs.mkdir(screenshotDir, { recursive: true });
  browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });

  await check("fresh defaults and staggered hero entry", () => withPage({}, async (page) => {
    await visit(page, "", "commit");
    await page.waitForFunction(() => {
      const entries = [...document.querySelectorAll(".hero-copy > *")];
      return entries.length > 1 && entries.some((element) => element.getAnimations().some((animation) => animation.playState === "running"));
    }, null, { polling: "raf", timeout: 3000 });
    await page.waitForFunction(() => {
      const values = [...document.querySelectorAll(".hero-copy > *")].map(element => Number(getComputedStyle(element).opacity));
      return Math.max(...values) - Math.min(...values) > .03;
    }, null, { polling: "raf", timeout: 2000 });
    const start = await page.evaluate(() => {
      const root = document.documentElement;
      const entries = [...document.querySelectorAll(".hero-copy > *")].map((element) => ({
        opacity: Number.parseFloat(getComputedStyle(element).opacity),
        animations: element.getAnimations().filter((animation) => animation.playState === "running").map((animation) => {
          const timing = animation.effect?.getTiming?.() || {};
          return { delay: timing.delay, duration: timing.duration };
        }),
      }));
      return {
        initialReader: window.__motionInitialReader,
        motion: root.dataset.motion,
        effective: root.dataset.motionEffective,
        duration: Number.parseFloat(getComputedStyle(root).getPropertyValue("--duration")),
        apiEnabled: window.ConcordMotion?.enabled(),
        apiDuration: window.ConcordMotion?.duration(225),
        entries,
      };
    });
    assert.equal(start.initialReader, null, "context should start without saved Reader preferences");
    assert.equal(start.motion, "standard");
    assert.equal(start.effective, "on");
    assert.equal(start.duration, 225, "fresh Reader duration is 225ms");
    assert.equal(start.apiEnabled, true);
    assert.equal(start.apiDuration, 225);
    const animated = start.entries.filter((entry) => entry.animations.length);
    assert(animated.length >= 2, "multiple visible hero elements should animate");
    const delays = new Set(animated.flatMap((entry) => entry.animations.map((animation) => animation.delay)));
    assert(delays.size >= 2, "hero entry should use staggered start times");
    const opacities = animated.map((entry) => entry.opacity);
    assert(Math.max(...opacities) - Math.min(...opacities) > 0.03, "hero elements should be at different visible animation phases");
    await page.waitForFunction(() => [...document.querySelectorAll(".hero-copy > *")].every((element) => !element.getAnimations().some((animation) => animation.playState === "running")), null, { polling: "raf", timeout: 3500 });
    const settled = await page.locator(".hero-copy").evaluate((container) => [...container.children].map((element) => Number.parseFloat(getComputedStyle(element).opacity)));
    assert(settled.every((opacity) => opacity >= 0.99), "hero content should settle fully visible");
    await capture(page, "motion-home-settled.png");
    return { defaultDurationMs: start.duration, staggerDelaysMs: [...delays], sampledOpacities: opacities, settledOpacities: settled };
  }));

  await check("scroll reveals animate and settle visibly", () => withPage({ viewport: { width: 1440, height: 600 } }, async (page) => {
    await visit(page, "en/config/mitm/modules/surge/script/");
    await page.waitForFunction(() => document.querySelectorAll(".motion-pending").length > 0, null, { polling: "raf", timeout: 2500 });
    const target = page.locator(".motion-pending").first();
    await target.evaluate((element) => { element.id = "motion-test-reveal-target"; });
    await page.locator("#motion-test-reveal-target").scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const element = document.getElementById("motion-test-reveal-target");
      if (!element || element.dataset.revealed !== "true") return false;
      const opacity = Number.parseFloat(getComputedStyle(element).opacity);
      return opacity > 0.02 && opacity < 0.98 && element.getAnimations().some((animation) => animation.playState === "running");
    }, null, { polling: "raf", timeout: 2000 });
    const intermediate = await sample(page, "#motion-test-reveal-target");
    assert(intermediate.running > 0);
    await waitNoRunning(page, "#motion-test-reveal-target");
    const final = await sample(page, "#motion-test-reveal-target");
    assert(final.opacity >= 0.99);
    assert.equal(await page.locator("#motion-test-reveal-target").getAttribute("data-revealed"), "true");
    assert.equal(await page.locator("#motion-test-reveal-target").getAttribute("class").then((value) => value?.includes("motion-pending") || false), false);
    await capture(page, "motion-scroll-reveal.png");
    return { intermediate, final };
  }));

  await check("tools drawer slides from the right, Escape exit, and focus restoration", () => withPage({}, async (page) => {
    await visit(page, "en/config/general/");
    const trigger = page.locator(".header-actions [data-open-tools]");
    await trigger.click();
    await waitMotionState(page, "#tools-dialog", "entering");
    const entering = await waitForDrawerSlide(page, "#tools-dialog", { duration: 320, backdropDuration: "0.32s" });
    await waitMotionState(page, "#tools-dialog", "open");
    assert.equal(await page.locator("#tools-dialog").evaluate((dialog) => dialog.open), true);
    await capture(page, "motion-tools-dialog-open.png");
    await page.keyboard.press("Escape");
    await waitMotionState(page, "#tools-dialog", "closing");
    assert.equal(await page.locator("#tools-dialog").evaluate((dialog) => dialog.open), true, "dialog stays open during its exit animation");
    const closing = await waitForDrawerSlide(page, "#tools-dialog", { duration: 240, backdropDuration: "0.24s" });
    await waitMotionState(page, "#tools-dialog", "closed");
    assert.equal(await page.locator("#tools-dialog").evaluate((dialog) => dialog.open), false);
    assert.equal(await page.evaluate(() => document.activeElement === document.querySelector(".header-actions [data-open-tools]")), true, "focus returns to the opener");
    return { entering, closing };
  }));

  await check("navigation and reader drawers share one right-side slide contract", () => withPage({ viewport: { width: 390, height: 844 } }, async (page) => {
    await visit(page);
    const samples = {};
    for (const [name, trigger, selector] of [["nav", "[data-menu-toggle]", ".nav-dialog"], ["tools", ".header-actions [data-open-tools]", "#tools-dialog"]]) {
      await page.locator(trigger).click();
      await waitMotionState(page, selector, "entering");
      const entering = await waitForDrawerSlide(page, selector, { duration: 320, backdropDuration: "0.32s" });
      await waitMotionState(page, selector, "open");
      const width = await page.locator(selector).evaluate(element => element.getBoundingClientRect().width);
      await page.keyboard.press("Escape");
      await waitMotionState(page, selector, "closing");
      const closing = await waitForDrawerSlide(page, selector, { duration: 240, backdropDuration: "0.24s" });
      await waitMotionState(page, selector, "closed");
      samples[name] = { entering, closing, width };
    }
    for (const phase of ["entering", "closing"]) {
      for (const name of ["nav", "tools"]) {
        assert.equal(samples[name][phase].opacity, 1);
        assert.equal(samples[name][phase].duration, samples.nav[phase].duration);
        assert.equal(samples[name][phase].backdropDuration, samples.nav[phase].backdropDuration);
        assert.equal(samples[name][phase].easing, samples.nav[phase].easing);
      }
    }
    assert.equal(samples.nav.width, samples.tools.width);
    return samples;
  }));

  await check("search dialog follows the same animated Escape lifecycle", () => withPage({}, async (page) => {
    await visit(page);
    await page.locator("[data-open-search]").click();
    await waitMotionState(page, "#search-dialog", "entering");
    const entering = await waitForOpacityInterpolation(page, "#search-dialog");
    await waitMotionState(page, "#search-dialog", "open");
    await page.keyboard.press("Escape");
    await waitMotionState(page, "#search-dialog", "closing");
    const closing = await waitForOpacityInterpolation(page, "#search-dialog");
    await waitMotionState(page, "#search-dialog", "closed");
    assert.equal(await page.locator("#search-dialog").evaluate((dialog) => dialog.open), false);
    return { entering, closing };
  }));

  await check("details disclose with intermediate height, desired aria state, and reversible motion", () => withPage({}, async (page) => {
    await visit(page, "en/config/general/");
    await openTools(page);
    const details = page.locator("#tool-config");
    const summary = page.locator("#tool-config > summary");
    const initialHeight = await details.evaluate((element) => element.getBoundingClientRect().height);
    await summary.click();
    await waitDisclosureState(page, "#tool-config", "opening");
    const naturalHeight = await details.evaluate((element) => element.scrollHeight);
    const opening = await waitForHeightBetween(page, "#tool-config", initialHeight, naturalHeight);
    assert.equal(await details.evaluate((element) => element.open), true);
    assert.equal(await summary.getAttribute("aria-expanded"), "true");
    await waitDisclosureState(page, "#tool-config", "open");
    const expandedHeight = await details.evaluate((element) => element.getBoundingClientRect().height);
    assert(expandedHeight > initialHeight + 10);
    await summary.click();
    await waitDisclosureState(page, "#tool-config", "closing");
    const closing = await waitForHeightBetween(page, "#tool-config", 1, expandedHeight);
    assert.equal(await details.evaluate((element) => element.open), true, "details stays open until collapse ends");
    assert.equal(await summary.getAttribute("aria-expanded"), "false");
    await waitDisclosureState(page, "#tool-config", "closed");
    assert.equal(await details.evaluate((element) => element.open), false);
    const collapsedHeight = await details.evaluate((element) => element.getBoundingClientRect().height);
    assert(collapsedHeight < expandedHeight);
    await summary.evaluate((element) => element.click());
    await waitDisclosureState(page, "#tool-config", "opening");
    await page.waitForFunction(() => document.querySelector("#tool-config").getAnimations().some((animation) => animation.playState === "running"), null, { polling: "raf", timeout: 1000 });
    await summary.evaluate((element) => element.click());
    await waitDisclosureState(page, "#tool-config", "closing");
    await summary.evaluate((element) => element.click());
    await waitDisclosureState(page, "#tool-config", "opening");
    await waitDisclosureState(page, "#tool-config", "open");
    assert.equal(await details.evaluate((element) => element.open), true, "rapid reversal should settle in the latest requested state");
    assert.equal(await summary.getAttribute("aria-expanded"), "true");
    return { initialHeight, naturalHeight, opening, expandedHeight, closing, collapsedHeight, rapidReversal: "open" };
  }));

  await check("theme colors interpolate between dark and light", () => withPage({}, async (page) => {
    await visit(page);
    const before = await page.locator("body").evaluate((element) => getComputedStyle(element).backgroundColor);
    await page.locator("[data-theme-toggle]").click();
    await page.waitForFunction((before) => {
      const body = document.body;
      return document.documentElement.dataset.theme === "light" && getComputedStyle(body).backgroundColor !== before && body.getAnimations().some((animation) => animation.playState === "running");
    }, before, { polling: "raf", timeout: 1500 });
    const intermediate = await sample(page, "body");
    await waitNoRunning(page, "body");
    const final = await sample(page, "body");
    assert.notEqual(final.backgroundColor, before);
    assert.notEqual(intermediate.backgroundColor, before);
    assert.notEqual(intermediate.backgroundColor, final.backgroundColor, "color should be observed during interpolation");
    return { before, intermediate: intermediate.backgroundColor, final: final.backgroundColor, activeTransitions: intermediate.running };
  }));

  await check("code collapse and expansion animate height and settle accessibly", () => withPage({}, async (page) => {
    await visit(page, "en/config/mitm/modules/surge/script/");
    const code = page.locator(".prose .codebox").first();
    const pre = code.locator("pre").first();
    const drawer = code.locator(".code-drawer");
    const toggle = code.locator("[data-code-action=collapse]");
    assert(await pre.count());
    const fullHeight = await drawer.evaluate((element) => element.getBoundingClientRect().height);
    await toggle.click();
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    await page.waitForFunction(() => document.querySelector(".prose .codebox .code-drawer").dataset.visibilityState === "closing", null, { polling: "raf", timeout: 1000 });
    await page.waitForFunction((fullHeight) => {
      const element = document.querySelector(".prose .codebox .code-drawer");
      const opacity = Number.parseFloat(getComputedStyle(element).opacity);
      const height = element.getBoundingClientRect().height;
      return element.getAnimations().some((animation) => animation.playState === "running") && opacity > 0.02 && opacity < 0.98 && height > 1 && height < fullHeight - 1;
    }, fullHeight, { polling: "raf", timeout: 1800 });
    const collapsing = await sample(page, "#code-drawer-0");
    await page.waitForFunction(() => {
      const drawer = document.querySelector(".prose .codebox .code-drawer"), pre = document.querySelector(".prose .codebox pre");
      return pre.hidden && drawer.dataset.visibilityState === "hidden";
    }, null, { polling: "raf", timeout: 2500 });
    await toggle.click();
    assert.equal(await toggle.getAttribute("aria-expanded"), "true");
    await page.waitForFunction(() => document.querySelector(".prose .codebox .code-drawer").dataset.visibilityState === "entering", null, { polling: "raf", timeout: 1000 });
    await page.waitForFunction((fullHeight) => {
      const element = document.querySelector(".prose .codebox .code-drawer");
      const height = element.getBoundingClientRect().height;
      return !document.querySelector(".prose .codebox pre").hidden && element.getAnimations().some((animation) => animation.playState === "running") && height > 1 && height < fullHeight - 1;
    }, fullHeight, { polling: "raf", timeout: 1800 });
    const expanding = await sample(page, "#code-drawer-0");
    await page.waitForFunction(() => {
      const drawer = document.querySelector(".prose .codebox .code-drawer"), pre = document.querySelector(".prose .codebox pre");
      return !pre.hidden && drawer.dataset.visibilityState === "visible" && !drawer.getAnimations().some((animation) => animation.playState === "running");
    }, null, { polling: "raf", timeout: 2500 });
    const finalHeight = await drawer.evaluate((element) => element.getBoundingClientRect().height);
    assert(finalHeight > fullHeight - 2);
    return { fullHeight, collapsing, expanding, finalHeight };
  }));

  await check("Reader reduced motion finishes an active disclosure and reveals pending content", () => withPage({ viewport: { width: 1440, height: 600 } }, async (page) => {
    await visit(page, "en/config/mitm/modules/surge/script/");
    await page.waitForFunction(() => document.querySelectorAll(".motion-pending").length > 0, null, { polling: "raf", timeout: 2500 });
    await openTools(page);
    await page.locator("#tool-config > summary").evaluate((element) => element.click());
    await waitDisclosureState(page, "#tool-config", "opening");
    await page.locator("#reader-motion-reduced").evaluate((element) => element.click());
    await page.waitForFunction(() => {
      const root = document.documentElement;
      return root.dataset.motion === "reduced" && root.dataset.motionEffective === "off" && document.querySelector("#tool-config").dataset.disclosureState === "open";
    }, null, { polling: "raf", timeout: 1200 });
    const result = await page.evaluate(() => ({
      motion: document.documentElement.dataset.motion,
      effective: document.documentElement.dataset.motionEffective,
      pending: document.querySelectorAll(".motion-pending").length,
      revealed: document.querySelectorAll("[data-revealed=true]").length,
      detailsOpen: document.querySelector("#tool-config").open,
      running: [...document.querySelectorAll("#tools-dialog, #tool-config")].reduce((count, element) => count + element.getAnimations().filter((animation) => animation.playState === "running").length, 0),
    }));
    assert.equal(result.pending, 0);
    assert(result.revealed > 0);
    assert.equal(result.detailsOpen, true);
    assert.equal(result.running, 0);
    return result;
  }));

  await check("zero Reader duration finishes an active disclosure and reveals pending content", () => withPage({ viewport: { width: 1440, height: 600 } }, async (page) => {
    await visit(page, "en/config/mitm/modules/surge/script/");
    await page.waitForFunction(() => document.querySelectorAll(".motion-pending").length > 0, null, { polling: "raf", timeout: 2500 });
    await openTools(page);
    await page.locator("#tool-config > summary").evaluate((element) => element.click());
    await waitDisclosureState(page, "#tool-config", "opening");
    await page.locator("#reader-duration").evaluate((element) => {
      element.value = "0";
      element.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await page.waitForFunction(() => {
      const root = document.documentElement;
      return root.dataset.motionEffective === "off" && getComputedStyle(root).getPropertyValue("--duration").trim() === "0ms" && document.querySelector("#tool-config").dataset.disclosureState === "open";
    }, null, { polling: "raf", timeout: 1200 });
    const result = await page.evaluate(() => ({
      motion: document.documentElement.dataset.motion,
      effective: document.documentElement.dataset.motionEffective,
      duration: getComputedStyle(document.documentElement).getPropertyValue("--duration").trim(),
      pending: document.querySelectorAll(".motion-pending").length,
      revealed: document.querySelectorAll("[data-revealed=true]").length,
      running: [...document.querySelectorAll("#tools-dialog, #tool-config")].reduce((count, element) => count + element.getAnimations().filter((animation) => animation.playState === "running").length, 0),
    }));
    assert.equal(result.pending, 0);
    assert(result.revealed > 0);
    assert.equal(result.running, 0);
    return result;
  }));

  await check("OS reduced motion takes effect live during dialog entry", () => withPage({ viewport: { width: 1440, height: 600 } }, async (page) => {
    await visit(page, "en/config/mitm/modules/surge/script/");
    await page.waitForFunction(() => document.querySelectorAll(".motion-pending").length > 0, null, { polling: "raf", timeout: 2500 });
    await page.locator(".header-actions [data-open-tools]").click();
    await waitMotionState(page, "#tools-dialog", "entering");
    const before = await sample(page, "#tools-dialog");
    assert(before.running > 0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(() => document.documentElement.dataset.motionEffective === "off" && document.querySelector("#tools-dialog").dataset.motionState === "open", null, { polling: "raf", timeout: 1200 });
    const result = await page.evaluate(() => ({
      reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
      effective: document.documentElement.dataset.motionEffective,
      pending: document.querySelectorAll(".motion-pending").length,
      revealed: document.querySelectorAll("[data-revealed=true]").length,
      open: document.querySelector("#tools-dialog").open,
      running: document.querySelector("#tools-dialog").getAnimations().filter((animation) => animation.playState === "running").length,
    }));
    assert.equal(result.reduced, true);
    assert.equal(result.pending, 0);
    assert(result.revealed > 0);
    assert.equal(result.open, true);
    assert.equal(result.running, 0);
    return { before, result };
  }));

  await check("mobile navigation animates, closes on Escape, and cleans up on desktop resize", () => withPage({ viewport: { width: 390, height: 844 } }, async (page) => {
    await visit(page);
    const trigger = page.locator("[data-menu-toggle]");
    await trigger.click();
    await waitMotionState(page, ".nav-dialog", "entering");
    const entering = await waitForDrawerSlide(page, ".nav-dialog", { duration: 320, backdropDuration: "0.32s" });
    await waitMotionState(page, ".nav-dialog", "open");
    assert.equal(await trigger.getAttribute("aria-expanded"), "true");
    await assertNoOverflow(page);
    await capture(page, "motion-mobile-drawer-open.png");
    await page.keyboard.press("Escape");
    await waitMotionState(page, ".nav-dialog", "closing");
    const closing = await waitForDrawerSlide(page, ".nav-dialog", { duration: 240, backdropDuration: "0.24s" });
    await waitMotionState(page, ".nav-dialog", "closed");
    assert.equal(await trigger.getAttribute("aria-expanded"), "false");
    assert.equal(await page.evaluate(() => document.activeElement === document.querySelector("[data-menu-toggle]")), true);
    await trigger.click();
    await waitMotionState(page, ".nav-dialog", "open");
    await page.setViewportSize({ width: 1100, height: 844 });
    await waitMotionState(page, ".nav-dialog", "closed");
    const cleanup = await page.evaluate(() => ({
      expanded: document.querySelector("[data-menu-toggle]").getAttribute("aria-expanded"),
      modalLock: document.documentElement.classList.contains("modal-open"),
      navInDrawer: !!document.querySelector(".nav-dialog #site-navigation"),
      focusRestored: document.activeElement === document.querySelector(".brand"),
    }));
    assert.equal(cleanup.expanded, "false");
    assert.equal(cleanup.modalLock, false);
    assert.equal(cleanup.navInDrawer, false);
    assert.equal(cleanup.focusRestored, true);
    await assertNoOverflow(page);
    return { entering, closing, cleanup };
  }));

  await check("nested reset dialog Escape closes only the top dialog first", () => withPage({}, async (page) => {
    await visit(page, "en/config/general/");
    const trigger = await openTools(page);
    await page.locator("#reader-reset").click();
    await waitMotionState(page, "#reader-reset-dialog", "entering");
    const entering = await waitForOpacityInterpolation(page, "#reader-reset-dialog");
    await waitMotionState(page, "#reader-reset-dialog", "open");
    await page.keyboard.press("Escape");
    await waitMotionState(page, "#reader-reset-dialog", "closing");
    const closing = await waitForOpacityInterpolation(page, "#reader-reset-dialog");
    await waitMotionState(page, "#reader-reset-dialog", "closed");
    assert.equal(await page.locator("#reader-reset-dialog").evaluate((dialog) => dialog.open), false);
    assert.equal(await page.locator("#tools-dialog").evaluate((dialog) => dialog.open), true, "parent dialog remains open");
    await page.keyboard.press("Escape");
    await waitMotionState(page, "#tools-dialog", "closing");
    await waitMotionState(page, "#tools-dialog", "closed");
    assert.equal(await page.evaluate(() => document.activeElement === document.querySelector(".header-actions [data-open-tools]")), true);
    return { entering, closing, parentClosedAfterSecondEscape: true, focusRestored: true };
  }));

  await check("JavaScript-disabled documentation and navigation remain visible", () => withPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } }, async (page) => {
    await visit(page, "en/config/general/");
    assert.equal(await page.locator("h1").isVisible(), true);
    assert((await page.locator(".prose").innerText()).includes("allow-lan"));
    assert.equal(await page.locator(".language-picker a").count(), 3);
    assert.equal(await page.locator(".nav-root").count(), 5);
    assert.equal(await page.locator(".motion-pending").count(), 0);
    await assertNoOverflow(page);
    return { headingVisible: true, proseVisible: true, languageLinks: 3, navigationGroups: 5 };
  }));

  assert.deepEqual(errors, [], "browser page exceptions");
  await writeReport();
  process.stdout.write(JSON.stringify({ base, passed: reports.length, reports, errors, blockedExternal, screenshots, reportPath }, null, 2));
} catch (error) {
  await writeReport({ message: String(error), stack: error?.stack || null });
  throw error;
} finally {
  await browser?.close();
}
