---
description: "Правила маршрутизации Concord: правила, порядок сопоставления, все типы правил и модификаторы, встроенные политики."
---

# Правила маршрутизации

Все правила размещаются в списке `rules`; базовая структура каждой строки — `тип,условие,цель[,дополнительные-параметры]`.

Цель — имя узла, имя группы прокси или имя [встроенной политики](#内置策略); имена типов нечувствительны к регистру. `MATCH` не требует условия и записывается как `MATCH,цель`.

```{.yaml linenums="1"}
rules:
- DOMAIN,ad.com,REJECT
- DOMAIN-SUFFIX,google.com,auto
- DOMAIN-KEYWORD,google,auto
- DOMAIN-WILDCARD,*.google.com,auto
- DOMAIN-REGEX,^abc.*com,PROXY
- GEOSITE,youtube,PROXY

- IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
- IP-CIDR6,2620:0:2d0:200::7/32,auto
- IP-SUFFIX,8.8.8.8/24,PROXY
- IP-ASN,13335,DIRECT
- GEOIP,CN,DIRECT

- SRC-GEOIP,cn,DIRECT
- SRC-IP-ASN,9808,DIRECT
- SRC-IP-CIDR,192.168.1.201/32,DIRECT
- SRC-IP-SUFFIX,192.168.1.201/8,DIRECT

- DST-PORT,80,DIRECT
- SRC-PORT,7777,DIRECT

- IN-PORT,7890,PROXY
- IN-TYPE,SOCKS/HTTP,PROXY
- IN-USER,user1,PROXY
- IN-NAME,ss,PROXY
- REMATCH-NAME,rematch1,PROXY

- PROCESS-PATH,/usr/bin/wget,PROXY
- PROCESS-PATH,C:\Program Files\Google\Chrome\Application\chrome.exe,PROXY
- PROCESS-PATH-WILDCARD,/usr/*/wget,PROXY
- PROCESS-PATH-REGEX,.*bin/wget,PROXY
- PROCESS-PATH-REGEX,(?i).*Application\\chrome.*,PROXY

- PROCESS-NAME,curl,PROXY
- PROCESS-NAME,chrome.exe,PROXY
- PROCESS-NAME,com.termux,PROXY
- PROCESS-NAME-WILDCARD,*telegram*,PROXY
- PROCESS-NAME-REGEX,curl$,PROXY
- PROCESS-NAME-REGEX,(?i)Telegram,PROXY
- PROCESS-NAME-REGEX,.*telegram.*,PROXY
- UID,1001,DIRECT

- NETWORK,udp,DIRECT
- DSCP,4,DIRECT

- URL-REGEX,"^https://example\.com/ads/",REJECT-TINYGIF
- USER-AGENT,*HttpDNS*,REJECT
- SCRIPT,ad-check,REJECT

- RULE-SET,providername,proxy
- AND,((DOMAIN,baidu.com),(NETWORK,UDP)),DIRECT
- OR,((NETWORK,UDP),(DOMAIN,baidu.com)),REJECT
- NOT,((DOMAIN,baidu.com)),PROXY
- SUB-RULE,(NETWORK,tcp),sub-rule

- MATCH,auto
```

## Приоритет

Правила строго перебираются сверху вниз в порядке списка; приоритет имеет первое совпадение.

Если совпавшая цель не может обслужить текущий запрос (например, UDP-запрос выбрал исходящее подключение, не поддерживающее UDP), сопоставление пропускает это правило и продолжает проверять следующие правила.

Если ни одно правило не совпало, по умолчанию используется `DIRECT`.


- [Правила доменов и IP](./domain-ip.md)
- [Правила входящих и процессов](./inbound-process.md)
- [Правила HTTP и логики](./http-logic.md)

### RULE-SET

Используйте `RULE-SET`, чтобы сослаться на именованную коллекцию правил; сама коллекция должна быть объявлена в разделе [rule-providers](../rule-providers/index.md).


## Встроенные политики {#内置策略}

Следующие имена можно использовать напрямую как цели правил без объявления в конфигурации; поведение см. в разделе [встроенные исходящие подключения](../proxies/built-in.md): `DIRECT`, `REJECT`, `REJECT-DROP`, `PASS`, `PASS-RULE`, `COMPATIBLE`, `GLOBAL`, а также варианты `REJECT`: `REJECT-NO-DROP`, `REJECT-TINYGIF`, `REJECT-IMG`, `REJECT-DICT`, `REJECT-ARRAY`, `REJECT-200`, `REJECT-VIDEO`. После включения `mesh.tailscale` можно также использовать `TAILSCALE`.

`PASS` делает текущее правило недействующим и сразу продолжает сопоставление со следующим правилом; если он находится внутри подправила, то выходит из подправила. `PASS-RULE` внутри подправила пропускает только текущий элемент и затем пробует последующие элементы подправила; при встрече в основных правилах он в итоге обрабатывается как `REJECT`.

Каждый вариант `REJECT` отклоняет соединения так же, как `REJECT`, и сохраняет собственное имя в цепочке соединения. Конкретные ответы, перечисленные ниже, возвращаются только когда движок MITM маршрутизирует запросы по одному; обычные соединения не отправляют ответ, а чтение сразу получает EOF. `REJECT-DROP` не входит в эти варианты: обычные TCP-соединения молчат 60 секунд, прежде чем завершиться, маршрутизация MITM по запросам сразу их сбрасывает, и он также сохраняет собственное имя в цепочке соединения.

#### REJECT

При маршрутизации MITM по запросам возвращает пустой ответ с кодом состояния 404.

#### REJECT-NO-DROP

Как и `REJECT`, при маршрутизации MITM по запросам возвращает пустой ответ 404.

#### REJECT-TINYGIF

При маршрутизации MITM по запросам возвращает GIF-содержимое с кодом состояния 200 и типом `image/gif`.

#### REJECT-IMG

Эквивалентен `REJECT-TINYGIF`; при маршрутизации MITM по запросам возвращает GIF с кодом 200 и `image/gif`.

#### REJECT-DICT

При маршрутизации MITM по запросам возвращает код состояния 200, тип `application/json`, тело `{}`.

#### REJECT-ARRAY

При маршрутизации MITM по запросам возвращает код состояния 200, тип `application/json`, тело `[]`.

#### REJECT-200

При маршрутизации MITM по запросам возвращает пустой ответ с кодом состояния 200.

#### REJECT-VIDEO

Как и `REJECT-200`, при маршрутизации MITM по запросам возвращает пустой ответ 200.

#### REJECT-DROP

Не возвращает ответа: обычные TCP-соединения молча висят 60 секунд, а затем завершаются, а маршрутизация MITM по запросам сразу их сбрасывает.

## Дополнительные параметры

Дополнительные параметры следуют за целью и также разделяются запятыми.

### no-resolve

Используется для правил, связанных с целевым IP (например, `IP-CIDR`, `GEOIP`, `IP-ASN`, `RULE-SET`).

По умолчанию такие правила сначала разрешают домен, чтобы получить целевой IP; с `no-resolve` разрешение для этого правила не запускается.

Если предыдущие правила уже запускали разрешение и получили адрес, правила с `no-resolve` всё равно используют этот известный адрес для сопоставления.

### src

Также для правил о целевом IP. С ним сопоставление сравнивает IP источника вместо целевого IP и не разрешает целевой домен для сопоставления.

### extended-matching

Доступно для четырёх типов правил: `DOMAIN`, `DOMAIN-SUFFIX`, `DOMAIN-KEYWORD` и `DOMAIN-WILDCARD`.

Помимо целевого домена, область сопоставления также включает имя, используемое при фактическом подключении, и имя, извлечённое из трафика сниффингом; для извлечения SNI сначала нужно включить функцию сниффинга. Когда движок MITM маршрутизирует запросы по одному, `Host` в заголовках запроса также участвует в сопоставлении. Достаточно совпадения любого из этих имён.

### requires-resolve

Используется для правил `SCRIPT`: сначала разрешается имя хоста, а затем все полученные адреса передаются скрипту; подробности см. в разделе [SCRIPT](./http-logic.md#script).