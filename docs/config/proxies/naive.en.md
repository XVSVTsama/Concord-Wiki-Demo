# NaiveProxy {#naiveproxy}

Based on HTTP/2 CONNECT. With `quic: true` it uses HTTP/3 instead; TLS is always enabled.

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

[Common fields](./index.md)

## username

Username for NaiveProxy authentication.

## password

Password for NaiveProxy authentication.

## quic

When enabled, uses HTTP/3 (QUIC); otherwise HTTP/2. Disabled by default.

## udp

UDP is supported only when this common field is set to `true` together with `udp-over-tcp: true`.

## udp-over-tcp

UDP is supported only when this field is set to `true` together with `udp: true`; it is carried over UDP-over-TCP.

## udp-over-tcp-version

UDP-over-TCP protocol version: `1` or `2`. Default: `2`.

## insecure-concurrency

Number of connections maintained in parallel. Default: `1`. New tunnels are distributed across these connections in turn; values below `1` are treated as `1`.

## headers

Additional headers for the CONNECT request; keys are header names and values are strings.

## stream-receive-window

Receive window per HTTP/2 stream, in bytes. `0` or unset uses the default (128 MiB).

## quic-session-receive-window

QUIC session receive window, in bytes. `0` or unset uses the default. For `quic-session-receive-window`, effective only with `quic: true`.

## quic-congestion-control

QUIC congestion control algorithm: `bbr`, `cubic`, or `reno`. If unset, the default algorithm is used. For `quic-congestion-control`, effective only with `quic: true`.

## TLS fields

See [TLS configuration](./tls.md) for `sni`, `skip-cert-verify`, `name-cert-verify`, `fingerprint`, and `ech-opts`.
