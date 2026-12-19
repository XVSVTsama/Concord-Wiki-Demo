# `[task_local]` {#task-local}

```text
[task_local]
0 9 * * * https://cdn.test/daily.js, tag=Daily
event-network https://cdn.test/on-network.js, tag=Network
```

### Reading by form {#task-local-forms}

### When omitted {#task-local-omitted}

Task lines may also sit as bare lines or in either of the other two `_local` sections; the effect is the same.

### Task lines {#task-local-task}

Task lines enter `mitm.script`; they run on a cron expression, on a network change, or manually; see [Tasks](task.md).

### Filter-rule and rewrite lines {#task-local-other}

Filter-rule lines in the section enter the rule table; rewrite lines enter the rewrite lists.

### MITM key lines {#task-local-mitm-key}
