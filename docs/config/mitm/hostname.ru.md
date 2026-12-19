---
description: "MITM в Concord: hostname, hostname-disabled, skip-server-cert-verify, skip-server-cert-verify-hostname, client-source-address, auto-quic-block и h2."
---

# hostname

## hostname {#hostname}

```{.yaml linenums="1"}
mitm:
  hostname:
    - "-ads.example.com"
    - "*.example.com"
```

Список хостов для расшифровки, по умолчанию пуст. HTTPS-хосты, не записанные сюда, не расшифровываются. Побеждает первое совпавшее по порядку списка правило; исключение, стоящее после более широкого правила, может не сработать.

### `*.example.com, api.example.com` {#hostname-语法}

```yaml
hostname:
  - "*.example.com, api.example.com"
  - "API.EXAMPLE.COM"
```

Записи, различающиеся только регистром, эквивалентны. Записи-токены не несут порта.

#### - {#hostname-exclude}

```yaml
- "-ads.example.com"
```

Исключение.

#### :8443 {#hostname-port}

```yaml
- "api.example.com:8443"
- "[fd7a::1]:8443"
```

Ограничивает запись этим портом.

#### &lt;ip-address&gt; {#hostname-ip-address}

```yaml
- "<ip-address>"
- "-<ip-address>"
```

`<ip-address>` означает серверы, к которым подключаются напрямую по IP-адресу, без имени SNI.

#### &lt;ipv4-address&gt; {#hostname-ipv4-address}

```yaml
- "<ipv4-address>"
- "-<ipv4-address>"
```

`<ipv4-address>` означает серверы, к которым подключаются напрямую по IPv4-адресу, без имени SNI.

#### &lt;ipv6-address&gt; {#hostname-ipv6-address}

```yaml
- "<ipv6-address>"
- "-<ipv6-address>"
```

`<ipv6-address>` означает серверы, к которым подключаются напрямую по IPv6-адресу, без имени SNI.

#### &lt;simple-hostname&gt; {#hostname-simple-hostname}

```yaml
- "<simple-hostname>"
- "-<simple-hostname>"
```

`<simple-hostname>` означает имя без точки.

#### api.example.com. {#hostname-trailing-dot}

```yaml
- "api.example.com."
- "api.example.com"
```

Завершающая `.` эквивалентна её отсутствию.

#### fd7a::1 {#hostname-bare-ipv6}

```yaml
- "fd7a::1"
- "[fd7a::1]:8443"
```

Не ограничивает порт.

## hostname-disabled {#hostname-disabled}

Список, по умолчанию пуст.

### Записи, одинаковые с hostname {#hostname-disabled-identical}

```yaml
hostname:
  - "*.example.com"
hostname-disabled:
  - "*.example.com"
```

Записи, одинаковые с записью в `hostname`, больше не действуют. Одинаковость включает маркер исключения `-` и порт.

### Записи с другой записью {#hostname-disabled-different}

```yaml
hostname:
  - "api.example.com"
hostname-disabled:
  - "*.example.com"
```

Записи `hostname`, записанные иначе и лишь покрываемые записью здесь, продолжают действовать.

## skip-server-cert-verify {#skip-server-cert-verify}

```yaml
skip-server-cert-verify: true
```

Логическое значение, допустимы `true/false`, по умолчанию `false`. Когда включено, сертификаты вышестоящих серверов не проверяются.

## skip-server-cert-verify-hostname {#skip-server-cert-verify-hostname}

```yaml
skip-server-cert-verify-hostname:
  - "api.example.com"
```

Список, по умолчанию пуст. Когда `skip-server-cert-verify` выключен, здесь отдельно перечисляются хосты, освобождённые от проверки.

## client-source-address {#client-source-address}

Список, по умолчанию пуст.

### Пустой список {#client-source-address-empty}

```yaml
client-source-address: []
```

Пустой список означает всех клиентов.

### Адреса источника и CIDR {#client-source-address-cidr}

```yaml
client-source-address:
  - "192.168.1.0/24"
  - "-192.168.1.10"
```

После заполнения расшифровка выполняется только для клиентов с этих адресов источника или CIDR.

### Источник в TUN {#client-source-address-tun}

В TUN источником локальных приложений является адрес TUN. Если перечислены только другие клиенты, локальный трафик не расшифровывается.

## auto-quic-block {#auto-quic-block}

```yaml
auto-quic-block: true
```

Логическое значение, по умолчанию `true`.

### true {#auto-quic-block-true}

Когда TLS можно расшифровать и источник удовлетворяет `client-source-address`, все новые потоки UDP к хостам и портам, совпавшим с `hostname`, отбрасываются. Независимо от того, является ли полезная нагрузка QUIC, клиенты затем используют расшифровываемый TCP/TLS.

### Записи hostname без порта {#auto-quic-block-no-port}

При сопоставлении по адресу назначения соединения записи `hostname` без порта покрывают только порты 80 и 443; если совпали сниффинг или ClientHello SNI, голая запись может соответствовать любому порту.

## h2 {#h2}

```yaml
h2: true
```

Логическое значение, допустимы `true/false`, по умолчанию `false`. Когда включено, клиентам предлагается HTTP/2; серверам он предлагается всегда.
