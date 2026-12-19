---
description: "Concord MITM 模块：注释行与 #!name、#!desc、#!author、#!icon、#!homepage、#!category、#!system、#!tag 键。"
---

# `#!name` / `#!desc` / `#!author` / `#!icon` / `#!homepage` / `#!category` / `#!arguments-desc` / `#!system` / `#!tag`

## 注释行 {#meta-comments}

```text
# …

; …
// …
```

### #! 声明行 {#meta-declarations}

### #!name=example {#meta-name}

模块名。

### #!desc=example {#meta-desc}

说明。

### #!author=example {#meta-author}

作者。

### #!icon=https://example.com/icon.png {#meta-icon}

图标。

### #!homepage=https://example.com/ {#meta-homepage}

主页。

### #!category=example {#meta-category}

分类。

### #!arguments-desc=example {#meta-arguments-desc}

参数说明。

### #!system=iOS {#meta-system}

仅展示当前环境值；不负责启用或停用模块。模块是否保留由 `#!requirement` 控制。

### #!tag=example {#meta-tag}

Loon 的分类，`#!category` 未给时作分类

### 键的值 {#meta-values}

这些键以首个非空值为其值。值中的 `\n` 为换行。
