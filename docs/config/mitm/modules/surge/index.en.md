---
description: "Concord's Surge module syntax and common section reference."
---

# Surge modules {#surge}

Surge modules use INI-style sections and keys, and module contents merge into the configuration's same-named sections. Sections that have order, such as rules, rewrites and scripts, are processed in file order.

```text
#!name=Example
#!arguments=host:api.example.com
[General]
dns-server = system
[Rule]
DOMAIN-SUFFIX,{{{host}}},Proxy
[MITM]
hostname = *.example.com
[Script]
clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js
```

## Module header {#module-header}

`#!name` sets the module name. Concord supports declaring module parameters with `#!arguments` and referencing them in the body with `{{{name}}}`; when no value is provided, the declared default is used.

## Supported sections {#sections}

| Section | Purpose |
| --- | --- |
| `[General]` | Global settings such as DNS, proxy bypass and virtual interface |
| `[Host]` | Local DNS mapping |
| `[Rule]` | Routing rules |
| `[Ruleset <name>]` | Inline rule set |
| `[IP Rewrite]` | Rules mapped to `IP-CIDR`/`IP-CIDR6` with `REJECT` or `REJECT-DROP` |
| `[URL Rewrite]` | URL rewriting, redirect and reject |
| `[Header Rewrite]` | HTTP request or response header rewriting |
| `[Body Rewrite]` | HTTP request or response body rewriting |
| `[Map Local]` | Return a locally simulated response |
| `[MITM]` | HTTPS decryption |
| `[Script]` | JavaScript script triggers |

Unrecognized sections are recorded as unrecognized items for display and do not enter the effective configuration or change behavior. `#!tag` is written to the module view for the host to categorize; it does not change matching behavior. HTTP-related features process only traffic handled by the HTTP engine; HTTPS requires enabling the corresponding host in `[MITM]` first.

## Directory {#directory}

- [Arguments](arguments.md#arguments)
- [General settings](general.md#general)
- [Local DNS mapping](host.md#host)
- [Rules](rule.md#rule)
- [Rule sets](ruleset.md#ruleset)
- [IP Rewrite](ip-rewrite.md#ip-rewrite)
- [URL Rewrite](url-rewrite.md#url-rewrite)
- [Header Rewrite](header-rewrite.md#header-rewrite)
- [Body Rewrite](body-rewrite.md#body-rewrite)
- [Map Local](map-local.md#map-local)
- [HTTPS decryption](mitm.md#mitm)
- [Scripts](script.md#script)
