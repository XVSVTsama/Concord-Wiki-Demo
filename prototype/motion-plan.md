# NORTH Motion Refinement Implementation Plan

**Goal:** Restore the animation and smooth behavior evidenced in the supplied NORTH tutorial and journal within the existing isolated prototype.

**Architecture:** A shared native CSS/Web Animations layer loads before the existing shell,search and Reader scripts. It owns interruptible entry/exit,disclosure and visibility operations; documentation routes,content and existing controls remain in their current modules.

**Tech Stack:** Standalone MkDocs/Jinja,vanilla JavaScript,CSS,Web Animations API,IntersectionObserver,Playwright.

**Spec:** The two supplied NORTH HTML files in /sdcard/Download; reference motion evidence below.

## Global Constraints

- Keep the approved five navigation roots,global tools,contextual TRACE,nine authored pages and shared preferences.
- Respect both Reader reduced motion and system reduced motion;duration zero completes operations immediately.
- Keep body content visible without JavaScript;never depend on an animation completing to expose source content.
- Keep migration and production publication paused.

## Reference Evidence

- Tutorial: Editorial cubic-bezier(.22,.8,.22,1),650ms/18px scroll reveal and380ms/8px soft view entry.
- Tutorial: 360ms sidebar/accordion disclosure, 420ms centered dialog settlement, 340ms overlay, 520ms subtle click ring. Right-side navigation and Reader drawers: 320ms enter and 240ms exit, full-width opaque slide from the right with a matched backdrop duration.
- Journal:400ms theme colors,800ms/22px reveal,8s decorative float and28s orbit.
- Preserve the network illustration;apply the same restrained decorative cadence to its existing routing art.

## Review Focus

- Closing and reopening during motion must settle on the last requested state.
- Native modal focus,Escape and nested reset confirmation must work throughout transitions.
- Toggling reduced motion or duration zero during motion must finish safely and reveal content.
- Restored scroll,fragment targets,keyboard focus and printing must never leave invisible document text.
- Desktop/mobile resize must return navigation to its original container without an orphaned modal.

## Deliverables

- [x] Add theme-north/assets/js/motion.js and assets/css/motion.css;integrate shell/search/Reader.
- [x] Animate initial hierarchy,scroll reveals,disclosures,dialog entry/exit,theme,hover,copy feedback and routing art.
- [x] Validate real intermediate states,reversal and reduced motion in prototype/verify_motion.mjs;retain all earlier tests.
- [x] Capture motion evidence,rebuild and export an updated portable preview with truthful reports.
