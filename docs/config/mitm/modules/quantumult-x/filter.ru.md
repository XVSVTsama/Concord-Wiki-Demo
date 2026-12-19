# Правила фильтрации {#filter}

```text
host-suffix, ads.example.com, reject
ip-cidr, 203.0.113.0/24, proxy, no-resolve
```

### Полная форма {#full-form}

```text
<тип>,<нагрузка>,<политика>[,параметры…]
```

Пробелы вокруг каждой части не учитываются.

### Тип и политика {#type-and-policy}

Типы не зависят от регистра и не имеют умолчания; политика обязательна, без политики по умолчанию.

### Порядок оценки {#judging-order}

```text
host-suffix, ads.example.com, reject
host-suffix, example.com, direct
```

Правила модуля идут перед правилами профиля, сохраняя порядок фрагмента; соединение оценивается по порядку, и первое совпавшее правило определяет политику.

### Часть политики {#policy-part}

Значения части политики — в разделах политик ниже; любое другое имя сопоставляется как записано, через `module-policy`, с именем исходящего в профиле.

### Часть параметров {#options-part}

Параметры `force-cellular`, `multi-interface`, `multi-interface-balance` и `via-interface` отфильтровываются и не отображаются в конфигурацию.

```text
ip-cidr, 203.0.113.0/24, proxy, no-resolve
host-suffix, example.com, proxy, extended-matching
```

## `host` {#host}

```text
host, www.example.com, proxy
```

### Нагрузка {#host-payload}

### Если опущено {#host-omitted}

### Совпадение `DOMAIN` {#host-matching}

Совпадает как `DOMAIN` Surge; целевой домен должен в точности равняться нагрузке; поддомены не совпадают.

### `extended-matching` {#host-extended-matching}

```text
host, www.example.com, proxy, extended-matching
```

## `host-suffix` {#host-suffix}

```text
host-suffix, example.com, reject
```

### Нагрузка {#host-suffix-payload}

### Если опущено {#host-suffix-omitted}

### Совпадение `DOMAIN-SUFFIX` {#host-suffix-matching}

Совпадает как `DOMAIN-SUFFIX` Surge; целевой домен равен нагрузке или является её поддоменом.

### Совпадает и не совпадает {#host-suffix-examples}

```text
example.com
ads.example.com
badexample.com
```

Пример совпадает с `example.com` и `ads.example.com`; он не совпадает с `badexample.com`.

### `extended-matching` {#host-suffix-extended-matching}

## `host-keyword` {#host-keyword}

```text
host-keyword, ads, reject
```

### Нагрузка {#host-keyword-payload}

Нагрузка — фрагмент текста, встречающийся в домене.

### Если опущено {#host-keyword-omitted}

### Совпадение `DOMAIN-KEYWORD` {#host-keyword-matching}

Совпадает как `DOMAIN-KEYWORD` Surge; целевой домен содержит текст нагрузки; стоять на границе метки он не обязан.

### `extended-matching` {#host-keyword-extended-matching}

## `host-wildcard` {#host-wildcard}

```text
host-wildcard, *.example.com, proxy
```

### Нагрузка {#host-wildcard-payload}

### `*` и `?` {#host-wildcard-chars}

`*` совпадает с нулём или более символов; `?` совпадает с одним символом.

### Если опущено {#host-wildcard-omitted}

### Совпадение `DOMAIN-WILDCARD` {#host-wildcard-matching}

Совпадает как `DOMAIN-WILDCARD` Surge; `*` может совпадать через `.`.

### `extended-matching` {#host-wildcard-extended-matching}

## `ip-cidr` {#ip-cidr}

```text
ip-cidr, 203.0.113.0/24, proxy, no-resolve
ip-cidr, 203.0.113.10, direct
```

### Нагрузка {#ip-cidr-payload}

Нагрузка — CIDR IPv4 или один адрес IPv4; один адрес считается как `/32`.

### Без `no-resolve` {#ip-cidr-omitted}

### Совпадение `IP-CIDR` {#ip-cidr-matching}

Совпадает с целевым IP как `IP-CIDR` Surge.

### Параметр `no-resolve` {#ip-cidr-no-resolve}

## `ip6-cidr` {#ip6-cidr}

```text
ip6-cidr, 2001:db8::/32, direct
ip6-cidr, 2001:db8::1, direct
```

### Нагрузка {#ip6-cidr-payload}

Нагрузка — CIDR IPv6 или один адрес IPv6; один адрес считается как `/128`.

