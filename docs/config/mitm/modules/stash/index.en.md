---
description: "Concord MITM Stash overrides (.stoverride): top-level keys, arguments, http, cron, rules, dns and hosts."
---

# Stash overrides {#stash}

One YAML document may carry the top-level keys below; undeclared keys do not override existing configuration, and `arguments` is used only to generate the parameter form for the current override:

```yaml
name: Example
arguments:
  region:
    type: select
    default: HK
    options: [HK, JP]
http:
  mitm:
    - "*.example.com"
  url-rewrite:
    - ^https://ads\.example\.com/ - reject
  script:
    - match: ^https://api\.example\.com/
      name: clean
      type: response
      require-body: true
script-providers:
  clean:
    url: https://cdn.test/clean.js
rules:
  - DOMAIN-SUFFIX,ads.example.com,REJECT
```

A file without section-header lines takes effect as a Stash override when its top level contains one of `http`, `script-providers`, `cron`, `rules`, `tiles`, `dns`, `hosts`; `tiles` is only for the application UI and is ignored by the module.

## Top-level keys {#top-level}

```yaml
arguments:
http:
cron:
rule-providers:
script-providers:
dns:
hosts:
rules:
  - DOMAIN-SUFFIX,ads.example.com,REJECT
tiles: [] # only for the application UI; ignored by the module
```

`rules` is a list; undeclared keys do not override existing configuration.

- [Override parameters](arguments.md): `arguments` declarations, YAML anchors and merge keys
- HTTP engine: `http` holds hosts, rewrites, mock and scripts, see [mitm](mitm.md), [force-http-engine](force-http-engine.md), [url-rewrite](url-rewrite.md), [header-rewrite](header-rewrite.md), [body-rewrite](body-rewrite.md), [mock](mock.md), [script](script.md)
- [Scheduled tasks](cron.md): `cron` scheduled scripts
- [Script management](script-providers.md): [`script-providers`](script-providers.md#script-providers) script sources
- [Rules](rules.md): `rules` rule lines
- [Rule sets](rule-providers.md): [`rule-providers`](rule-providers.md#rule-providers) rule-set declarations
- [DNS service](dns.md): `dns` DNS lists
- [Hosts](hosts.md): [`hosts`](hosts.md#hosts) domain resolution
