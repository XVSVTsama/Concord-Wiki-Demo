---
description: "Синтаксис модулей Surge для Concord и описание основных разделов."
---

# Модуль Surge {#surge}

Модули Surge используют разделы и ключи в стиле INI; содержимое модуля объединяется с одноимёнными разделами конфигурации. Разделы с порядком — правила, перезаписи, скрипты и т. п. — обрабатываются в порядке следования в файле.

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

## Заголовок модуля {#module-header}

`#!name` задаёт имя модуля. Concord поддерживает объявление параметров модуля через `#!arguments` и их подстановку в тексте через `{{{name}}}`; если параметр не передан, используется объявленное значение по умолчанию.

## Поддерживаемые разделы {#sections}

| Раздел | Назначение |
| --- | --- |
| `[General]` | Глобальные настройки: DNS, обход прокси, виртуальный интерфейс и т. п. |
| `[Host]` | Локальное сопоставление DNS |
| `[Rule]` | Правила маршрутизации |
| `[Ruleset <name>]` | Встроенный набор правил |
| `[IP Rewrite]` | Правила `REJECT` или `REJECT-DROP` типа `IP-CIDR`/`IP-CIDR6` |
| `[URL Rewrite]` | Перезапись URL, перенаправление и отклонение |
| `[Header Rewrite]` | Перезапись заголовков HTTP-запроса или ответа |
| `[Body Rewrite]` | Перезапись тела HTTP-запроса или ответа |
| `[Map Local]` | Возврат локального имитационного ответа |
| `[MITM]` | Расшифровка HTTPS |
| `[Script]` | Триггеры JavaScript-скриптов |

Неизвестные разделы отмечаются как нераспознанные для показа и не входят в действующую конфигурацию, не меняя поведение. `#!tag` записывается в представление модуля для классификации хостом и не влияет на сопоставление. Функции HTTP работают только с трафиком HTTP-движка; для HTTPS сначала нужно включить соответствующие хосты в `[MITM]`.

## Содержание {#directory}

- [Объявление параметров](arguments.md#arguments)
- [Общие настройки](general.md#general)
- [Локальное сопоставление DNS](host.md#host)
- [Правила](rule.md#rule)
- [Наборы правил](ruleset.md#ruleset)
- [Перезапись IP](ip-rewrite.md#ip-rewrite)
- [Перезапись URL](url-rewrite.md#url-rewrite)
- [Перезапись заголовков](header-rewrite.md#header-rewrite)
- [Перезапись тела](body-rewrite.md#body-rewrite)
- [Локальное сопоставление файлов](map-local.md#map-local)
- [Расшифровка HTTPS](mitm.md#mitm)
- [Скрипты](script.md#script)
