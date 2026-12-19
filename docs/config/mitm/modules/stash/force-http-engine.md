# force-http-engine {#http-force-http-engine}

`force-http-engine` 解析为模块视图中的单独列表 `force-http-hostname`，由宿主决定是否采用；核心运行时不直接应用。每项一个主机，可带端口，并支持 `*` 与 `?` 通配；省略时无主机并入：

```yaml
http:
  force-http-engine:
    - "plain.example.net"
    - "*:4480"
```

列表项的含义是宿主要求命中的明文 HTTP 进入 HTTP 引擎处理（TLS 不解密）；核心只负责解析与展示该列表。
