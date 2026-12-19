# 脚本 {#script}

`[Script]` 中每行声明一个 JavaScript 脚本。脚本可以由 HTTP 请求/响应、规则、DNS、系统事件、定时器或手动调用触发。

```text
[Script]
clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js
daily = type=cron,cronexp="0 9 * * *",script-path=daily.js
pick = type=rule,script-path=pick.js
resolve = type=dns,script-path=resolve.js
```

声明格式为 `名称 = 逗号分隔的 key=value`；`script-path` 必填：写 HTTP(S) URL 时按远程脚本下载并缓存，其他值必须是本模块 `attachments` 中的附件键，缺少附件时该脚本行被忽略。

## 脚本类型 {#types}

| `type` | 触发方式 | 必要参数 |
| --- | --- | --- |
| `http-request` | 请求转发前 | `pattern` |
| `http-response` | 响应返回前 | `pattern` |
| `rule` | 被 `SCRIPT` 规则引用 | 无 |
| `dns` | 被 `[Host]` 的 `script:<name>` 引用 | 无 |
| `event` | 系统事件 | `event-name` |
| `cron` | 定时运行 | `cronexp` |
| `generic` | 手动运行、快捷指令或面板调用 | 无 |

## 常用参数 {#parameters}

- `pattern`：HTTP 脚本匹配请求 URL 的正则。每个请求最多执行一个匹配的请求脚本和一个响应脚本。
- `requires-body=true`：缓存完整请求或响应正文，允许脚本读取和替换正文。
- `max-size=<字节>`：限制 `requires-body` 的正文大小。
- `timeout=<秒>`：脚本最长执行时间，默认 5 秒。
- `argument=<文本>` / `argument-json=<JSON>`：向脚本提供 `$argument`。
- `binary-body-mode=true`：`body` 以二进制形式提供；`full-header-mode=true`：`headers` 以条目数组提供。
- `enable=false` / `enabled=false`：不运行该行。

HTTP 正文脚本会缓存完整正文，只有确有需要时才启用 `requires-body`。`event` 的 `event-name` 只接受 `network-changed`、`engine-started` 和 `profile-reloaded`，`notification` 会被拒绝。`script-update-interval`、`engine`、`debug` 不会被读取，写这些参数无效果。