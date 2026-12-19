# Общие настройки {#general}

`[General]` хранит глобальные настройки DNS, обхода прокси и VIF Surge и т. п. Имена ключей не зависят от регистра; отсутствующие ключи оставляют значения конфигурации без изменений.

```text
[General]
dns-server = 223.5.5.5, system
encrypted-dns-server = https://dns.example/dns-query
skip-proxy = localhost, *.local
always-real-ip = *.example.com
tun-excluded-routes = 192.168.0.0/16
tun-included-routes = 10.0.0.0/8
```

В модуле списки можно разместить перед списком конфигурации через `%INSERT%` и после него через `%APPEND%`; без маркера список заменяет список конфигурации. Исключения — `force-http-engine-hosts` и `tun-included-routes`: маркер не меняет их позицию, строки накапливаются по порядку.

## DNS {#dns}

### `dns-server`

Список обычных DNS-серверов через запятую, запись как у `encrypted-dns-server`: можно указывать IP, `IP:порт`, голые `system`/`syslib`, а также формы `udp://`, `tcp://`, `tls://`, `https://`, `http://`, `quic://`, `dhcp://`, `rcode://` или `h3://`. После `://` у адреса с протоколом должен быть непустой параметр; системный DNS пишется голыми `system`/`syslib` (внутренне преобразуется в `system://`).

```text
dns-server = 223.5.5.5, 223.5.5.5:5353, system, https://dns.example/dns-query
```

Если задан только этот ключ, записи по маркеру попадают в `dns.nameserver` конфигурации. Если задан и `encrypted-dns-server`, `dns.nameserver` берёт только записи `encrypted-dns-server`; обычные IP и `system`/`syslib` этого ключа попадают в `dns.default-nameserver`, а URL-формы туда не входят; незаданные списки остаются без изменений.

### `encrypted-dns-server`

Список URL зашифрованных DNS, запись как у `dns-server`, поддерживаются формы `https://`, `h3://`, `quic://`, `tls://`, `tcp://` и т. п.

```text
encrypted-dns-server = https://dns.example/dns-query
```

Если задан также `dns-server`, `dns.nameserver` берёт только записи этого ключа.

## Часто используемые сетевые ключи {#network}

| Ключ | Действие |
| --- | --- |
| `skip-proxy` | Домены, адреса или CIDR в обход системного прокси; записываются в `bypass-domain` |
| `always-real-ip` | Для совпавших хостов возвращать реальный IP, а не fake IP; записывается в `dns.fake-ip-filter` |
| `tun-excluded-routes` | Исключить IPv4/IPv6 CIDR из маршрутов; записывается в `route-exclude-address` |
| `tun-included-routes` | Добавить IPv4/IPv6 CIDR в маршруты; записывается в `route-address` |
| `force-http-engine-hosts` | Разбирается в список `force-http-hostname` представления модуля для просмотра/решения хостом; ядро во время работы его напрямую не применяет |

```text
[General]
skip-proxy = %INSERT% localhost, *.local
always-real-ip = %APPEND% *.example.com
force-http-engine-hosts = api.example.com:8080
```

`skip-proxy` — настройка обхода системного прокси, а не указание правилу соединяться напрямую. `tun-included-routes` и `tun-excluded-routes` влияют только на трафик VIF.
