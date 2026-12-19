---
description: "Переопределения Stash MITM в Concord (.stoverride): ключи верхнего уровня, arguments, http, cron, rules, dns и hosts."
---

# Перезаписи Stash {#stash}

Один документ YAML может содержать перечисленные ниже ключи верхнего уровня; необъявленные ключи не переопределяют существующую конфигурацию, а `arguments` используется только для построения формы параметров текущего переопределения:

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

Файл без строк заголовков разделов вступает в силу как переопределение Stash, когда его верхний уровень содержит один из `http`, `script-providers`, `cron`, `rules`, `tiles`, `dns`, `hosts`; `tiles` предназначен только для интерфейса приложения и модулем игнорируется.

## Ключи верхнего уровня {#top-level}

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
tiles: [] # только для интерфейса приложения; модуль игнорирует
```

`rules` — список; необъявленные ключи не переопределяют существующую конфигурацию.

- [Параметры переопределения](arguments.md): объявления `arguments`, якоря YAML и ключи слияния
- HTTP-движок: `http` содержит хосты, перезаписи, mock и скрипты, см. [mitm](mitm.md), [force-http-engine](force-http-engine.md), [url-rewrite](url-rewrite.md), [header-rewrite](header-rewrite.md), [body-rewrite](body-rewrite.md), [mock](mock.md), [script](script.md)
- [Задачи по расписанию](cron.md): скрипты по расписанию `cron`
- [Управление скриптами](script-providers.md): источники скриптов [`script-providers`](script-providers.md#script-providers)
- [Правила](rules.md): строки правил `rules`
- [Наборы правил](rule-providers.md): объявления наборов правил [`rule-providers`](rule-providers.md#rule-providers)
- [Служба DNS](dns.md): списки DNS `dns`
- [Hosts](hosts.md): разрешение доменов [`hosts`](hosts.md#hosts)
