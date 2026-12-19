---
description: "Concord MITM modules: comment lines and the #!name, #!desc, #!author, #!icon, #!homepage, #!category, #!system, and #!tag keys."
---

# Comments and #! Keys

## Comment lines {#meta-comments}

```text
# …

; …
// …
```

### #! declaration lines {#meta-declarations}

### #!name=example {#meta-name}

Module name.

### #!desc=example {#meta-desc}

Description.

### #!author=example {#meta-author}

Author.

### #!icon=https://example.com/icon.png {#meta-icon}

Icon.

### #!homepage=https://example.com/ {#meta-homepage}

Homepage.

### #!category=example {#meta-category}

Category.

### #!arguments-desc=example {#meta-arguments-desc}

Argument description.

### #!system=iOS {#meta-system}

Only displays the current environment value; it does not enable or disable the module. Whether the module is kept is controlled by `#!requirement`.

### #!tag=example {#meta-tag}

Loon's category; the category when `#!category` is not given

### Key values {#meta-values}

For these keys, the first non-empty value is the value. `\n` in a value is a line break.
