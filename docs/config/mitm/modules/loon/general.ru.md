# Общая конфигурация: псевдонимы и отличия {#general-aliases}

Ключи в `[General]` — как в Surge, с псевдонимами ниже; каждый псевдоним означает то же, что и ключ, на который он указывает, а пропущенный ключ оставляет соответствующий список конфигурации неизменным.

### %INSERT% {#insert}

```text
real-ip = %INSERT% *.example.com
```

Записи `%INSERT%` находятся перед соответствующим списком конфигурации.

### %APPEND% {#append}

```text
real-ip = %APPEND% *.example.com
```

Записи `%APPEND%` находятся после соответствующего списка конфигурации.

### Без маркера {#no-marker}

```text
real-ip = *.example.com
```

Список без маркера находится после соответствующего списка конфигурации.

### doh-server {#doh-server}

```text
doh-server = https://dns.example.com/dns-query
doh-server = h3://dns.example.com/dns-query
```

`doh-server` — то же, что `encrypted-dns-server`, записи входят в `dns.nameserver`; `h3://…` — форма сервера DoH по HTTP/3 и входит как запись `https` с `h3=true`.

### doh3-server {#doh3-server}

```text
doh3-server = h3://dns.example.com/dns-query
```

`doh3-server` — то же, что `doh-server`, записи входят в `dns.nameserver`.

### doq-server {#doq-server}

```text
doq-server = quic://dns.example.com
```

`doq-server` — то же, что `encrypted-dns-server`, записи входят в `dns.nameserver`; `quic://…` — сервер DNS over QUIC.

### bypass-tun {#bypass-tun}

```text
bypass-tun = 192.168.0.0/16
```

`bypass-tun` — то же, что `tun-excluded-routes`, записи входят в `tun.route-exclude-address`; отдельный IP считается одним маршрутом для этого хоста.

### include-tun {#include-tun}

```text
include-tun = 10.0.0.0/8
```

`include-tun` — то же, что `tun-included-routes`, записи входят в `tun.route-address`; отдельный IP считается одним маршрутом для этого хоста, а записи находятся после соответствующего списка конфигурации независимо от маркера.

### real-ip {#real-ip}

```text
real-ip = *.example.com
```

`real-ip` — то же, что `always-real-ip`, записи входят в `dns.fake-ip-filter`; совпавший домен возвращает настоящий IP.

### dns-server {#dns-server}

```text
dns-server = 223.5.5.5, system
doh-server = https://dns.example.com/dns-query
```

Значение `dns-server` — список обычных серверов DNS; вместе с зашифрованным DNS (`encrypted-dns-server` или его псевдонимом) оба находятся в `dns.nameserver`, без маркера записи `dns-server` находятся перед записями зашифрованного DNS и оба — после собственных записей конфигурации, а при указанном только одном из них в `dns.nameserver` находятся серверы этого ключа.
