# 入站与进程规则

### DST-PORT

匹配请求要访问的目标端口。可以写单个端口、`起始-结束` 范围，也可以用 `/` 连接多个端口或范围，例如 `80/443`、`1000-2000`。

### SRC-PORT

匹配发起请求的客户端端口。

### IN-PORT

匹配请求进入时监听的[入站端口](../inbound/listeners/index.md#port)。

### IN-TYPE

匹配请求来自哪种[入站类型](../inbound/listeners/index.md#type)。可用 `/` 分隔多个类型。

可选值：`HTTP`、`HTTPS`、`SOCKS`、`SOCKS4`、`SOCKS5`、`SHADOWSOCKS`、`SNELL`、`VMESS`、`VLESS`、`REDIR`、`TPROXY`、`TROJAN`、`TUNNEL`、`TUN`、`TUIC`、`HYSTERIA2`、`ANYTLS`、`MIERU`、`SUDOKU`、`TRUSTTUNNEL`、`SHADOWQUIC`、`INNER`。其中 `SOCKS` 会同时匹配 `SOCKS4` 和 `SOCKS5`。

### IN-USER

匹配[入站](../inbound/listeners/index.md)认证使用的用户名，可用 `/` 分隔多个名称。

### IN-NAME

匹配[入站名称](../inbound/listeners/index.md#name)，可用 `/` 分隔多个。

### REMATCH-NAME

匹配 [`rematch`](../proxies/rematch.md) 出站写入的名称；区分大小写，可用 `/` 分隔多个值。

### PROCESS-PATH

用完整进程路径比较，不区分大小写。

### PROCESS-PATH-WILDCARD

用进程路径的通配符模式比较，不区分大小写：`*` 匹配零个或多个字符，`?` 匹配一个字符。

### PROCESS-PATH-REGEX

用正则表达式匹配进程路径，默认不区分大小写。正则本身可以含有逗号，解析时把最后一个逗号之后的内容当作目标。

正则按 Rust `regex` 语义匹配；不支持 `.NET` 专有语法（例如 `(?n)`、`\cA`），这类模式会使配置加载失败。

### PROCESS-NAME

用进程名称比较，不区分大小写。在 Android 平台上可以匹配应用包名。

### PROCESS-NAME-WILDCARD

用进程名称的通配符模式比较，不区分大小写；在 Android 上同样可匹配包名。`*` 匹配零个或多个字符，`?` 匹配一个字符。

### PROCESS-NAME-REGEX

用正则表达式匹配进程名称，默认不区分大小写；Android 上同样可用于包名。正则中可以出现逗号，目标取最后一个逗号之后的字段。

正则按 Rust `regex` 语义匹配；不支持 `.NET` 专有语法（例如 `(?n)`、`\cA`），这类模式会使配置加载失败。

### UID

匹配 Linux 用户 ID。可写单个 ID、`起始-结束` 范围，或用 `/` 分隔多个 ID 与范围，例如 `1000-1999`。UID 为 `0` 时这条规则不会命中。

### NETWORK

匹配网络类型，值为 `tcp` 或 `udp`。

### DSCP

匹配 IP 报文的 DSCP 标记，取值为 0–63，可以写单个值、`起始-结束` 范围，或用 `/` 分隔的多个值与范围。只有 TProxy UDP 入站会从原始报文读取 DSCP；其他入站的该值为 0。
