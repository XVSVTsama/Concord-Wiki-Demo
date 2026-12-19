# NORTH experiments mapped to Concord reader tasks

Reader preferences are available through the same global Reader drawer on every page; GRID and TRACE are enabled by URL inspection. The content is real Concord documentation.

| Reference experiment | Reader implementation | User task |
|---|---|---|
| Color tones | Four textual tone presets with descriptions | Pick a comfortable site-wide palette; default brass follows light and dark |
| Reading mode | Persistent Standard / Large / Compact presets | Keep a comfortable reading size and spacing |
| Grid and density | Twelve-column overlay from URL inspection; compact preset tightens spacing | Inspect layout and adjust document density |
| States and microinteractions | Pressed presets, copy feedback and focus restoration | Understand current state and complete an action |
| Code viewer | Copy exact examples, collapse/expand and optional line numbers | Work with actual page examples |
| Sidebar grouping | Collapsible five-root complete navigation and filtered chapter locator | Find a chapter at any depth |
| Hierarchy and breadcrumbs | Current page breadcrumbs, complete trees and previous/next links | Keep location and move through documentation |
| Documentation tables | Static scrollable region with keyboard horizontal scrolling | Read wide tables on small screens |
| Continuous motion | Fixed Editorial timings with system-reduced-motion priority | Respect movement preferences |
| Responsive navigation | Desktop mega navigation and native mobile menu dialog | Browse the same hierarchy on a narrow screen |
| Accordion | Native Reader sections and help disclosure | Open only the controls needed |
| Switches | allow-lan, GRID and TRACE | Change documented booleans and inspection modes |
| TRACE | Keyboard-operable component/field hotspots and evidence panel | Inspect tokens or source-backed behavior without inventing versions |

Reader preferences use `concord-reader` and never change the running Concord core. Code copy preserves exact examples; clipboard failure is announced and never reported as success.
