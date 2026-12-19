# DNS 类型

`nameserver`、`fallback`、`default-nameserver`、`proxy-server-nameserver`、`direct-nameserver` 及各 policy 的值均可使用以下类型，地址后可用 `#` 附加参数，见[附加参数](./index.md#additional-params)。`default-nameserver` 例外：每项的主机须为纯 IP，或 `system`/`system://`。

## UDP

裸 IP、裸域名或 `udp://` 均为 UDP 查询，默认端口 53。裸域名可带端口，IPv6 地址带端口时须用 `[]` 包裹。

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

默认端口 53。

```{.yaml linenums="1"}
- tcp://8.8.8.8
- tcp://8.8.8.8:5353
```

## DNS over TLS

DNS over TLS 使用 `tls://`，默认端口为 853。

```{.yaml linenums="1"}
- tls://1.1.1.1
- tls://dns.example.com:853
```

## DNS over HTTPS

默认端口 443，路径按 URL 书写，不写路径时请求 `/`。

```{.yaml linenums="1"}
- https://doh.pub/dns-query
```

## DNS over HTTP

明文 HTTP，默认端口 80，路径按 URL 书写，不写路径时请求 `/`。

```{.yaml linenums="1"}
- http://dns.example.com/dns-query
```

## DNS over QUIC

DNS over QUIC 使用 `quic://`，未指定端口时连接 853。

```{.yaml linenums="1"}
- quic://dns.adguard.com:784
```

## system

使用系统 DNS 解析。

Linux 上 systemd-resolved 将 stub 转发给本核 TUN 时，`system://` 改为询问 systemd-resolved 在 `/run/systemd/resolve/resolv.conf` 中列出的上游，不包含 TUN 自己的地址；该查询不遵循 systemd-resolved 的 per-link 路由域与 DNS over TLS，上游变化在下次网络变化时或最多 5 分钟内生效。仅当系统 DNS 只剩 TUN 自己的服务器时，回退使用 `default-nameserver`。

```{.yaml linenums="1"}
- system://
- system
```

## dhcp

按系统 DNS 解析，`dhcp://` 后的接口名不绑定接口。

```{.yaml linenums="1"}
- dhcp://system
- dhcp://en0
```

## rcode

直接返回指定的响应码，不发出查询。同一列表中只要有 `rcode://`，即直接返回该响应码，不再等待其他服务器。

```{.yaml linenums="1"}
- rcode://success            # 无错误
- rcode://format_error       # 格式错误
- rcode://server_failure     # 服务器失败
- rcode://name_error         # 域名不存在
- rcode://not_implemented    # 未实现
- rcode://refused            # 查询被拒绝
```