### Без `no-resolve` {#ip6-cidr-omitted}

### Совпадение `IP-CIDR6` {#ip6-cidr-matching}

Совпадает с целевым адресом IPv6 как `IP-CIDR6` Surge.

### Параметр `no-resolve` {#ip6-cidr-no-resolve}

## `geoip` {#geoip}

```text
geoip, CN, direct
```

### Нагрузка {#geoip-payload}

Нагрузка — код страны.

### Без `no-resolve` {#geoip-omitted}

### Совпадение `GEOIP` {#geoip-matching}

Совпадает как `GEOIP` Surge; страна целевого IP равна нагрузке.

### Параметр `no-resolve` {#geoip-no-resolve}

## `ip-asn` {#ip-asn}

```text
ip-asn, 13335, proxy
```

### Нагрузка {#ip-asn-payload}

Нагрузка — номер ASN.

### Без `no-resolve` {#ip-asn-omitted}

### Совпадение `IP-ASN` {#ip-asn-matching}

Совпадает с ASN целевого IP как `IP-ASN` Surge; основа — `ASN.mmdb`.

### Пока `ASN.mmdb` не загружен {#ip-asn-not-loaded}

Пока этот файл не загружен, строка не совпадает.

### Параметр `no-resolve` {#ip-asn-no-resolve}

## `user-agent` {#user-agent}

```text
user-agent, *HttpDNS*, reject
```

### Нагрузка {#user-agent-payload}

Нагрузка — строка совпадения User-Agent; совпадение учитывает регистр, а подстановки `*`/`?` работают как в `host-wildcard`.

### `*` и `?` {#user-agent-chars}

### Если опущено {#user-agent-omitted}

### Совпадение `USER-AGENT` {#user-agent-matching}

Совпадает с заголовком `User-Agent` HTTP-запроса как `USER-AGENT` Surge.

### Место в таблице правил {#user-agent-position}

## `no-resolve` {#no-resolve}

```text
ip-cidr, 203.0.113.0/24, proxy, no-resolve
```

### Позиция {#no-resolve-position}

### Если опущено {#no-resolve-omitted}

Если опущено, четыре типа `ip-cidr`, `ip6-cidr`, `geoip` и `ip-asn` разрешают доменную цель и оценивают по разрешённому IP.

### Доменная цель {#no-resolve-domain}

С этим параметром доменная цель ради этой строки не разрешается; цель, сама являющаяся IP, оценивается как обычно.

### Когда более раннее правило разрешило {#no-resolve-earlier}

Если более раннее правило уже вызвало разрешение, эта строка всё равно оценивает по результату.

### Область действия {#no-resolve-scope}

## `extended-matching` {#extended-matching}

```text
host-suffix, example.com, proxy, extended-matching
```

### Позиция {#extended-matching-position}

### Если опущено {#extended-matching-omitted}

Если опущено, условие на домен оценивается только по целевому домену.

### Четыре типа {#extended-matching-types}

С этим параметром условие на домен типов `host`, `host-suffix`, `host-keyword` и `host-wildcard` также совпадает с именами следующего раздела.

### Имена совпадения {#extended-matching-names}

Помимо целевого домена, оно совпадает с именем, использованным для соединения, подсмотренным именем (для SNI нужно включённое подсматривание) и заголовком `Host` запроса (когда движок MITM маршрутизирует запросы по одному); совпадение с любым из них — совпадение строки.

## Политики {#policy}

Политики вроде `direct` и `reject` не зависят от регистра и действуют как политики с теми же именами в `[Rule]` Surge; `proxy` действует как `PROXY`.

### `proxy` {#proxy}

```text
ip-cidr, 203.0.113.0/24, proxy
```

### `direct` {#direct}

```text
host-suffix, example.com, direct
```

### `reject` {#reject}

```text
host-suffix, ads.example.com, reject
```

### `reject-drop` {#reject-drop}

```text
host-suffix, ads.example.com, reject-drop
```

### `reject-no-drop` {#reject-no-drop}

```text
host-suffix, ads.example.com, reject-no-drop
```

### `reject-tinygif` {#reject-tinygif}

```text
host-suffix, ads.example.com, reject-tinygif
```

### `reject-dict` {#reject-dict}

```text
host-suffix, ads.example.com, reject-dict
```

### `reject-array` {#reject-array}

```text
host-suffix, ads.example.com, reject-array
```

### `reject-200` {#reject-200}

```text
host-suffix, ads.example.com, reject-200
```
