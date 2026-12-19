---
description: "Concord MITM Loon plugins: [Argument] declarations, legacy and new-style [Rewrite] lines, new-style script lines."
---

# Loon plugins {#loon}

```text
#!name=Example
[Argument]
enabled = switch,true,tag=Enable
host = input,api.example.com,tag=API host
[Rule]
DOMAIN-SUFFIX,example.com
[Rewrite]
^https://ads\.example\.com/ reject
^https://api\.example\.com/ header-add X-Host {host}
response if ${enabled} == true && ${url} ~= /^https:\/\/api\.example\.com\// then response.json.delete("data.ads")
[Script]
cron "0 9 * * *" then script("https://cdn.test/daily.js") with tag="Daily"
[MITM]
hostname = api.example.com, ads.example.com
```

A Loon plugin is a collection of configuration for rules, rewrites, scripts and so on, and may contain `[General]`, `[Rule]`, `[Rewrite]`, `[Host]`, `[Script]` and `[MITM]` together. A plugin rule without a policy defaults to `DIRECT`; a policy name may be `DIRECT`, the `REJECT` family or any name, and named policies are mapped through `module-policy`, falling back to the outbound of the same name when unmapped.

## Arguments {#argument}

See [Arguments](argument.md).

## General aliases and differences {#general-aliases}

See [General aliases and differences](general.md).

## Rules {#rule-remote-rule}

See [Rules](rule.md).

## Remote rule sets {#remote-rule}

See [Remote rule sets](remote-rule.md).

## Rewrite (legacy syntax) {#rewrite-legacy}

See [Rewrite (legacy syntax)](rewrite-legacy.md).

## Rewrite (new syntax) {#rewrite-new}

See [Rewrite (new syntax)](rewrite-new.md).

## Scripts (new syntax) {#script-new}

See [Scripts (new syntax)](script.md).
