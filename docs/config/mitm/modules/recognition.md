---
description: "Concord MITM 模块：Surge、Loon、Quantumult X 与 Stash 格式的识别。"
---

# `.sgmodule` / `[Rewrite]` / `[rewrite_local]` / `.stoverride` {#recognition}

### Stash {#recognition-stash}

没有形如 `[…]` 的行、能按 YAML 读，且顶层含以下任一键：`http`、`script-providers`、`cron`、`rules`、`tiles`、`dns`、`hosts`

### Loon {#recognition-loon}

出现以下任一段：`[Rewrite]`、`[Argument]`、`[Remote Rule]`、`[Plugin]`

### Quantumult X {#recognition-quantumult-x}

出现以下任一段：`[rewrite_local]`、`[filter_local]`、`[task_local]`、`[rewrite_remote]`、`[filter_remote]`、`[server_remote]`。或第一个段之前有可识别的 Quantumult X 裸行。

### Surge {#recognition-surge}

其余段式文本的缺省。

### 跨格式的段 {#recognition-cross-format}

Surge 的段在 Loon 插件里同样生效。`[MITM]` 在 Quantumult X 片段里同样生效。
