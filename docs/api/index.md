---
description: "Concord 外部控制 API 概览：接入方式、鉴权、与配置的关系及端点索引。"
---

# API 总览

外部控制 API 供独立运行的内核、路由器、面板、服务端管理与自动化脚本使用。通过配置开启外部控制器后，可以用 HTTP 与 WebSocket 读取运行状态、操作策略、管理连接和调整运行配置。

## 接入

先在配置中开启外部控制器并设置访问密钥（字段说明见 [外部控制](../config/general/external-controller.md)）。下文用 `<API 地址>` 表示外部控制器的监听地址。

- 常规请求：`Authorization: Bearer <secret>`。未设置密钥时不需要认证。
- WebSocket：除请求头外，也可用查询参数 `token=<secret>` 传入密钥。
- 请求与响应均为 JSON；失败响应通常为 `{"message": "..."}`。
- 流式端点用分块 HTTP 响应时每行一条 JSON；也可以使用 WebSocket，每条文本消息一个 JSON。

```sh
curl -H 'Authorization: Bearer <secret>' http://<API 地址>/version
curl -H 'Authorization: Bearer <secret>' 'http://<API 地址>/proxies/自动选择/delay?url=https%3A%2F%2Fexample.com&timeout=5000'
```

## 与配置的关系

配置文档说明字段含义、取值和加载规则；本组页面只说明如何操作正在运行的内核。

- 内核在启动和重载时读取配置；API 读取或修改的是当前运行中的配置、策略组、规则、连接与统计。
- `/configs` 用于读取、局部修改或重载运行配置；策略、规则、连接与实时信息由对应端点管理。
- 修改 API 自身所需的监听地址、密钥与跨域设置属于配置范围，见 [外部控制](../config/general/external-controller.md)。
- 配置字段的语义与写法请查阅配置文档，本页树不重复定义。

## 端点索引

| 页面 | 端点 |
|---|---|
| [运行配置](config.md) | `GET /version`、`GET/PATCH/PUT /configs`、`POST /configs/geo`、`POST /cache/fakeip/flush`、`POST /cache/dns/flush` |
| [策略组与代理](proxies.md) | `/group`、`/proxies`、`/providers/proxies` 及其子路径 |
| [规则与规则集合](rules.md) | `/rules`、`PATCH /rules/disable`、`/providers/rules` |
| [连接与域名查询](connections.md) | `/connections`、`GET /dns/query` |
| [实时信息](live.md) | `/logs`、`/traffic`、`/memory` |
