---
description: "Concord MITM 脚本参数：cronexp、event-name 与 tag。"
---

# cronexp / event-name / tag

## cronexp {#cronexp}

```text
daily = type=cron,cronexp="0 9 * * *",script-path=daily.js
daily = type=cron,cronexp="0 0 9 * * *",script-path=daily.js
daily = type=cron,cronexp="0,30 9-17 * * mon-fri",script-path=daily.js
daily = type=cron,cronexp="*/15 * * * *",script-path=daily.js
daily = type=cron,cronexp="0 9 ? * mon",script-path=daily.js
daily = type=cron,cronexp="0 9 * jan mon",script-path=daily.js
daily = type=cron,cronexp="0 9 * * 0",script-path=daily.js
daily = type=cron,cronexp="0 9 * * 7",script-path=daily.js
daily = type=cron,cronexp="0 9 1 * mon",script-path=daily.js
daily = type=cron,cronexp="0 9 * * mon-fri",script-path=daily.js
```

`cron` 类脚本的运行时刻表达式，必填。五段：分 时 日 月 周。六段时首段为秒。`*`、`?`、单值、逗号列表、`a-b` 范围、`/步长`。月可写 `jan` 至 `dec`，周可写 `sun` 至 `sat`；周的 `0` 与 `7` 都是周日。日与周都限定时，任一命中即运行。运行时刻按设备本地时间。

## event-name {#event-name}

`event` 类脚本运行的事件名，必填。`network-changed`、`engine-started`、`profile-reloaded`

## tag {#tag}

```text
http-request ^https://api\.example\.com/ script-path=clean.js,tag=clean,requires-body=true
```

旧式行的名称。

### 命名行 {#tag-named-line}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,script-path=clean.js
```

### 旧式行不写 tag {#tag-legacy-omitted}

不写时，名称为脚本文件名或类型后的值，见下。HTTP 类、`cron`、`event` 以脚本文件名作名称；`generic`、`rule`、`dns` 以类型后的值作名称，值也没有时用文件名。

#### http-request {#tag-legacy-http-request}

#### http-response {#tag-legacy-http-response}

#### cron {#tag-legacy-cron}

#### event {#tag-legacy-event}

#### generic {#tag-legacy-generic}

#### rule {#tag-legacy-rule}

#### dns {#tag-legacy-dns}
