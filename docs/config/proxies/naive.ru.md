# NaiveProxy {#naiveproxy}

Основан на HTTP/2 CONNECT. При `quic: true` используется HTTP/3; TLS включён всегда.

```{.yaml linenums="1"}
proxies:
- name: "naive"
  type: naive
  server: server
  port: 443
  username: username
  password: "password"
  # quic: false
  # udp: true
  # udp-over-tcp: true
  # udp-over-tcp-version: 2
  # insecure-concurrency: 1
  # headers:
  #   X-Foo: bar
  # stream-receive-window: 1048576
  # quic-session-receive-window: 2097152
  # quic-congestion-control: bbr
  # sni: example.com
  # skip-cert-verify: true
  # name-cert-verify: example.com
  # fingerprint: xxxx
  # ech-opts:
  #   enable: true
```

[Общие поля](./index.md)

## username

Имя пользователя для аутентификации NaiveProxy.

## password

Пароль для аутентификации NaiveProxy.

## quic

Когда включено, используется HTTP/3 (QUIC), иначе — HTTP/2. По умолчанию отключено.

## udp

UDP поддерживается только при одновременной установке этого общего поля в `true` и `udp-over-tcp: true`.

## udp-over-tcp

UDP поддерживается только при одновременной установке этого поля в `true` и `udp: true`; трафик передаётся через UDP-over-TCP.

## udp-over-tcp-version

Версия протокола UDP-over-TCP: `1` или `2`. По умолчанию: `2`.

## insecure-concurrency

Количество параллельно поддерживаемых соединений. По умолчанию: `1`. Новые туннели по очереди распределяются по этим соединениям; значения меньше `1` обрабатываются как `1`.

## headers

Дополнительные заголовки запроса CONNECT; ключи — имена заголовков, значения — строки.

## stream-receive-window

Окно приёма для каждого потока HTTP/2, в байтах. Значение `0` или отсутствие поля означает значение по умолчанию (128 MiB).

## quic-session-receive-window

Окно приёма сессии QUIC, в байтах. Значение `0` или отсутствие поля означает значение по умолчанию. Для `quic-session-receive-window` действует только при `quic: true`.

## quic-congestion-control

Алгоритм контроля перегрузки QUIC: `bbr`, `cubic` или `reno`. Если поле не указано, используется алгоритм по умолчанию. Для `quic-congestion-control` действует только при `quic: true`.

## Поля TLS

Поля `sni`, `skip-cert-verify`, `name-cert-verify`, `fingerprint` и `ech-opts` см. в разделе [Конфигурация TLS](./tls.md).
