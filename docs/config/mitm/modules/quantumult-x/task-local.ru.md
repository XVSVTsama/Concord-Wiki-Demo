# `[task_local]` {#task-local}

```text
[task_local]
0 9 * * * https://cdn.test/daily.js, tag=Daily
event-network https://cdn.test/on-network.js, tag=Network
```

### Чтение по форме {#task-local-forms}

### Если опущено {#task-local-omitted}

Строки задач могут также стоять голыми строками или в любом из двух других разделов `_local`; действие то же.

### Строки задач {#task-local-task}

Строки задач попадают в `mitm.script`; они выполняются по выражению cron, при изменении сети или вручную; см. [Задачи](task.md).

### Строки правил фильтрации и перезаписей {#task-local-other}

Строки правил фильтрации в разделе попадают в таблицу правил; строки перезаписей попадают в списки перезаписей.

### Строки ключей MITM {#task-local-mitm-key}
