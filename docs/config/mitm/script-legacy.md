---
description: "Concord MITM 脚本：http-request、cron、network-changed 旧式行。"
---

# `http-request ^https://api\.example\.com/ script-path=clean.js,tag=clean,requires-body=true` {#legacy}

```text
http-request ^https://api\.example\.com/ script-path=clean.js,tag=clean,requires-body=true
cron 0 9 * * * script-path=daily.js,tag=daily
network-changed script-path=net.js,tag=net
```

`tag` 给出名称，参数与命名行相同。

### HTTP 类的值 {#legacy-http-value}

HTTP 类的值是 `pattern`。

### cron 的值 {#legacy-cron-value}

`cron` 的多段值共同构成 `cronexp`。

### event 的值 {#legacy-event-value}

`event` 的值是事件名。

### network-changed {#legacy-network-changed}

行首 `network-changed` 等同 `event` 类的 `network-changed` 事件。

### URL 正则大小写 {#legacy-pattern-case}

```text
http-request ^https://api\.example\.com/ script-path=clean.js,tag=clean
```

模块中的旧式 HTTP 行，URL 正则不区分大小写。配置自身的旧式行，URL 正则区分大小写。
