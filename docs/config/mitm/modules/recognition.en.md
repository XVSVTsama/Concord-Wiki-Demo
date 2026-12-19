---
description: "Concord MITM modules: recognizing Surge, Loon, Quantumult X, and Stash formats."
---

# `.sgmodule` / `[Rewrite]` / `[rewrite_local]` / `.stoverride` {#recognition}

### Stash {#recognition-stash}

No line of the form `[…]`, readable as YAML, and the top level holds one of these keys: `http`, `script-providers`, `cron`, `rules`, `tiles`, `dns`, `hosts`

### Loon {#recognition-loon}

One of these sections appears: `[Rewrite]`, `[Argument]`, `[Remote Rule]`, `[Plugin]`

### Quantumult X {#recognition-quantumult-x}

One of these sections appears: `[rewrite_local]`, `[filter_local]`, `[task_local]`, `[rewrite_remote]`, `[filter_remote]`, `[server_remote]`. Or a recognizable Quantumult X bare line appears before the first section.

### Surge {#recognition-surge}

The default for other sectioned text.

### Sections across formats {#recognition-cross-format}

Surge sections also take effect in Loon plugins. `[MITM]` also takes effect in Quantumult X snippets.
