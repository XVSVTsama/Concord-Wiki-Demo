# `[filter_local]` {#filter-local}

```text
[filter_local]
host-suffix, ads.example.com, reject
^https://ads\.example\.com/ url reject-dict
```

### Чтение по форме {#filter-local-forms}

### Если опущено {#filter-local-omitted}

Строки правил фильтрации могут также стоять голыми строками или в любом из двух других разделов `_local`; действие то же.

### Строки правил фильтрации {#filter-local-filter}

Строки правил фильтрации попадают в таблицу правил перед правилами профиля, сохраняя порядок фрагмента; см. [Правила фильтрации](filter.md).

### Строки перезаписей и задач {#filter-local-other}

Строки перезаписей в разделе попадают в списки перезаписей; строки задач попадают в `mitm.script`.

### Строки ключей MITM {#filter-local-mitm-key}
