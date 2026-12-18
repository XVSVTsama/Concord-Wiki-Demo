# NORTH experiments mapped to Concord reader tasks

All controls are available through the same global Reader drawer on every page. The content is real Concord documentation; the comparison and configuration inputs only create explanatory snippets.

| Reference experiment | Reader implementation | User task |
|---|---|---|
| Palette and contrast | Current theme token swatches, copy color, measured foreground/background ratio | Inspect and reuse the active reading palette |
| Type scale and measure | Persistent text size and line-measure sliders | Set comfortable reading size and width |
| Grid and density | Twelve-column overlay and compact/comfortable controls | Inspect layout and adjust document density |
| States and microinteractions | Pressed switches, disabled export buttons, copy feedback, invalid port message | Understand current state and complete an action |
| Split comparison | Default rule/false/0 values beside current documented snippet with a ratio slider | Compare configuration choices with defaults |
| Code viewer | Copy exact examples, collapse/expand and optional line numbers | Work with actual page examples |
| Checklist | Local persistent defaults/conditions/examples checklist | Keep track of source checks while reading |
| Sidebar grouping | Collapsible five-root complete navigation and filtered chapter locator | Find a chapter at any depth |
| Hierarchy and breadcrumbs | Current page breadcrumbs, complete trees and previous/next links | Keep location and move through documentation |
| Advanced tables | Real row filter, column sort, selection, density and TSV export | Locate and copy actual script fields |
| Continuous motion | Reader duration, motion preview and system-reduced-motion priority | Set comfortable movement |
| Responsive navigation | Desktop mega navigation and native mobile menu dialog | Browse the same hierarchy on a narrow screen |
| Accordion | Native Reader sections and help disclosure | Open only the controls needed |
| Validation | Integer mixed-port range 0–65535 with explanatory error | Generate a syntactically valid illustrative snippet |
| Switches | allow-lan, GRID, TRACE, Reader density/motion | Change documented booleans and reader modes |
| Confirmation modal | Reset Reader preferences with cancel/confirm | Restore reading defaults intentionally |
| TRACE | Keyboard-operable component/field hotspots and evidence panel | Inspect tokens or source-backed behavior without inventing versions |

Reader preferences use `concord-reader`; checklist state uses `concord-reader-checklist`. Neither changes the running Concord core. Table clipboard exports contain only selected documented cells. Clipboard failure is announced and never reported as success.
