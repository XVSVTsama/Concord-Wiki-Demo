---
description: "Concord MITM Loon 插件模块的结构、参数、规则、复写与脚本语法。"
---

# Loon 插件 {#loon}

```text
#!name=Example
[Argument]
enabled = switch,true,tag=启用
host = input,api.example.com,tag=接口域名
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

Loon 插件是规则、复写、脚本等配置的集合，可同时包含 `[General]`、`[Rule]`、`[Rewrite]`、`[Host]`、`[Script]` 与 `[MITM]`。插件规则未指定策略时默认为 `DIRECT`；策略名可以为 `DIRECT`、`REJECT` 系列或任意名称，具名策略经 `module-policy` 映射，未映射时对应同名出站。

## 参数 {#argument}

见[参数](argument.md)。

## 通用配置别名与差异 {#general-aliases}

见[通用配置别名与差异](general.md)。

## 规则 {#rule-remote-rule}

见[规则](rule.md)。

## 远程规则集 {#remote-rule}

见[远程规则集](remote-rule.md)。

## 复写（旧版语法） {#rewrite-legacy}

见[复写（旧版语法）](rewrite-legacy.md)。

## 复写（新版语法） {#rewrite-new}

见[复写（新版语法）](rewrite-new.md)。

## 脚本（新版语法） {#script-new}

见[脚本（新版语法）](script.md)。
