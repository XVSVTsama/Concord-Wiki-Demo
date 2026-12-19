---
description: "Плагины Loon MITM в Concord: объявления [Argument], устаревшие и новые строки [Rewrite], новые строки скриптов."
---

# Плагины Loon {#loon}

```text
#!name=Example
[Argument]
enabled = switch,true,tag=Включить
host = input,api.example.com,tag=Хост API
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

Плагин Loon — это набор конфигурации правил, перезаписей и скриптов. Он может содержать `[General]`, `[Rule]`, `[Rewrite]`, `[Host]`, `[Script]` и `[MITM]`. Для строки плагина без политики по умолчанию используется `DIRECT`; имя политики может быть `DIRECT`, семейством `REJECT` или произвольным именем, а именованная политика сопоставляется через `module-policy`, при отсутствии сопоставления — одноимённому исходящему подключению.

## Аргументы {#argument}

См. [Аргументы](argument.md).

## Общая конфигурация: псевдонимы и отличия {#general-aliases}

См. [Общая конфигурация: псевдонимы и отличия](general.md).

## Правила {#rule-remote-rule}

См. [Правила](rule.md).

## Удалённые наборы правил {#remote-rule}

См. [Удалённые наборы правил](remote-rule.md).

## Перезапись (устаревший синтаксис) {#rewrite-legacy}

См. [Перезапись (устаревший синтаксис)](rewrite-legacy.md).

## Перезапись (новый синтаксис) {#rewrite-new}

См. [Перезапись (новый синтаксис)](rewrite-new.md).

## Скрипты (новый синтаксис) {#script-new}

См. [Скрипты (новый синтаксис)](script.md).
