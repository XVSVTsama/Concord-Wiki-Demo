# Типы DNS

Значения `nameserver`, `fallback`, `default-nameserver`, `proxy-server-nameserver`, `direct-nameserver` и каждой политики могут использовать типы ниже. После адреса через `#` можно добавлять параметры; см. [дополнительные параметры](./index.md#additional-params). Исключение — `default-nameserver`: хост каждой записи должен быть чистым IP либо `system`/`system://`.

## UDP

Голый IP, голый домен или `udp://` означают UDP-запрос; порт по умолчанию — 53. Голый домен может нести порт; IPv6-адрес с портом нужно заключать в `[]`.

```{.yaml linenums="1"}
- 223.5.5.5
- dns.example.com
- udp://223.5.5.5
- udp://223.5.5.5:5353
- 2001:4860:4860::8888
- dns.example.com:5353
- udp://[2001:4860:4860::8888]:5353
```

## TCP

Порт по умолчанию — 53.

```{.yaml linenums="1"}
- tcp://8.8.8.8
- tcp://8.8.8.8:5353
```

## DNS over TLS

DNS over TLS использует `tls://` и порт 853 по умолчанию.

```{.yaml linenums="1"}
- tls://1.1.1.1
- tls://dns.example.com:853
```

## DNS over HTTPS

DNS over HTTPS по умолчанию использует порт 443. Запрос отправляется по пути из HTTPS URL, а при отсутствии пути — к `/`.

```{.yaml linenums="1"}
- https://doh.pub/dns-query
```

## DNS over HTTP

Незашифрованный DNS over HTTP использует порт 80 по умолчанию; запрос следует пути HTTP URL или обращается к `/`, если путь не указан.

```{.yaml linenums="1"}
- http://dns.example.com/dns-query
```

## DNS over QUIC

DNS over QUIC задаётся через `quic://`; если порт не указан, соединение устанавливается с портом 853.

```{.yaml linenums="1"}
- quic://dns.adguard.com:784
```

## system

Используется системное разрешение DNS.

В Linux, когда systemd-resolved перенаправляет свой stub в TUN этого ядра, `system://` опрашивает вышестоящие серверы из `/run/systemd/resolve/resolv.conf` без собственных адресов TUN; такие запросы не следуют per-link доменам маршрутизации systemd-resolved и его DNS over TLS, а изменения серверов видны при следующей смене сети или в течение 5 минут. Только когда системный DNS состоит исключительно из собственных серверов TUN, используется `default-nameserver`.

```{.yaml linenums="1"}
- system://
- system
```

## dhcp

Разрешается через системный DNS; имя интерфейса после `dhcp://` не привязывает интерфейс.

```{.yaml linenums="1"}
- dhcp://system
- dhcp://en0
```

## rcode

Сразу возвращает указанный код ответа, не отправляя запрос. Если в списке есть любой `rcode://`, этот код ответа возвращается немедленно, без ожидания других серверов.

```{.yaml linenums="1"}
- rcode://success            # нет ошибки
- rcode://format_error       # ошибка формата
- rcode://server_failure     # сбой сервера
- rcode://name_error         # домен не существует
- rcode://not_implemented    # не реализовано
- rcode://refused            # запрос отклонён
```
