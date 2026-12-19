# `[rewrite_local]` {#rewrite-local}

```text
[rewrite_local]
^https://ads\.example\.com/ url reject-dict
host-suffix, ads.example.com, reject
```

### Чтение по форме {#rewrite-local-forms}

### Если опущено {#rewrite-local-omitted}

Строки перезаписей могут также стоять голыми строками или в любом из двух других разделов `_local`; действие то же.

### Имя не ограничивает формы {#rewrite-local-name}

### Строки правил фильтрации {#rewrite-local-filter}

```text
[rewrite_local]
host-suffix, ads.example.com, reject
```

Строка правила фильтрации попадает в таблицу правил; её место — перед правилами профиля.

### Строки перезаписей {#rewrite-local-rewrite}

```text
[rewrite_local]
^https://ads\.example\.com/ url reject-dict
```

Перезаписи URL попадают в `mitm.url-rewrite`; перезаписи заголовков, перезаписи тела, Map Local и скрипты попадают соответственно в `mitm.header-rewrite`, `mitm.body-rewrite`, `mitm.map-local` и `mitm.script`.

### Строки ключей MITM {#rewrite-local-mitm-key}
