# `[task_local]` {#task-local}

```text
[task_local]
0 9 * * * https://cdn.test/daily.js, tag=Daily
event-network https://cdn.test/on-network.js, tag=Network
```

### 行形判定 {#task-local-forms}

### 省略时 {#task-local-omitted}

任务行也可以写成裸行，或写在另外两个 `_local` 段内，作用相同。

### 任务行 {#task-local-task}

任务行进入 `mitm.script`，触发方式为 cron 表达式、网络变化或手动触发，见[任务](task.md)。

### 过滤规则行与重写行 {#task-local-other}

段内的过滤规则行进入规则表，重写行进入重写列表。

### MITM 键行 {#task-local-mitm-key}
