# 任务 {#task}

```text
<cron 表达式> <脚本>[,参数…]
event-network <脚本>[,参数…]
event-interaction <脚本>[,参数…]
```

### 脚本 {#script}

脚本是远程 URL 或相对路径（模块附件），取第一个逗号之前的部分。

### 参数 {#parameters}

```text
0 9 * * * https://cdn.test/daily.js, tag=Daily, enabled=false
```

脚本后的参数以逗号分隔，逐个 `名=值`，参数名不分大小写，按出现顺序判定。`require-devices` 不满足时本行可能被拒绝或忽略；`img-url` 是未知参数，不生效。

### `mitm.script` {#task-target}

任务落入 `mitm.script`，运行超时为 60 秒。

## `cron` {#cron}

```text
0 9 * * * https://cdn.test/daily.js, tag=Daily
0 0 9 * * mon-fri https://cdn.test/weekday.js
```

### 五段表达式 {#cron-five}

```text
<分> <时> <日> <月> <周> <脚本>
```

### 六段表达式 {#cron-six}

```text
<秒> <分> <时> <日> <月> <周> <脚本>
```

### 段的字符 {#cron-chars}

各段只由字母、数字与 `*?/,-` 组成，不接受 `#`。

### 段的写法 {#cron-forms}

各段可写 `*`、`?`、单值、逗号列表、`a-b` 范围与 `/步长`。

### 月与周的名称 {#cron-names}

```text
0 9 * jan * https://cdn.test/daily.js
0 9 * * mon-fri https://cdn.test/weekday.js
```

月可写 `jan` 至 `dec`，周可写 `sun` 至 `sat`。

### 周的 `0` 与 `7` {#cron-sunday}

周的 `0` 与 `7` 都是周日。

### 脚本形态 {#cron-script}

脚本含 `.js` 或 `://`。

### 省略时 {#cron-omitted}

表达式与脚本必填，无默认时刻。

### `cron` 类 {#cron-kind}

落入 `mitm.script` 的 `cron` 类，按设备本地时间定时运行。

### 日与周都限定时 {#cron-day-weekday}

日与周都限定时，任一命中即运行。

### 设备休眠时 {#cron-sleep}

设备休眠错过多个时刻时，醒来只补跑一次。

### 上一次未跑完时 {#cron-overlap}

上一次还没跑完时，本次跳过。

### `$cronexp` {#cron-cronexp}

脚本中 `$cronexp` 是本行 cron 表达式按空白拆分后再用单个空格连接的结果；连续空格与 tab 会折叠。

### 手动运行 {#cron-manual}

本类任务也可手动运行。

## `event-network` {#event-network}

```text
event-network https://cdn.test/on-network.js, tag=Network
```

### 行首 {#event-network-head}

`event-network` 不分大小写。

### 省略时 {#event-network-omitted}

`event-network`：脚本必填。

### `event` 类 {#event-network-kind}

落入 `mitm.script` 的 `event` 类，事件为 `network-changed`。

### 网络变化时 {#event-network-run}

网络变化时运行，脚本中 `$event.name` 是事件名。

### 手动运行 {#event-network-manual}

本类任务也可手动运行，手动运行时 `$event.name` 为 `"manually"`。

## `event-interaction` {#event-interaction}

```text
event-interaction https://cdn.test/manual.js, tag=Manual
```

### 行首 {#event-interaction-head}

`event-interaction` 不分大小写。

### 省略时 {#event-interaction-omitted}

`event-interaction`：脚本必填。

### `generic` 类 {#event-interaction-kind}

落入 `mitm.script` 的 `generic` 类。

### 手动运行 {#event-interaction-run}

以任务名手动运行时运行，手动运行时 `$trigger` 为 `"button"`。

### 任务名 {#event-interaction-name}

任务名由 `tag` 参数给出，未给时为脚本文件名。

## `tag` {#tag}

```text
0 9 * * * https://cdn.test/daily.js, tag=Daily
```

### 取值 {#tag-value}

取值是任务显示名，取 `tag=` 之后到下一个逗号之前的文字，值中可含 `=`。

### 默认 {#tag-default}

默认是脚本文件名，即脚本路径的文件名部分，路径中的 `?`、`#` 之后部分不计入名字。

### 名字用途 {#tag-use}

### 写空时 {#tag-empty}

`tag` 写空时，名字保持脚本文件名。

### 写多次时 {#tag-repeated}

写多次时，以最后一个非空值为准。

### 参数名大小写 {#tag-case}

## `enabled` {#enabled}

```text
0 9 * * * https://cdn.test/daily.js, tag=Daily, enabled=false
```

### `false` {#enabled-false}

`false` 不分大小写，为禁用，其他值对应启用状态。

### 默认 {#enabled-default}

默认启用。

### 禁用时 {#enabled-disabled}

`enabled=false` 时本行任务处于禁用状态，不进入 `mitm.script` 的运行列表。

### 与 `tag` 的位置 {#enabled-position}

```text
0 9 * * * https://cdn.test/daily.js, enabled=false, tag=Daily
0 9 * * * https://cdn.test/daily.js, tag=Daily, enabled=false
```

参数按出现顺序判定，本参数位于 `tag` 之前或之后作用相同。

### 参数名大小写 {#enabled-case}
