# 域名与 IP 规则

### DOMAIN

规则中的域名与请求域名完全一致时命中。

### DOMAIN-SUFFIX

按域名后缀匹配，范围包含后缀域名本身及其子域名。

例如条件 `google.com` 会命中 `www.google.com`、`mail.google.com` 和 `google.com`，却不会命中 `content-google.com`。

### DOMAIN-KEYWORD

检查域名中是否包含给出的关键字。

### DOMAIN-WILDCARD

按通配符模式匹配，支持 `*`（零个或多个字符）与 `?`（恰好一个字符）。

这里的 `*` 能跨过 `.`，与规则集合 `domain` 条目限制一级标签的通配规则不同。

### DOMAIN-REGEX

用正则表达式匹配域名，默认不区分大小写。正则内部可以出现逗号，解析时以最后一个逗号之后的字段作为目标。

正则按 Rust `regex` 语义匹配；不支持 `.NET` 专有语法（例如 `(?n)` 选项或 `\cA` 控制字符转义），这类模式会使配置加载失败。

### GEOSITE

查询 GeoSite 数据中某个类别所包含的域名，例如 `GEOSITE,youtube,PROXY`。

在类别前加 `!` 表示取反，例如 `GEOSITE,!cn,PROXY`。类别后可以用 `@属性` 只匹配带特定属性的记录，例如 `GEOSITE,google@ads,PROXY`；连续写多个 `@属性` 时，条目必须同时具备这些属性。

### IP-CIDR

匹配目标 IP 是否落在给定网段内，IPv4 与 IPv6 网段都支持。

### IP-CIDR6

`IP-CIDR6` 与 `IP-CIDR` 行为一致，同样接受 IPv4 和 IPv6 网段；它只是 `IP-CIDR` 的别名。

### IP-SUFFIX

按地址末尾的指定位数匹配目标 IP，写法为地址加 `/位数`，IPv4 与 IPv6 均可。

### IP-ASN

按 ASN 匹配目标 IP，数据来自 `ASN.mmdb`；该文件尚未加载时这条规则不命中，即使把它放进 `NOT` 里，也不会因此变成命中。

### GEOIP

按国家代码匹配目标 IP，数据来自 mmdb。在代码前加 `!` 可以反转结果，比如 `GEOIP,!CN,PROXY`；`LAN` 用来匹配局域网地址。

### SRC-GEOIP

按国家代码匹配来源 IP，同样支持 `!` 反转和 `LAN`。

### SRC-IP-ASN

按 ASN 匹配来源 IP，同样依赖 `ASN.mmdb`；文件未加载完成时不会命中。

### SRC-IP-CIDR

匹配来源 IP 是否位于给定网段内。

### SRC-IP-SUFFIX

按末尾位数匹配来源 IP 地址。
