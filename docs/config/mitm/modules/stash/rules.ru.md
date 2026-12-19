# Правила {#rules}

Каждый элемент `rules` — одна строка правила с типами правил и синтаксисом политик Stash; без него правила не добавляются:

```yaml
rules:
  - DOMAIN-SUFFIX,ads.example.com,REJECT
  - RULE-SET,extra,DIRECT
```

Правила стоят перед собственными правилами профиля и сопоставляются по порядку списка; при пропуске поля политики используется `DIRECT`. Правила `FINAL`, `MATCH` и специфичные для устройств отклоняются. Часто используются типы `DOMAIN`, `DOMAIN-SUFFIX`, `DOMAIN-KEYWORD`, `IP-CIDR`, `GEOIP`, `RULE-SET`, `NETWORK`, `PROTOCOL` и `DST-PORT`; политики — `DIRECT`, `REJECT` или имена исходящих из конфигурации.

## `RULE-SET,extra,DIRECT` {#rule-set}

Полезная нагрузка может быть именем набора правил из [`rule-providers`](rule-providers.md#rule-providers), URL, `LAN`, `SYSTEM` или файлом вложения; политика задаёт исходящий для соединений, совпавших с этим набором.
