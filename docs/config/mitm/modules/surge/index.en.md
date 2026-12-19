---
description: "Concord MITM Surge modules (.sgmodule): sections, keys and rule syntax."
---

# Surge modules {#surge}

```text
#!name=Example
#!arguments=host:api.example.com,on:true
[General]
always-real-ip = %APPEND% *.example.com
[Rule]
DOMAIN-SUFFIX,{{{host}}},Proxy
[MITM]
hostname = %APPEND% {{{host}}}
[Script]
clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=https://cdn.test/clean.js
```

`{{{host}}}` is the value of the parameter `host` (default `api.example.com`, see [`#!arguments`](arguments.md#arguments)); the `[General]` list follows the corresponding configuration list via `%APPEND%`, `[Rule]` rules come before the configuration's own rules, `[MITM]` requires decrypting `api.example.com`, and the script file is fetched from its URL in the background.

## Sections

- `[General]`
- `[Host]`
- `[Rule]`
- `[IP Rewrite]`
- `[URL Rewrite]`
- `[Header Rewrite]`
- `[Body Rewrite]`
- `[Map Local]`
- `[MITM]`
- `[Script]`
- `[Ruleset <name>]`

Alias keys of other formats in the same section take effect like this section's keys.

Loon's `[Rewrite]`, `[Argument]`, `[Remote Rule]`, `[Plugin]` and Quantumult X's `[rewrite_local]` and similar sections likewise take effect (see [Loon plugins](../loon/index.md), [Quantumult X snippets](../quantumult-x/index.md)).

Display keys, requirement expressions and the final position order of the sections are in [Modules](../index.md).

## Arguments {#arguments}

See [Arguments](arguments.md#arguments).

## General settings {#general}

`[General]` holds network setting keys such as DNS servers, proxy bypass and TUN routes, see [General settings](general.md#general).

## Local DNS mapping {#host}

`[Host]` targets are the IP, alias domain, DNS server or `dns` script for a domain, see [Local DNS mapping](host.md#host).

## Rules {#rule}

See [Rules](rule.md#rule).

## Rule sets {#ruleset}

`[Ruleset <name>]` is an inline set of policy-less rules, see [Rule sets](ruleset.md#ruleset).

## IP Rewrite {#ip-rewrite}

`[IP Rewrite]` holds `reject` and `drop` actions for addresses or prefixes, see [IP Rewrite](ip-rewrite.md#ip-rewrite).

## URL Rewrite {#url-rewrite}

`[URL Rewrite]` holds URL rewrite, redirect and reject action lines, see [URL Rewrite](url-rewrite.md#url-rewrite).

## Header Rewrite {#header-rewrite}

`[Header Rewrite]` holds request and response header rewrite lines, see [Header Rewrite](header-rewrite.md#header-rewrite).

## Body Rewrite {#body-rewrite}

`[Body Rewrite]` holds request and response body rewrite lines, see [Body Rewrite](body-rewrite.md#body-rewrite).

## Map Local {#map-local}

`[Map Local]` holds lines returning fixed data when a URL matches, see [Map Local](map-local.md#map-local).

## HTTPS decryption {#mitm}

Keys: `hostname`, `hostname-disabled`, `h2`, `skip-server-cert-verify`, `client-source-address`, see [HTTPS decryption](mitm.md#mitm).

## Scripts {#script}

Types: `http-request`, `http-response`, `cron`, `event`, `generic`, `rule`, `dns`, see [Scripts](script.md#script).
