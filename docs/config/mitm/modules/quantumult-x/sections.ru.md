# Разделы и голые строки {#sections}

### Заголовок раздела {#section-header}

```text
[rewrite_local]
```

Имена разделов не зависят от регистра, пробелы вокруг имени не учитываются.

### Пустые строки и строки комментариев {#empty-and-comment}

Пустые строки не действуют; строки комментариев не действуют.

### Четыре формы {#four-forms}

```text
hostname = *.example.com
host-suffix, ads.example.com, reject
^https://ads\.example\.com/ url reject-dict
0 9 * * * https://cdn.test/daily.js, tag=Daily
```

### Форма определяет список {#form-decides-list}

```text
[rewrite_local]
host-suffix, ads.example.com, reject
[filter_local]
^https://ads\.example\.com/ url reject-dict
```

Форма строки определяет, в какой список профиля она попадает; раздел, в котором она стоит, этого не меняет: строка правила фильтрации в `[rewrite_local]` по-прежнему попадает в таблицу правил, а строка перезаписи в `[filter_local]` — в соответствующий список перезаписей.

### Порядок внутри списка {#order-in-list}

## Голые строки {#bare-lines}

### Позиция {#bare-position}

Каждая строка перед первым заголовком раздела — голая строка.

### Чтение по форме {#bare-forms}

### Если опущено {#bare-omitted}

Во фрагменте без голых строк каждая строка читается по своему разделу; действие то же.

### Ключи MITM среди голых строк {#bare-mitm-keys}

```text
hostname = *.example.com
skip_validating_cert = true
skip_src_ip = 192.168.1.10
```

См. [Ключи MITM](mitm.md).

### Остальные формы {#bare-other-forms}

Строки правил фильтрации, перезаписей и задач — в [Правилах фильтрации](filter.md), [Перезаписях](rewrite.md) и [Задачах](task.md).

### Объединённый порядок {#bare-order}

Голые строки и строки разделов попадают в одни и те же списки; порядок — по их позициям во фрагменте, а не группами по виду позиции.
