# IP 重写 {#ip-rewrite}

`[IP Rewrite]` 中的每行会转换为一条普通模块规则：`IP-CIDR`/`IP-CIDR6` 目标配 `REJECT`（`reject`）或 `REJECT-DROP`（`drop`），并带 `no-resolve`。这些规则与其他模块规则一起排在配置自身规则之前，按书写顺序匹配，不是独立的 IP 层前置钩子，也不区分 VIF 与代理服务器流量。

```text
[IP Rewrite]
203.0.113.0/24 = reject
2001:db8::/32 = drop
```

地址省略前缀长度时按单个主机处理；`reflect` 动作会被忽略。

## `reject` {#reject}

转换为 `REJECT` 规则。

## `drop` {#drop}

转换为 `REJECT-DROP` 规则。
